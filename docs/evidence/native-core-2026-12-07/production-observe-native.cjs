// Passive, disposable native wire observer. No permission decision or tool execution.
const fs = require('node:fs');
const output = '/private/tmp/game-studio-production-hooks-review-a1c5kj7n/review/passive-events.jsonl';
const limit = 1024 * 1024;
(async () => {
  const chunks = []; let total = 0, retained = 0;
  for await (const bytes of process.stdin) {
    total += bytes.length;
    if (retained < limit) {
      const kept = bytes.subarray(0, limit - retained);
      chunks.push(kept); retained += kept.length;
    }
  }
  const bytes = Buffer.concat(chunks);
  let wire = null;
  try { wire = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); } catch {}
  fs.appendFileSync(output, JSON.stringify({ schemaVersion: 1, observedAt: new Date().toISOString(),
    totalBytes: total, truncated: total > limit, wire, rawBase64: bytes.toString('base64') }) + '\n', { mode: 0o600 });
})().catch(error => {
  process.stderr.write(`Passive Hook observation unavailable: ${error.message}\n`);
}).finally(() => {
  // Empty native response neither grants permission nor suppresses a production denial.
  process.stdout.write('{}\n');
});
