-- Rate-limit counters, shared by every running copy of the API. Serverless hosts run several
-- short-lived copies at once, so counters kept in memory would split between them and reset on
-- every cold start. One row per limiter and client, for the current fixed window.
CREATE TABLE rate_limits (
  key      text PRIMARY KEY,          -- "<limiter>:<IP address or user id>"
  hits     integer NOT NULL CHECK (hits >= 0),
  reset_at timestamptz NOT NULL       -- when the current window ends
);
