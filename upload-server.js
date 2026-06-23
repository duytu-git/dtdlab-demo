/**
 * upload-server.js — simple Node.js HTTP upload endpoint (demo for dtdlab).
 *
 * GH-102 fix: guard against empty (0-byte) file uploads that previously caused
 * an unhandled crash when the buffer parser attempted to read a zero-length body.
 *
 * Usage:
 *   node upload-server.js          # listens on port 3001
 *   PORT=8080 node upload-server.js
 */

const http = require('http');

const PORT = process.env.PORT || 3001;

/**
 * Parse a multipart/form-data body and return { filename, size, buffer }.
 * Throws if the Content-Type header is not multipart/form-data.
 * Returns null for fields that are not file parts.
 */
function parseMultipart(body, contentType) {
  const match = contentType && contentType.match(/boundary=([^\s;]+)/);
  if (!match) throw new Error('Missing multipart boundary');
  const boundary = '--' + match[1];

  const parts = body.split(boundary).slice(1); // skip preamble
  for (const part of parts) {
    if (part.trim() === '--' || part.trim() === '') continue;

    const [rawHeaders, ...bodyChunks] = part.split('\r\n\r\n');
    const headers = rawHeaders.trim();

    const filenameMatch = headers.match(/filename="([^"]+)"/i);
    if (!filenameMatch) continue; // not a file part

    const filename = filenameMatch[1];
    // Remove trailing boundary marker (\r\n)
    const fileContent = bodyChunks.join('\r\n\r\n').replace(/\r\n$/, '');
    const size = Buffer.byteLength(fileContent, 'utf8');

    return { filename, size, buffer: fileContent };
  }
  return null;
}

function handleUpload(req, res) {
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    const body = Buffer.concat(chunks).toString('utf8');
    const contentType = req.headers['content-type'] || '';

    let filePart;
    try {
      filePart = parseMultipart(body, contentType);
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
      return;
    }

    if (!filePart) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'No file part found in request.' }));
      return;
    }

    // GH-102 fix: reject empty (0-byte) uploads with a clear validation error
    // instead of passing an empty buffer to downstream processing which crashed.
    if (filePart.size === 0) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        error: 'Uploaded file is empty (0 bytes). Please upload a non-empty file.',
      }));
      return;
    }

    // Proceed with normal processing
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      message: 'File uploaded successfully.',
      filename: filePart.filename,
      size: filePart.size,
    }));
  });

  req.on('error', (err) => {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal server error: ' + err.message }));
  });
}

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/upload') {
    handleUpload(req, res);
  } else if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Upload server listening on port ${PORT}`);
  });
}

module.exports = { server, parseMultipart };
