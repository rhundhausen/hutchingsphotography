// Checks for the contact Worker, with Turnstile and Resend mocked. Nothing is sent.
// Run: node --test worker/index.test.mjs
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import worker from './index.js';

const SITE = 'https://site.example';
const address = (name) => [name, 'mail.example'].join('@'); // no literal addresses in the repo
const secrets = () => ({
  RESEND_API_KEY: 'test-key',
  EMAIL_FROM: `Site <${address('from')}>`,
  EMAIL_TO: `${address('one')}, ${address('two')}`,
  TURNSTILE_SECRET_KEY: 'test-secret',
});
const realFetch = globalThis.fetch;
const realError = console.error;
let sent;
let logs;
let turnstileOk;
let resendOk;

beforeEach(() => {
  sent = [];
  logs = [];
  turnstileOk = true;
  resendOk = true;
  console.error = (...a) => logs.push(a.join(' '));
  globalThis.fetch = async (url, init) => {
    if (String(url).includes('siteverify')) return Response.json({ success: turnstileOk });
    assert.equal(String(url), 'https://api.resend.com/emails');
    sent.push(JSON.parse(init.body));
    return new Response('{}', { status: resendOk ? 200 : 500 });
  };
});
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
});

async function post(fields = {}, { env = secrets(), origin = SITE } = {}) {
  const body = new FormData();
  const all = { name: 'Pat', email: address('pat'), subject: 'Hello', message: 'I loved the book.', t: '1000', 'cf-turnstile-response': 'token', ...fields };
  for (const [k, v] of Object.entries(all)) body.set(k, v);
  const headers = { Accept: 'application/json', ...(origin ? { Origin: origin } : {}) };
  const res = await worker.fetch(new Request(`${SITE}/api/contact`, { method: 'POST', body, headers }), env);
  return { status: res.status, ...(await res.json()) };
}

test('a good message is sent to every recipient, with the visitor as Reply-To', async () => {
  const r = await post();
  assert.equal(r.ok, true);
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0].to, [address('one'), address('two')]);
  assert.equal(sent[0].reply_to, address('pat'));
  assert.equal(sent[0].subject, '[Hutchings Photography] Hello');
});

for (const name of Object.keys(secrets())) {
  test(`missing ${name}: 500, logged by name, nothing sent`, async () => {
    const r = await post({}, { env: { ...secrets(), [name]: ' ' } });
    assert.equal(r.status, 500);
    assert.equal(sent.length, 0);
    assert.ok(logs.some((l) => l.includes(name)));
  });
}

test('failed Turnstile: refused, nothing sent', async () => {
  turnstileOk = false;
  assert.equal((await post()).ok, false);
  assert.equal(sent.length, 0);
});

test('no Turnstile token: refused, nothing sent', async () => {
  assert.equal((await post({ 'cf-turnstile-response': '' })).ok, false);
  assert.equal(sent.length, 0);
});

test('a link in the message or subject still sends, flagged as possible spam', async () => {
  await post({ message: 'See https://spam.example/x' });
  await post({ subject: 'www.spam.example' });
  assert.equal(sent[0].subject, '[Hutchings Photography] [Possible spam] Hello');
  assert.equal(sent[1].subject, '[Hutchings Photography] [Possible spam] www.spam.example');
});

test('hidden field or too-fast submit: looks accepted, nothing sent', async () => {
  assert.equal((await post({ website: 'x' })).ok, true);
  assert.equal((await post({ t: String(Date.now()) })).ok, true);
  assert.equal(sent.length, 0);
});

test('posts from another site, or with an opaque origin, are refused', async () => {
  assert.equal((await post({}, { origin: 'https://other.example' })).ok, false);
  assert.equal((await post({}, { origin: 'null' })).ok, false);
  assert.equal(sent.length, 0);
});

test('a bad email address is refused', async () => {
  assert.equal((await post({ email: 'nope' })).ok, false);
  assert.equal(sent.length, 0);
});

test('a Resend failure is reported to the visitor', async () => {
  resendOk = false;
  assert.equal((await post()).ok, false);
});

test('GET is not allowed on the form address', async () => {
  const res = await worker.fetch(new Request(`${SITE}/api/contact`), secrets());
  assert.equal(res.status, 405);
});
