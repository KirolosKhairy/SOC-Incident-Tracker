import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const port = Number(process.env.SMOKE_TEST_PORT ?? 3137);
const baseUrl = 'http://127.0.0.1:' + port;
const server = spawn(process.execPath, ['dist/main.js'], {
  cwd: new URL('..', import.meta.url),
  env: { ...process.env, PORT: String(port) },
  stdio: 'ignore',
});

try {
  let ready = false;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(baseUrl + '/items');
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      // The NestJS process may need a moment to start.
    }
    await sleep(250);
  }

  assert.equal(ready, true, 'NestJS did not start in time');

  const initialResponse = await fetch(baseUrl + '/items');
  assert.equal(initialResponse.status, 200);
  assert.deepEqual(await initialResponse.json(), []);

  const createdResponse = await fetch(baseUrl + '/items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'CI smoke test incident',
      description: 'Created by the automated API smoke test.',
      severity: 'high',
    }),
  });
  assert.equal(createdResponse.status, 201);
  const created = await createdResponse.json();
  assert.equal(created.title, 'CI smoke test incident');
  assert.equal(created.severity, 'high');
  assert.ok(created.id);
  assert.ok(created.createdAt);

  const invalidTitles = ['', '   '];
  for (const title of invalidTitles) {
    const invalidResponse = await fetch(baseUrl + '/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    assert.equal(invalidResponse.status, 400);
  }

  const finalResponse = await fetch(baseUrl + '/items');
  const finalItems = await finalResponse.json();
  assert.equal(finalItems.length, 1, 'Invalid POST must not change the list');
  assert.equal(finalItems[0].id, created.id);

  console.log('API smoke test passed: GET, POST, empty-title validation, and in-memory persistence.');
} finally {
  server.kill('SIGTERM');
}
