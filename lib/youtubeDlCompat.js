const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

/**
 * Compatibility shim for the old `youtube-dl` package API
 * (getYtdlBinary / getInfo), backed by youtube-dl-exec (yt-dlp).
 */

function getYtdlBinary() {
  const pkgDir = path.dirname(require.resolve('youtube-dl-exec/package.json'));
  const exeName = process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp';
  const candidates = [
    path.join(pkgDir, 'bin', exeName),
    path.join(pkgDir, 'bin', 'youtube-dl'),
    path.join(pkgDir, exeName)
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return candidates[0];
}

function parseJsonOutput(output) {
  const trimmed = output.trim();
  if (!trimmed) {
    throw new Error('yt-dlp produced no output');
  }

  try {
    return JSON.parse(trimmed);
  } catch (e) {
    // fall back to line-delimited JSON (e.g. -j without --dump-single-json)
    const items = trimmed
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.startsWith('{') || line.startsWith('['))
      .map(line => JSON.parse(line));

    if (items.length === 0) {
      throw e;
    }

    return items.length === 1 ? items[0] : items;
  }
}

function getInfo(url, options, cb) {
  const args = (options || []).concat([url]);
  const binary = getYtdlBinary();
  const ls = spawn(binary, args);

  let stdout = '';
  let stderr = '';

  ls.stdout.on('data', data => { stdout += data; });
  ls.stderr.on('data', data => { stderr += data; });

  ls.on('error', err => cb(err, null));

  ls.on('close', code => {
    if (code !== 0) {
      return cb(new Error(stderr || `yt-dlp exited with code ${code}`), null);
    }

    try {
      cb(null, parseJsonOutput(stdout));
    } catch (err) {
      cb(err, null);
    }
  });
}

module.exports = {
  getYtdlBinary,
  getInfo
};
