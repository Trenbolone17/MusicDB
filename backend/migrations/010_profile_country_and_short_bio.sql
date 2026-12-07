-- Profiles gain a country of origin, stored as an ISO 3166-1 alpha-2 code ("IN", "GB"); the
-- app shows its name. NULL means not set.
ALTER TABLE users ADD COLUMN country text CHECK (country ~ '^[A-Z]{2}$');

-- Bios become a short line: at most 100 characters (was 1000). If any existing bio were longer,
-- this would fail rather than cut someone's text; none were when the limit changed.
ALTER TABLE users DROP CONSTRAINT users_bio_check;
ALTER TABLE users ADD CONSTRAINT users_bio_check CHECK (length(bio) <= 100);
