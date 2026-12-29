/** The Cloudinary driver against a pretend Cloudinary: nothing is sent over the internet. */
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cloudinary, sign } from '../src/integrations/cloudinary.js';

const realFetch = globalThis.fetch;
const temp = path.join(os.tmpdir(), `merawall-cloudinary-test-${process.pid}`);
fs.writeFileSync(temp, 'photo');
const { error } = console;
afterEach(() => { globalThis.fetch = realFetch; console.error = error; });
test.after(() => fs.rmSync(temp, { force: true }));

const drive = cloudinary('cloudinary://123:top-secret@demo');
/** Answers in turn; an Error is a broken connection. */
function pretend(...answers) {
  const calls = [];
  globalThis.fetch = async (url, { body }) => {
    calls.push({ url, ...Object.fromEntries(body) });
    const answer = answers[Math.min(calls.length, answers.length) - 1];
    if (answer instanceof Error) throw answer;
    return Response.json(answer.body ?? {}, { status: answer.status ?? 200 });
  };
  console.error = () => {};
  return calls;
}

test('signature follows the example in the Cloudinary documentation', () => {
  assert.equal(sign({ timestamp: 1315060510, public_id: 'sample_image', eager: 'w_400,h_300,c_pad|w_260,h_200,c_crop' }, 'abcd'), 'bfd09f95f331f558cbd1320e67aa8d488770583e');
});

test('photos and videos are uploaded signed, without the secret', async () => {
  const calls = pretend({});
  assert.equal(await drive.save(temp, 'a1.jpg'), 'a1.jpg');
  assert.equal(await drive.save(temp, 'b2.mp4'), 'b2.mp4');
  await drive.remove('b2.mp4');
  assert.deepEqual(calls.map((c) => c.url.replace('https://api.cloudinary.com/v1_1/demo/', '')), ['image/upload', 'video/upload', 'video/destroy']);
  assert.equal(calls[0].public_id, 'merawall/a1');
  assert.equal(calls[1].transformation, undefined);
  const { url, file, api_key: _key, signature, ...signed } = calls[0];
  assert.equal(signature, sign(signed, 'top-secret'));
  assert.equal(await file.text(), 'photo');
  assert.ok(!JSON.stringify(calls).includes('top-secret'));
});

test('a broken connection is tried once more; a refusal is explained and not repeated', async () => {
  assert.equal((pretend(new TypeError('fetch failed'), {}), await drive.save(temp, 'a1.jpg')), 'a1.jpg');
  pretend(new TypeError('fetch failed'));
  await assert.rejects(drive.save(temp, 'a1.jpg'), { status: 502 });
  const bad = pretend({ status: 400, body: { error: { message: 'Invalid image file' } } });
  await assert.rejects(drive.save(temp, 'a1.jpg'), { status: 400 });
  assert.equal(bad.length, 1);
  pretend({ status: 401 });
  await assert.rejects(drive.save(temp, 'a1.jpg'), { status: 502 });
});

test('addresses: photos optimised, videos as they are', () => {
  assert.equal(drive.publicUrl('a1.jpg'), 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto/v1/merawall/a1.jpg');
  assert.equal(drive.publicUrl('b2.mp4'), 'https://res.cloudinary.com/demo/video/upload/v1/merawall/b2.mp4');
});
