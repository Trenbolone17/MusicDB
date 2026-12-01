const { query } = require('../db');

// About one increment in this many also deletes expired counters, which keeps the table small
// without a scheduled job (serverless hosts have none).
const SWEEP_ONE_IN = 100;

// An express-rate-limit store that keeps counters in the rate_limits table, so every copy of
// the API counts together. Each limiter needs its own prefix, because they key on the same IP
// addresses and user ids.
class PostgresStore {
  constructor(prefix) {
    this.prefix = `${prefix}:`;
    // Tells express-rate-limit these counters are shared, not private to this process.
    this.localKeys = false;
  }

  // Called once by express-rate-limit with the limiter's options.
  init(options) {
    this.windowMs = options.windowMs;
  }

  // Fixed windows: a client's first hit starts a window of windowMs, and the first hit after
  // it ends starts a new one at 1. The upsert is a single statement, so concurrent requests
  // can't lose a count.
  async increment(key) {
    const { rows } = await query(
      `INSERT INTO rate_limits AS r (key, hits, reset_at)
       VALUES ($1, 1, now() + $2::double precision * interval '1 millisecond')
       ON CONFLICT (key) DO UPDATE SET
         hits     = CASE WHEN r.reset_at <= now() THEN 1 ELSE r.hits + 1 END,
         reset_at = CASE WHEN r.reset_at <= now() THEN EXCLUDED.reset_at ELSE r.reset_at END
       RETURNING hits, reset_at AS "resetAt"`,
      [this.prefix + key, this.windowMs],
    );
    if (Math.random() < 1 / SWEEP_ONE_IN) {
      await query('DELETE FROM rate_limits WHERE reset_at <= now()');
    }
    return { totalHits: rows[0].hits, resetTime: rows[0].resetAt };
  }

  // Takes back a hit, for limiters that only count failed requests (skipSuccessfulRequests).
  async decrement(key) {
    await query('UPDATE rate_limits SET hits = hits - 1 WHERE key = $1 AND hits > 0 AND reset_at > now()', [
      this.prefix + key,
    ]);
  }

  async resetKey(key) {
    await query('DELETE FROM rate_limits WHERE key = $1', [this.prefix + key]);
  }
}

module.exports = { PostgresStore };
