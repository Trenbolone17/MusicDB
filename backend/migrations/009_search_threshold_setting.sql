-- pg_trgm's word-similarity operator (<%), which search uses on performer credits, defaults to
-- a 0.6 cut-off: too strict for a one-letter slip in a short name ("sitara" scores 0.5 against
-- "Sithara"). 0.45 keeps such typos matching while the trigram index stays usable.
--
-- This used to be sent as a connection start-up option, which connection poolers such as
-- PgBouncer (Neon's pooled connections) reject. As the database's own default it applies to
-- every new connection, pooled or not. The database name differs between dev, test, and
-- production, so the statement is built at run time.
DO $$
BEGIN
  EXECUTE format('ALTER DATABASE %I SET pg_trgm.word_similarity_threshold = 0.45', current_database());
END
$$;
