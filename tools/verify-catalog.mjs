import assert from 'node:assert/strict';
import { createHash, createPublicKey, verify } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

const site = new URL('../site/', import.meta.url);
const config = JSON.parse(readFileSync(new URL('../registry.config.json', import.meta.url), 'utf8'));
const indexBytes = readFileSync(new URL('registry.json', site));
const signature = readFileSync(new URL('registry.json.sig', site), 'utf8').trim();
const [algorithm, publicKey] = config.publicKey.split(':');
const rawKey = Buffer.from(publicKey, 'base64');
assert.equal(algorithm, 'ed25519');
assert.equal(rawKey.length, 32);
const key = createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: rawKey.toString('base64url') }, format: 'jwk' });
assert.ok(verify(null, indexBytes, key, Buffer.from(signature, 'base64')), 'Invalid registry signature');

const index = JSON.parse(indexBytes);
assert.equal(index.schema, 2);
assert.equal(index.namespace, config.namespace);
assert.equal(index.publicKey, config.publicKey);
assert.deepEqual(index.revoked, JSON.parse(readFileSync(new URL('../revoked.json', import.meta.url), 'utf8')));
assert.ok(Array.isArray(index.plugins));

const expected = new Set(['registry.json', 'registry.json.sig']);
for (const entry of index.plugins) {
  assert.ok(entry.id.startsWith(`${config.namespace}/`), `Wrong namespace: ${entry.id}`);
  assert.match(entry.package, /^[a-z0-9][a-z0-9.-]*\.nolia$/);
  assert.ok(!expected.has(entry.package), `Duplicate package file: ${entry.package}`);
  expected.add(entry.package);
  const bytes = readFileSync(new URL(entry.package, site));
  assert.equal(bytes.length, entry.bytes, `${entry.package}: size mismatch`);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256, `${entry.package}: SHA-256 mismatch`);
}
assert.deepEqual(
  readdirSync(site, { withFileTypes: true }).map((entry) => {
    assert.ok(entry.isFile(), `Unexpected non-file: ${entry.name}`);
    return entry.name;
  }).sort(),
  [...expected].sort(),
);
console.log(`Verified schema 2 signature and ${index.plugins.length} package(s).`);
