/**
 * Chunked upload transport.
 *
 * Protocol: the client POSTs one chunk per request to /upload with
 *   - multipart field `file` containing the raw chunk bytes
 *   - query params: uploadId, fileName, fileSize, chunkIndex, totalChunks
 *     plus all upload metadata (title, description, visibility, rating,
 *     category, subcategory, uploadToken)
 *
 * Chunks are stored at ./upload/<uploadId>/<chunkIndex+1> — the same layout
 * the processing pipeline in controllers/backend/uploading.js expects.
 * Once every chunk exists, `callback('done', fileName, uploadId, uploadId)`
 * fires and req.chunkInfo is populated for the controller.
 */
const fs = require('fs');
const path = require('path');
const mv = require('mv');

const UPLOAD_DIR = './upload';
const MAX_CHUNKS = 10000;

function chunkDir(uploadId) {
  return path.join(UPLOAD_DIR, uploadId);
}

function chunkPath(uploadId, index) {
  return path.join(chunkDir(uploadId), String(index));
}

function allChunksExist(uploadId, totalChunks) {
  for (let i = 1; i <= totalChunks; i++) {
    if (!fs.existsSync(chunkPath(uploadId, i))) return false;
  }
  return true;
}

function fail(res, status, code) {
  res.status(code || 400);
  res.send(status);
}

exports.post = function post(req, res, callback) {
  const q = req.query || {};

  const uploadId = String(q.uploadId || '');
  const fileName = String(q.fileName || '');
  const fileSize = parseInt(q.fileSize, 10);
  const totalChunks = parseInt(q.totalChunks, 10);
  const chunkIndex = parseInt(q.chunkIndex, 10);

  if (!/^[A-Za-z0-9_-]{6,64}$/.test(uploadId)) {
    return fail(res, 'invalid_upload_id', 400);
  }
  if (!fileName || !Number.isFinite(fileSize) || fileSize <= 0) {
    return fail(res, 'invalid_file', 400);
  }
  if (!Number.isInteger(totalChunks) || totalChunks < 1 || totalChunks > MAX_CHUNKS) {
    return fail(res, 'invalid_total_chunks', 400);
  }
  if (!Number.isInteger(chunkIndex) || chunkIndex < 0 || chunkIndex >= totalChunks) {
    return fail(res, 'invalid_chunk_index', 400);
  }

  const uploaded = req.files && req.files.file;
  if (!uploaded || !uploaded.size) {
    return fail(res, 'invalid_resumable_request', 400);
  }

  const dir = chunkDir(uploadId);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const dest = chunkPath(uploadId, chunkIndex + 1);
  // allow retries to overwrite a previously written chunk
  try {
    if (fs.existsSync(dest)) fs.unlinkSync(dest);
  } catch (e) { /* ignore */ }

  mv(uploaded.path, dest, function (err) {
    if (err) {
      console.log('chunk write error:', err);
      return fail(res, 'chunk_write_error', 500);
    }

    if (!allChunksExist(uploadId, totalChunks)) {
      res.send('partly_done');
      return;
    }

    // all chunks present — hand off to the processing pipeline
    req.chunkInfo = {
      resumableTotalSize: fileSize,
      resumableChunkNumber: totalChunks,
      resumableTotalChunks: totalChunks
    };
    callback('done', fileName, uploadId, uploadId);
  });
};
