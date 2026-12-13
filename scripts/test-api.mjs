// No network or credentials. Exercise the actual handlers with isolated bindings.
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
const load = async (name) =>
  (
    await import(
      'data:text/javascript;base64,' +
        Buffer.from(
          stripTypeScriptTypes(
            readFileSync(new URL(`../src/pages/api/${name}.ts`, import.meta.url), 'utf8'),
          ),
        ).toString('base64')
    )
  ).POST;
const chat = await load('chat'),
  event = await load('event');
const send = (fn, body, env = {}) =>
  fn({
    request: new Request('https://example.invalid/', {
      method: 'POST',
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    locals: { runtime: { env } },
  });
for (const bad of ['{', null, {}, { messages: [null] }, { messages: [{ role: 'user', content: ' ' }] }])
  assert.equal((await send(chat, bad)).status, 400);
for (const bad of ['{', null, {}, { event_type: 3 }]) assert.equal((await send(event, bad)).status, 400);
const question = { messages: [{ role: 'user', content: 'test question' }] };
assert.equal((await send(chat, question)).status, 503);
let writes = 0,
  models = [];
const DB = {
  prepare: () => ({
    bind: () => ({
      run: async () => {
        writes++;
      },
    }),
  }),
};
const env = {
  CHAT_MODELS: 'first,second,third',
  AI: {
    run: async (model) => {
      models.push(model);
      if (model === 'first') throw Error('Expected fixture outage');
      return model === 'second' ? {} : { response: 'fixture' };
    },
  },
  DB,
};
let result = await send(chat, question, env);
assert.equal(result.status, 200);
assert.equal((await result.json()).response, 'fixture');
assert.equal(result.headers.get('X-Chat-Model'), 'third');
assert.deepEqual(models, ['first', 'second', 'third']);
assert.equal(writes, 1);
assert.equal((await send(event, { event_type: 'resume_download' }, env)).status, 200);
assert.equal(writes, 2);
assert.equal((await send(chat, question, { ...env, AI: { run: async () => ({}) } })).status, 502);
assert.equal(writes, 2);
assert.equal(
  (
    await send(
      event,
      { event_type: 'test' },
      {
        DB: {
          prepare() {
            throw Error('offline');
          },
        },
      },
    )
  ).status,
  503,
);
console.log(
  'Passed: malformed requests, missing binding, ordered model fallback, analytics writes, outage handling.',
);
