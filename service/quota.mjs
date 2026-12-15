// Free-tier usage meter & hard circuit breaker for Cloudflare Workers, R2, KV, and Queues.
// Default guardrails cap usage at 80% (85% for Worker daily requests) of Cloudflare's free tier
// so R2 never incurs overage charges and free-tier quotas stay safely protected.

export const DEFAULTS = Object.freeze({
  // Cloudflare Free Tier: R2 10 GB storage, 1M Class A/mo, 10M Class B/mo
  r2Bytes: 8 * 1024 * 1024 * 1024,         // 8 GiB hard cap (80% of 10 GB)
  r2ClassA: 800_000,                        // 800k/mo (80% of 1M)
  r2ClassB: 8_000_000,                      // 8M/mo (80% of 10M)
  // Cloudflare Free Tier: KV 1,000 writes/day, Queues 10,000 ops/day, Workers 100,000 req/day
  kvWrites: 800,                            // 800/day (80% of 1,000)
  queueOps: 8_000,                          // 8k/day (80% of 10,000)
  workerReq: 85_000,                        // 85k/day (85% of 100,000)
});

export const FREE_TIER = Object.freeze({
  r2Bytes: 10 * 1024 * 1024 * 1024,
  r2ClassA: 1_000_000,
  r2ClassB: 10_000_000,
  kvWrites: 1_000,
  queueOps: 10_000,
  workerReq: 100_000,
});

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS quota_meter (
    metric TEXT NOT NULL,
    period TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    updated INTEGER NOT NULL DEFAULT (unixepoch()),
    PRIMARY KEY (metric, period)
  )`,
  `CREATE TABLE IF NOT EXISTS r2_objects (
    key TEXT PRIMARY KEY,
    size INTEGER NOT NULL,
    updated INTEGER NOT NULL DEFAULT (unixepoch())
  )`,
  `CREATE TABLE IF NOT EXISTS quota_state (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated INTEGER NOT NULL DEFAULT (unixepoch())
  )`,
];

const initialized = new WeakSet();
// Per-isolate write coalescing for high-frequency counters (flushed every batch or near limit)
const pendingBuffers = new WeakMap();

export const dayPeriod = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);
export const monthPeriod = (now = Date.now()) => new Date(now).toISOString().slice(0, 7);

function num(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

export function limits(env = {}) {
  return {
    r2Bytes: num(env.QUOTA_R2_BYTES, DEFAULTS.r2Bytes),
    r2ClassA: num(env.QUOTA_R2_CLASS_A, DEFAULTS.r2ClassA),
    r2ClassB: num(env.QUOTA_R2_CLASS_B, DEFAULTS.r2ClassB),
    kvWrites: num(env.QUOTA_KV_WRITES, DEFAULTS.kvWrites),
    queueOps: num(env.QUOTA_QUEUE_OPS, DEFAULTS.queueOps),
    workerReq: num(env.QUOTA_WORKER_REQ, DEFAULTS.workerReq),
  };
}

export async function ensureQuotaTables(db) {
  if (!db || initialized.has(db)) return;
  await db.batch(SCHEMA.map(sql => db.prepare(sql)));
  initialized.add(db);
}

async function getMeter(db, metric, period) {
  const row = await db.prepare('SELECT used FROM quota_meter WHERE metric=? AND period=?').bind(metric, period).first();
  return Number(row?.used || 0);
}

async function addMeter(db, metric, period, delta = 1) {
  if (!db || delta <= 0) return 0;
  await ensureQuotaTables(db);
  const row = await db.prepare(
    'INSERT INTO quota_meter(metric,period,used,updated) VALUES(?,?,?,unixepoch()) ' +
    'ON CONFLICT(metric,period) DO UPDATE SET used=used+excluded.used, updated=unixepoch() RETURNING used'
  ).bind(metric, period, delta).first();
  return Number(row.used);
}

export async function isManualTripped(db) {
  if (!db) return false;
  await ensureQuotaTables(db);
  const row = await db.prepare("SELECT value FROM quota_state WHERE key='manual_trip'").first();
  return row?.value === '1';
}

export async function setManualTrip(db, tripped) {
  await ensureQuotaTables(db);
  await db.prepare(
    "INSERT INTO quota_state(key,value,updated) VALUES('manual_trip',?,unixepoch()) " +
    "ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated=unixepoch()"
  ).bind(tripped ? '1' : '0').run();
  // Clear isolate cache immediately so toggle takes effect right away
  if (pendingBuffers.has(db)) pendingBuffers.get(db).manual = { value: !!tripped, at: Date.now() };
  return !!tripped;
}

export async function getR2Bytes(db) {
  if (!db) return 0;
  await ensureQuotaTables(db);
  const row = await db.prepare('SELECT COALESCE(SUM(size),0) AS total FROM r2_objects').first();
  return Number(row?.total || 0);
}

export async function recordR2Object(db, key, size) {
  if (!db || !key) return;
  await ensureQuotaTables(db);
  const bytes = Math.max(0, Math.floor(Number(size) || 0));
  await db.prepare(
    'INSERT INTO r2_objects(key,size,updated) VALUES(?,?,unixepoch()) ' +
    'ON CONFLICT(key) DO UPDATE SET size=excluded.size, updated=unixepoch()'
  ).bind(key, bytes).run();
}

export async function removeR2Object(db, key) {
  if (!db || !key) return;
  await ensureQuotaTables(db);
  await db.prepare('DELETE FROM r2_objects WHERE key=?').bind(key).run();
}

function getBuf(db) {
  let b = pendingBuffers.get(db);
  if (!b) {
    b = { counters: new Map(), lastFlush: new Map(), cachedUsed: new Map(), manual: null };
    pendingBuffers.set(db, b);
  }
  return b;
}

/**
 * Flush buffered high-frequency counters into D1 (used by dashboard & tests).
 */
export async function flushMeters(db) {
  if (!db) return;
  const b = pendingBuffers.get(db);
  if (!b || !b.counters.size) return;
  await ensureQuotaTables(db);
  const entries = [...b.counters.entries()];
  b.counters.clear();
  for (const [compound, delta] of entries) {
    if (delta <= 0) continue;
    const [metric, period] = compound.split('|');
    const used = await addMeter(db, metric, period, delta);
    b.cachedUsed.set(compound, used);
    b.lastFlush.set(compound, Date.now());
  }
}

/**
 * Check & consume a metered unit with optional write-coalescing to protect D1 write quota.
 * When approaching 70% of limit (or when batchSize === 1), flushes immediately for exact enforcement.
 */
async function consume(env, metric, period, limit, delta = 1, batchSize = 1) {
  const db = env?.DB;
  if (!db) return { allowed: true, used: 0, limit, reason: '' };
  await ensureQuotaTables(db);

  // Check manual emergency trip (cached 15s per isolate)
  const b = getBuf(db);
  const now = Date.now();
  if (!b.manual || now - b.manual.at > 15_000) {
    b.manual = { value: await isManualTripped(db), at: now };
  }
  if (b.manual.value) {
    return { allowed: false, used: b.cachedUsed.get(metric + '|' + period) || 0, limit, reason: 'manual_trip' };
  }

  const compound = metric + '|' + period;
  let base = b.cachedUsed.get(compound);
  if (base === undefined) {
    base = await getMeter(db, metric, period);
    b.cachedUsed.set(compound, base);
  }
  const buffered = b.counters.get(compound) || 0;
  const projected = base + buffered + delta;

  if (projected > limit) {
    // Flush any pending count so DB accurately reflects the cap
    if (buffered > 0) await flushMeters(db);
    const exact = await getMeter(db, metric, period);
    b.cachedUsed.set(compound, exact);
    if (exact + delta > limit) {
      return { allowed: false, used: exact, limit, reason: metric + '_limit' };
    }
  }

  // Exact mode when batchSize <= 1, or limit is small, or usage >= 70% of cap
  const nearCap = projected >= limit * 0.7 || limit <= 100;
  const lastAt = b.lastFlush.get(compound) || 0;
  if (batchSize <= 1 || nearCap || buffered + delta >= batchSize || now - lastAt > 20_000) {
    b.counters.delete(compound);
    const exact = await addMeter(db, metric, period, buffered + delta);
    b.cachedUsed.set(compound, exact);
    b.lastFlush.set(compound, now);
    return { allowed: exact <= limit, used: exact, limit, reason: exact <= limit ? '' : metric + '_limit' };
  }

  b.counters.set(compound, buffered + delta);
  return { allowed: true, used: projected, limit, reason: '' };
}

/**
 * Guard Worker daily request budget (free tier: 100k/day -> cap 85k/day).
 * Admin routes (/api/manage/, /api/ops) bypass this so the owner can always inspect/recover.
 */
export async function allowWorkerRequest(env) {
  const lim = limits(env);
  return consume(env, 'worker_req', dayPeriod(), lim.workerReq, 1, 10);
}

/**
 * Guard R2 Class A write + storage cap BEFORE calling env.IMAGES.put().
 * Checks both monthly Class A ops (<=800k) and total stored bytes + incomingSize (<=8 GiB).
 */
export async function allowR2Write(env, incomingBytes = 0, existingKey = '') {
  const db = env?.DB;
  const lim = limits(env);
  if (!db) return { allowed: true, reason: '' };
  await ensureQuotaTables(db);
  if (await isManualTripped(db)) {
    return { allowed: false, status: 503, error: '已开启免费额度紧急熔断，已暂停写入 R2 存储。', reason: 'manual_trip' };
  }
  const addBytes = Math.max(0, Math.floor(Number(incomingBytes) || 0));
  let currentTotal = await getR2Bytes(db);
  if (existingKey) {
    const prev = await db.prepare('SELECT size FROM r2_objects WHERE key=?').bind(existingKey).first();
    if (prev) currentTotal = Math.max(0, currentTotal - Number(prev.size || 0));
  }
  if (currentTotal + addBytes > lim.r2Bytes) {
    return {
      allowed: false,
      status: 507,
      error: 'R2 免费存储安全上限已满，已触发熔断停止上传以防产生费用。',
      reason: 'r2_bytes_limit',
      used: currentTotal,
      limit: lim.r2Bytes,
    };
  }
  const op = await consume(env, 'r2_class_a', monthPeriod(), lim.r2ClassA, 1, 1);
  if (!op.allowed) {
    return {
      allowed: false,
      status: 503,
      error: '本月 R2 写入次数已达免费安全上限，已触发熔断以防产生费用。',
      reason: 'r2_class_a_limit',
      used: op.used,
      limit: op.limit,
    };
  }
  return { allowed: true, reason: '' };
}

/**
 * Guard R2 Class B read/head BEFORE calling env.IMAGES.get() or env.IMAGES.head().
 */
export async function allowR2Read(env, units = 1) {
  const lim = limits(env);
  const res = await consume(env, 'r2_class_b', monthPeriod(), lim.r2ClassB, units, 10);
  if (!res.allowed) {
    return {
      allowed: false,
      status: 503,
      error: '本月 R2 读取次数已达免费安全上限，已触发熔断以防产生费用。',
      reason: res.reason,
      used: res.used,
      limit: res.limit,
    };
  }
  return res;
}

/**
 * Guard KV daily writes (free tier: 1,000/day -> cap 800/day).
 */
export async function allowKvWrite(env) {
  const lim = limits(env);
  return consume(env, 'kv_writes', dayPeriod(), lim.kvWrites, 1, 1);
}

/**
 * Guard Queues daily operations (free tier: 10,000/day -> cap 8,000/day).
 * Each send+receive+ack cycle is ~3 operations, so we account conservatively (units = messages * 3).
 */
export async function allowQueueOps(env, messageCount = 1) {
  const lim = limits(env);
  const units = Math.max(1, Math.floor(Number(messageCount) || 1) * 3);
  return consume(env, 'queues_ops', dayPeriod(), lim.queueOps, units, 1);
}

/**
 * Reconcile r2_objects ledger against actual R2 bucket contents (admin-triggered, bounded pages).
 */
export async function reconcileR2(env) {
  const db = env?.DB;
  if (!db || !env?.IMAGES || typeof env.IMAGES.list !== 'function') {
    return { supported: false, objects: 0, bytes: await getR2Bytes(db) };
  }
  await ensureQuotaTables(db);
  const lim = limits(env);
  let cursor;
  let pages = 0;
  const seen = [];
  // Bound list calls to 25 pages (25,000 objects) so reconcile itself stays cheap on Class A ops
  while (pages < 25) {
    const op = await consume(env, 'r2_class_a', monthPeriod(), lim.r2ClassA, 1, 1);
    if (!op.allowed) break;
    const batch = await env.IMAGES.list({ cursor, limit: 1000 });
    pages++;
    for (const obj of batch.objects || []) {
      seen.push([obj.key, Number(obj.size || 0)]);
    }
    if (!batch.truncated || !batch.cursor) break;
    cursor = batch.cursor;
  }
  const complete = pages < 25;
  if (complete) await db.prepare('DELETE FROM r2_objects').run();
  for (let i = 0; i < seen.length; i += 40) {
    const chunk = seen.slice(i, i + 40);
    await db.batch(chunk.map(([k, s]) =>
      db.prepare('INSERT OR REPLACE INTO r2_objects(key,size,updated) VALUES(?,?,unixepoch())').bind(k, s)
    ));
  }
  const bytes = await getR2Bytes(db);
  return { supported: true, complete, objects: seen.length, bytes };
}

/**
 * Full quota snapshot for /api/ops dashboard.
 */
export async function quotaSummary(env) {
  const db = env?.DB;
  const lim = limits(env);
  if (!db) return null;
  await ensureQuotaTables(db);
  await flushMeters(db);

  const day = dayPeriod();
  const month = monthPeriod();
  const [r2Bytes, r2ObjRow, r2ClassA, r2ClassB, kvWrites, queueOps, workerReq, manual] = await Promise.all([
    getR2Bytes(db),
    db.prepare('SELECT COUNT(*) AS n FROM r2_objects').first(),
    getMeter(db, 'r2_class_a', month),
    getMeter(db, 'r2_class_b', month),
    getMeter(db, 'kv_writes', day),
    getMeter(db, 'queues_ops', day),
    getMeter(db, 'worker_req', day),
    isManualTripped(db),
  ]);
  const r2ObjCount = Number(r2ObjRow?.n || 0);

  const item = (used, cap, free, period, unit) => {
    const ratio = cap > 0 ? used / cap : 0;
    return {
      used,
      cap,
      free,
      period,
      unit,
      pct: Math.min(999, Math.round(ratio * 1000) / 10),
      tripped: manual || used >= cap,
      warn: ratio >= 0.7 && used < cap,
    };
  };

  const meters = {
    r2Bytes: item(r2Bytes, lim.r2Bytes, FREE_TIER.r2Bytes, 'total', 'bytes'),
    r2ClassA: item(r2ClassA, lim.r2ClassA, FREE_TIER.r2ClassA, month, 'ops'),
    r2ClassB: item(r2ClassB, lim.r2ClassB, FREE_TIER.r2ClassB, month, 'ops'),
    kvWrites: item(kvWrites, lim.kvWrites, FREE_TIER.kvWrites, day, 'ops'),
    queueOps: item(queueOps, lim.queueOps, FREE_TIER.queueOps, day, 'ops'),
    workerReq: item(workerReq, lim.workerReq, FREE_TIER.workerReq, day, 'req'),
  };
  const anyTripped = manual || Object.values(meters).some(m => m.tripped);
  const anyWarn = !anyTripped && Object.values(meters).some(m => m.warn);
  return {
    manual,
    status: anyTripped ? 'tripped' : anyWarn ? 'warn' : 'ok',
    day,
    month,
    r2Objects: r2ObjCount,
    meters,
  };
}
