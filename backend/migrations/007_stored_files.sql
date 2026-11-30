-- Uploaded files (profile pictures) for the "db" storage driver. Serverless hosts keep no
-- files between requests, and avatars are small (a 256px WebP is a few KB), so Postgres holds
-- them. Keys are the same paths the disk driver would use ("avatars/12-a1b2.webp").
CREATE TABLE stored_files (
  key          text PRIMARY KEY,
  content_type text NOT NULL,
  data         bytea NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);
