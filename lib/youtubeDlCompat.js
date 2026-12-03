/**
 * Compatibility shim for the old `youtube-dl` package, backed by yt-dlp
 * via youtube-dl-exec. Exposes getYtdlBinary() and getInfo(url, opts, cb).
 */
const path = require('path');
const { youtubeDl } = require('youtube-dl-exec');

function getYtdlBinary() {
  const bin = process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp';
  return path.join(__dirname, '..', 'node_modules', 'youtube-dl-exec', 'bin', bin);
}

function getInfo(url, options, cb) {
  if (typeof options === 'function') {
    cb = options;
    options = {};
  }
  options = options || [];
  const flags = Array.isArray(options) ? options.slice() : [];
  flags.push('--dump-json');
  youtubeDl(url, flags)
    .then(out => {
      try {
        cb(null, JSON.parse(out));
      } catch (e) {
        cb(e);
      }
    })
    .catch(err => cb(err));
}

module.exports = { getYtdlBinary, getInfo };
