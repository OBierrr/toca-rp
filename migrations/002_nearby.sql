CREATE TABLE IF NOT EXISTS nearby_locations (
 user_id text PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 region_lat double precision NOT NULL CHECK(region_lat BETWEEN -85 AND 85),
 region_lon double precision NOT NULL CHECK(region_lon BETWEEN -180 AND 180),
 expires_at timestamptz NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS nearby_expiry ON nearby_locations(expires_at);
