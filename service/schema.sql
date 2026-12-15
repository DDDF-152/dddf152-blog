CREATE TABLE IF NOT EXISTS messages (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 topic TEXT NOT NULL,
 nickname TEXT NOT NULL,
 body TEXT NOT NULL,
 created INTEGER NOT NULL,
 state TEXT NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','visible','hidden')),
 reply TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS published ON messages(topic,state,id);
CREATE INDEX IF NOT EXISTS moderation ON messages(state,id);
CREATE TABLE IF NOT EXISTS reactions (
 topic TEXT NOT NULL, reader TEXT NOT NULL, PRIMARY KEY (topic,reader)
);
CREATE TABLE IF NOT EXISTS rate_window (
 bucket TEXT PRIMARY KEY, expires INTEGER NOT NULL, hits INTEGER NOT NULL
);

-- Additive migration. Existing messages, approvals and likes stay intact.
CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY, role TEXT NOT NULL CHECK(role IN ('author','reader')),
 nickname TEXT NOT NULL, created INTEGER NOT NULL, last_seen INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS articles (
 id INTEGER PRIMARY KEY, revision TEXT NOT NULL, author_id TEXT NOT NULL REFERENCES users(id),
 title TEXT NOT NULL, kind TEXT NOT NULL, summary TEXT NOT NULL,
 body TEXT NOT NULL, published TEXT NOT NULL, tags TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS image_sync (
 digest TEXT PRIMARY KEY, synced INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS message_authors (
 message_id INTEGER PRIMARY KEY REFERENCES messages(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES users(id)
);
-- Durable outbox. Only an opaque numeric id travels through Queues.
CREATE TABLE IF NOT EXISTS notices (
 id INTEGER PRIMARY KEY AUTOINCREMENT, recipient TEXT NOT NULL,
 kind TEXT NOT NULL, topic TEXT NOT NULL, message_id INTEGER,
 created INTEGER NOT NULL DEFAULT (unixepoch()), sent INTEGER, delivered INTEGER, seen INTEGER
);
CREATE INDEX IF NOT EXISTS inbox ON notices(recipient,delivered,id);
CREATE INDEX IF NOT EXISTS unsent ON notices(sent) WHERE delivered IS NULL;
CREATE TABLE IF NOT EXISTS online_posts (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 version INTEGER NOT NULL, updated TEXT NOT NULL, draft TEXT NOT NULL,
 published TEXT, live TEXT, html TEXT, live_version INTEGER
);
CREATE TRIGGER IF NOT EXISTS notify_message AFTER INSERT ON messages
BEGIN
 INSERT INTO notices(recipient,kind,topic,message_id) VALUES('owner','message',NEW.topic,NEW.id);
END;
CREATE TRIGGER IF NOT EXISTS notify_like AFTER INSERT ON reactions
BEGIN
 INSERT INTO notices(recipient,kind,topic) VALUES('owner','like',NEW.topic);
END;
CREATE TRIGGER IF NOT EXISTS notify_reply AFTER UPDATE OF state,reply ON messages
WHEN NEW.state='visible' AND NEW.reply<>'' AND (OLD.state<>'visible' OR OLD.reply<>NEW.reply)
BEGIN
 INSERT INTO notices(recipient,kind,topic,message_id)
 SELECT user_id,'reply',NEW.topic,NEW.id FROM message_authors WHERE message_id=NEW.id;
END;
CREATE TABLE IF NOT EXISTS quota_meter (
 metric TEXT NOT NULL, period TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0,
 updated INTEGER NOT NULL DEFAULT (unixepoch()), PRIMARY KEY (metric, period)
);
CREATE TABLE IF NOT EXISTS r2_objects (
 key TEXT PRIMARY KEY, size INTEGER NOT NULL, updated INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE TABLE IF NOT EXISTS quota_state (
 key TEXT PRIMARY KEY, value TEXT NOT NULL, updated INTEGER NOT NULL DEFAULT (unixepoch())
);
