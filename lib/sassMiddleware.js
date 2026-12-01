const sass = require('sass');
const fs = require('fs');
const path = require('path');
const { fileURLToPath } = require('url');

/**
 * Drop-in replacement for node-sass-middleware backed by dart-sass.
 * Compiles <name>.scss to <name>.css on request, caching by source mtimes.
 */
module.exports = function sassMiddleware(options) {
  const src = options.src;
  const dest = options.dest || src;
  const cache = new Map();

  const signatureFor = result => result.loadedUrls
    .map(url => {
      try {
        return fs.statSync(fileURLToPath(url)).mtimeMs;
      } catch (e) {
        return 0;
      }
    })
    .join(',');

  return function sassCompiler(req, res, next) {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || !req.path.toLowerCase().endsWith('.css')) {
      return next();
    }

    const scssPath = path.join(src, `${req.path.slice(0, -4)}.scss`);

    if (!fs.existsSync(scssPath)) {
      return next();
    }

    try {
      const result = sass.compile(scssPath, {
        logger: sass.Logger.silent
      });
      const signature = signatureFor(result);
      const cached = cache.get(scssPath);

      res.setHeader('Content-Type', 'text/css');
      res.setHeader('Cache-Control', 'no-cache');

      if (cached && cached.signature === signature) {
        return res.send(cached.css);
      }

      cache.set(scssPath, { signature, css: result.css });
      res.send(result.css);
    } catch (err) {
      return next(err);
    }
  };
};
