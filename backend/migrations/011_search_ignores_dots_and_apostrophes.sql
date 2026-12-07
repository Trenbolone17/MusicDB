-- Search used to keep dots and apostrophes, so "L.E.S." was indexed as the single word "l.e.s"
-- and a search for "les" never found it; "Don't" became "don" + "t", so "dont" missed too.
-- f_search_text() is what both sides are now compared through: accents stripped (f_unaccent)
-- and then dots and apostrophes removed, so "L.E.S." -> "LES" and "Don’t" -> "Dont". The API
-- runs the search text through the same function.
CREATE OR REPLACE FUNCTION f_search_text(text) RETURNS text
  LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
  RETURN regexp_replace(public.f_unaccent($1), '[.''’ʼ]', '', 'g');

-- Generated columns can't be altered in place, so each search vector is rebuilt with its index,
-- and each trigram index is recreated over the new expression (search.js must match it for
-- the index to be used).
DROP INDEX artists_search_idx;
ALTER TABLE artists DROP COLUMN search_vector;
ALTER TABLE artists ADD COLUMN search_vector tsvector
  GENERATED ALWAYS AS (to_tsvector('simple', f_search_text(name))) STORED;
CREATE INDEX artists_search_idx ON artists USING gin (search_vector);
DROP INDEX artists_name_trgm_idx;
CREATE INDEX artists_name_trgm_idx ON artists USING gin (f_search_text(name) gin_trgm_ops);

DROP INDEX albums_search_idx;
ALTER TABLE albums DROP COLUMN search_vector;
ALTER TABLE albums ADD COLUMN search_vector tsvector
  GENERATED ALWAYS AS (to_tsvector('simple', f_search_text(title))) STORED;
CREATE INDEX albums_search_idx ON albums USING gin (search_vector);
DROP INDEX albums_title_trgm_idx;
CREATE INDEX albums_title_trgm_idx ON albums USING gin (f_search_text(title) gin_trgm_ops);

DROP INDEX tracks_search_idx;
ALTER TABLE tracks DROP COLUMN search_vector;
ALTER TABLE tracks ADD COLUMN search_vector tsvector GENERATED ALWAYS AS (
  setweight(to_tsvector('simple', f_search_text(title)), 'A') ||
  setweight(to_tsvector('simple', f_search_text(coalesce(credit, ''))), 'B')
) STORED;
CREATE INDEX tracks_search_idx ON tracks USING gin (search_vector);
DROP INDEX tracks_title_trgm_idx;
CREATE INDEX tracks_title_trgm_idx ON tracks USING gin (f_search_text(title) gin_trgm_ops);
DROP INDEX tracks_credit_trgm_idx;
CREATE INDEX tracks_credit_trgm_idx ON tracks USING gin (f_search_text(credit) gin_trgm_ops);
