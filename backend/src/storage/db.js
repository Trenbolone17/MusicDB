const { query } = require('../db');

// Keeps uploads in the stored_files table and serves them from there, so the app needs no
// writable disk (which serverless hosts such as Vercel don't provide).
function createDbStorage({ publicUrl }) {
  return {
    async put(key, buffer, contentType) {
      await query(
        `INSERT INTO stored_files (key, content_type, data) VALUES ($1, $2, $3)
         ON CONFLICT (key) DO UPDATE SET content_type = EXCLUDED.content_type, data = EXCLUDED.data`,
        [key, contentType, buffer],
      );
    },
    async remove(key) {
      await query('DELETE FROM stored_files WHERE key = $1', [key]);
    },
    urlFor(key) {
      return `${publicUrl}/${key}`;
    },
    // Express middleware, mounted at publicUrl. Unknown keys fall through to the JSON 404.
    serve() {
      return async (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        const { rows } = await query('SELECT content_type, data FROM stored_files WHERE key = $1', [req.path.slice(1)]);
        if (rows.length === 0) return next();

        // Every upload gets a fresh random key, so a URL's content never changes.
        res.set('Cache-Control', 'public, max-age=604800, immutable');
        res.set('X-Content-Type-Options', 'nosniff');
        res.type(rows[0].content_type).send(rows[0].data);
      };
    },
  };
}

module.exports = { createDbStorage };
