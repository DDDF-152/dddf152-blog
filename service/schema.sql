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
