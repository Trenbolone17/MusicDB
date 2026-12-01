const { rateLimit } = require('express-rate-limit');
const { AppError } = require('../errors');
const { PostgresStore } = require('./rateLimitStore');

// Allows `max` requests per client within `windowMs`, then answers with the standard error
// shape. `name` keeps this limiter's counters apart from the others in Postgres. With
// skipSuccessfulRequests, only requests that end in an error count toward the limit.
// keyGenerator switches from per-IP to another key, such as the signed-in user.
function createRateLimiter({ name, max, windowMs, skipSuccessfulRequests = false, keyGenerator }) {
  return rateLimit({
    windowMs,
    limit: max,
    skipSuccessfulRequests,
    store: new PostgresStore(name),
    ...(keyGenerator && { keyGenerator }),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res, next) => {
      next(new AppError(429, 'RATE_LIMITED', 'Too many attempts. Please wait a few minutes and try again.'));
    },
  });
}

module.exports = { createRateLimiter };
