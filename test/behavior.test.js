const test = require('node:test');
const assert = require('node:assert/strict');
const makeClient = require('..');

test('status combines indoor and outdoor readings and can skip the second request', async () => {
  const client = makeClient({ serialNumber: '123', accessKey: 'key', password: 'pass' });
  const calls = [];
  client.get = async uri => {
    calls.push(uri);
    return uri.endsWith('uiStatus') ? { value: { IHT: '20.5', BAI: 'CH' } } : { value: 4 };
  };
  const status = await client.status();
  assert.equal(status['in house temp'], 20.5);
  assert.equal(status['outdoor temp'], 4);
  assert.equal(status['boiler indicator'], 'central heating');
  assert.equal((await client.status(true))['outdoor temp'], undefined);
  assert.deepEqual(calls, ['/ecus/rrc/uiStatus', '/system/sensors/temperatures/outdoor_t1', '/ecus/rrc/uiStatus']);
});
