/**
 * Chunked file uploader.
 *
 * uploadFile({ file, fields, onProgress })
 *   - slices `file` into 8MB chunks
 *   - POSTs each chunk to /upload as multipart (field name `file`)
 *     with metadata passed as query params
 *   - resolves with the parsed JSON response of the final chunk
 *     ({ url, uniqueTag, message })
 */

const CHUNK_SIZE = 8 * 1024 * 1024;
const MAX_RETRIES = 3;
const UPLOAD_URL = '/upload';

function newUploadId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'upl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
}

function sendChunk({ uploadId, index, totalChunks, fields, fileName, fileSize, blob, onChunkBytes }) {
  return new Promise((resolve, reject) => {
    const params = new URLSearchParams({
      ...fields,
      uploadId,
      fileName,
      fileSize: String(fileSize),
      chunkIndex: String(index),
      totalChunks: String(totalChunks)
    });

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${UPLOAD_URL}?${params.toString()}`);

    xhr.upload.onprogress = e => {
      if (e.lengthComputable && onChunkBytes) onChunkBytes(e.loaded);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(xhr.responseText);
      } else {
        reject(new Error(xhr.responseText || `Chunk ${index + 1}/${totalChunks} failed (HTTP ${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error(`Chunk ${index + 1}/${totalChunks} network error`));
    xhr.ontimeout = () => reject(new Error(`Chunk ${index + 1}/${totalChunks} timed out`));

    const fd = new FormData();
    fd.append('file', blob, fileName);
    xhr.send(fd);
  });
}

async function sendChunkWithRetry(args) {
  let lastErr;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      return await sendChunk(args);
    } catch (e) {
      lastErr = e;
      await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
  throw lastErr;
}

export async function uploadFile({ file, fields = {}, onProgress }) {
  const uploadId = newUploadId();
  const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE));
  const cleanFields = {};
  Object.keys(fields).forEach(k => {
    if (fields[k] != null && fields[k] !== '') cleanFields[k] = String(fields[k]);
  });

  let sentBase = 0;
  let lastResponse = '';

  for (let i = 0; i < totalChunks; i++) {
    const start = i * CHUNK_SIZE;
    const blob = file.slice(start, Math.min(start + CHUNK_SIZE, file.size));
    const base = sentBase;

    lastResponse = await sendChunkWithRetry({
      uploadId,
      index: i,
      totalChunks,
      fields: cleanFields,
      fileName: file.name,
      fileSize: file.size,
      blob,
      onChunkBytes: loaded => {
        if (onProgress) onProgress(Math.min(1, (base + loaded) / file.size));
      }
    });

    sentBase += blob.size;
    if (onProgress) onProgress(sentBase / file.size);
  }

  try {
    return JSON.parse(lastResponse);
  } catch (e) {
    return { raw: lastResponse };
  }
}
