/**
 * Regression tests for the empty-file-upload fix (GH-102).
 *
 * Run with: node test/upload.test.js
 * (No test framework required — uses built-in assert + http.)
 */

const http = require('http');
const assert = require('assert');
const { server } = require('../upload-server');

const TEST_PORT = 13001;

function request(options, body) {
  return new Promise((resolve, reject) => {
    const req = http.request({ port: TEST_PORT, ...options }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        let json;
        try { json = JSON.parse(Buffer.concat(chunks).toString()); } catch { json = null; }
        resolve({ status: res.statusCode, body: json });
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

function multipartBody(boundary, filename, content) {
  return [
    `--${boundary}`,
    `Content-Disposition: form-data; name="file"; filename="${filename}"`,
    'Content-Type: application/octet-stream',
    '',
    content,
    `--${boundary}--`,
    '',
  ].join('\r\n');
}

const tests = [];
function test(name, fn) { tests.push({ name, fn }); }

// ── Regression test: empty file must NOT crash the server ─────────────────────
test('GH-102: empty (0-byte) file upload returns HTTP 400 with clear message', async () => {
  const boundary = 'testboundary123';
  const body = multipartBody(boundary, 'empty.txt', ''); // 0-byte content
  const { status, body: json } = await request(
    {
      method: 'POST',
      path: '/upload',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': Buffer.byteLength(body),
      },
    },
    body,
  );
  assert.strictEqual(status, 400, `Expected 400 but got ${status}`);
  assert.ok(json && json.error, 'Response should have an error field');
  assert.ok(
    json.error.toLowerCase().includes('empty'),
    `Error message should mention "empty", got: ${json.error}`,
  );
});

// ── Normal file upload should still succeed ───────────────────────────────────
test('Non-empty file upload returns HTTP 200', async () => {
  const boundary = 'testboundary456';
  const content = 'hello world';
  const body = multipartBody(boundary, 'hello.txt', content);
  const { status, body: json } = await request(
    {
      method: 'POST',
      path: '/upload',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': Buffer.byteLength(body),
      },
    },
    body,
  );
  assert.strictEqual(status, 200, `Expected 200 but got ${status}`);
  assert.strictEqual(json.filename, 'hello.txt');
  assert.ok(json.size > 0, 'size should be > 0');
});

// ── Missing file part returns 400 ─────────────────────────────────────────────
test('Request with no file part returns HTTP 400', async () => {
  const boundary = 'testboundary789';
  const body = `--${boundary}\r\nContent-Disposition: form-data; name="field"\r\n\r\nvalue\r\n--${boundary}--\r\n`;
  const { status } = await request(
    {
      method: 'POST',
      path: '/upload',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': Buffer.byteLength(body),
      },
    },
    body,
  );
  assert.strictEqual(status, 400);
});

// ── Runner ────────────────────────────────────────────────────────────────────
async function run() {
  server.listen(TEST_PORT, async () => {
    let passed = 0;
    let failed = 0;
    for (const { name, fn } of tests) {
      try {
        await fn();
        console.log(`  ✓ ${name}`);
        passed++;
      } catch (err) {
        console.error(`  ✗ ${name}`);
        console.error(`    ${err.message}`);
        failed++;
      }
    }
    server.close();
    console.log(`\n${passed} passed, ${failed} failed`);
    process.exit(failed > 0 ? 1 : 0);
  });
}

run();
