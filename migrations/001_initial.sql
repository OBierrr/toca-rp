CREATE TABLE IF NOT EXISTS schema_migrations(version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS users (
 id text PRIMARY KEY, email text NOT NULL UNIQUE, password_hash text NOT NULL,
 role text NOT NULL DEFAULT 'member' CHECK(role IN ('member','moderator','admin')),
 suspended boolean NOT NULL DEFAULT false, profile jsonb NOT NULL DEFAULT '{}',
 prefs jsonb NOT NULL DEFAULT '{"comments":true,"messages":true,"events":true,"mutedEvents":[]}',
 onboarded boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions (token_hash text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE, csrf text NOT NULL, expires_at timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
CREATE TABLE IF NOT EXISTS fursonas(id text PRIMARY KEY,user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,data jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS creators(user_id text PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS assets(id text PRIMARY KEY,user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,bytes integer NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS posts(id text PRIMARY KEY,user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,data jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS comments(id text PRIMARY KEY,post_id text NOT NULL REFERENCES posts(id) ON DELETE CASCADE,user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,text text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS likes(post_id text NOT NULL REFERENCES posts(id) ON DELETE CASCADE,user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(post_id,user_id));
CREATE TABLE IF NOT EXISTS follows(follower_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,followed_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(follower_id,followed_id),CHECK(follower_id<>followed_id));
CREATE TABLE IF NOT EXISTS blocks(blocker_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,blocked_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(blocker_id,blocked_id),CHECK(blocker_id<>blocked_id));
CREATE TABLE IF NOT EXISTS events(id text PRIMARY KEY,user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,data jsonb NOT NULL,capacity integer NOT NULL CHECK(capacity BETWEEN 1 AND 200),starts_at timestamptz NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS rsvps(event_id text NOT NULL REFERENCES events(id) ON DELETE CASCADE,user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,status text NOT NULL CHECK(status IN ('going','waiting')),created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(event_id,user_id));
CREATE TABLE IF NOT EXISTS announcements(id text PRIMARY KEY,event_id text NOT NULL REFERENCES events(id) ON DELETE CASCADE,text text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS conversations(id text PRIMARY KEY,user_a text NOT NULL REFERENCES users(id) ON DELETE CASCADE,user_b text NOT NULL REFERENCES users(id) ON DELETE CASCADE,requested_by text NOT NULL REFERENCES users(id),status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','rejected')),created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(user_a,user_b),CHECK(user_a<user_b));
CREATE TABLE IF NOT EXISTS messages(id text PRIMARY KEY,conversation_id text NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,sender_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,text text NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),read_at timestamptz);
CREATE INDEX IF NOT EXISTS messages_thread ON messages(conversation_id,created_at);
CREATE TABLE IF NOT EXISTS notifications(id text PRIMARY KEY,user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,actor_id text REFERENCES users(id),kind text NOT NULL,text text NOT NULL,target text NOT NULL,read_at timestamptz,created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS notifications_user ON notifications(user_id,created_at);
CREATE TABLE IF NOT EXISTS reports(id text PRIMARY KEY,reporter_id text NOT NULL REFERENCES users(id),target_type text NOT NULL,target_id text NOT NULL,reason text NOT NULL,evidence jsonb NOT NULL DEFAULT '{}',status text NOT NULL DEFAULT 'open',created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS moderation_log(id text PRIMARY KEY,moderator_id text NOT NULL REFERENCES users(id),action text NOT NULL,target_id text NOT NULL,reason text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
INSERT INTO schema_migrations(version) VALUES ('001_initial') ON CONFLICT DO NOTHING;
