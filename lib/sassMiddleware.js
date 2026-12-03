/**
 * Drop-in replacement for node-sass-middleware using dart-sass.
 * Compiles .scss/.sass files from `src` on request and serves the CSS.
 */
const sass = require('sass');
const path = require('path');
const fs = require('fs');

module.exports = function sassMiddleware(options = {}) {
  const src = options.src;
  const dest = options.dest || src;
  const extensions = options.extensions || ['.scss', '.sass'];
  const cache = new Map();

  function compile(scssPath, cb) {
    let mtime;
    try {
      mtime = fs.statSync(scssPath).mtimeMs;
    } catch (e) {
      return cb(e);
    }
    const cached = cache.get(scssPath);
    if (cached && cached.mtime === mtime) return cb(null, cached.css);

    sass.render({ file: scssPath }, (err, result) => {
      if (err) return cb(err);
      const css = result.css.toString();
      cache.set(scssPath, { mtime, css });
      cb(null, css);
    });
  }

  return function sassMiddlewareRequest(req, res, next) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();

    let urlPath;
    try {
      urlPath = decodeURIComponent(req.path);
    } catch (e) {
      return next();
    }
    if (!urlPath.endsWith('.css')) return next();

    const base = urlPath.slice(0, -'.css'.length);
    const scssPath = extensions
      .map(ext => path.join(src, base + ext))
      .find(p => fs.existsSync(p));

    if (!scssPath) return next();

    compile(scssPath, (err, css) => {
      if (err) return next(err);
      res.setHeader('Content-Type', 'text/css; charset=utf-8');
      res.send(css);
    });
  };
};
