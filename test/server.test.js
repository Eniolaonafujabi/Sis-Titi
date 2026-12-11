const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createAppServer } = require('../index');

test('Purple Tribute server serves static assets and persists interactive API actions', async (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tribute-test-'));
  const dataFile = path.join(tmpDir, 'keepsake.json');
  fs.copyFileSync(path.join(__dirname, '..', 'data', 'keepsake.json'), dataFile);

  const server = createAppServer({ dataFile });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(() => {
    server.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  // 1. Serves HTML page
  const htmlRes = await fetch(`${baseUrl}/`);
  assert.equal(htmlRes.status, 200);
  const html = await htmlRes.text();
  assert.match(html, /Sis\. Titilayo Adeetoke Nzenwa \(née Onafujabi\)/);

  // 2. Loads initial state
  const stateRes = await fetch(`${baseUrl}/api/state`);
  assert.equal(stateRes.status, 200);
  const initialState = await stateRes.json();
  assert.equal(initialState.profile.honoreeName, 'Sis. Titilayo Adeetoke Nzenwa (née Onafujabi)');
  assert.ok(initialState.candles.length >= 1);

  // 3. Lights a new candle
  const candleRes = await fetch(`${baseUrl}/api/candles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Auntie Grace',
      message: 'Rest in perfect peace, dearest sister.',
      color: 'purple'
    })
  });
  assert.equal(candleRes.status, 201);
  const candleData = await candleRes.json();
  assert.equal(candleData.candle.name, 'Auntie Grace');
  assert.equal(candleData.candle.color, 'purple');

  // 4. Posts a guestbook tribute
  const tributeRes = await fetch(`${baseUrl}/api/tributes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      author: 'Pastor Daniel',
      relationship: 'Church Family',
      message: 'A life well lived in service and love.'
    })
  });
  assert.equal(tributeRes.status, 201);
  const tributeData = await tributeRes.json();
  assert.equal(tributeData.tribute.author, 'Pastor Daniel');

  // 5. Increments Amen blessing counter and memory heart
  const blessRes = await fetch(`${baseUrl}/api/bless`, { method: 'POST', body: '{}' });
  assert.equal(blessRes.status, 200);
  const blessData = await blessRes.json();
  assert.equal(blessData.blessingsCount, initialState.blessingsCount + 1);

  const heartRes = await fetch(`${baseUrl}/api/memories/heart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: 'joy' })
  });
  assert.equal(heartRes.status, 200);
  const heartData = await heartRes.json();
  assert.equal(heartData.memoryHearts.joy, initialState.memoryHearts.joy + 1);

  // 6. Updates profile details
  const profileRes = await fetch(`${baseUrl}/api/profile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ datesLabel: 'Burial Celebration • December 2026' })
  });
  assert.equal(profileRes.status, 200);
  const profileData = await profileRes.json();
  assert.equal(profileData.profile.datesLabel, 'Burial Celebration • December 2026');

  // 7. Deletes a tribute and a candle
  const delTributeRes = await fetch(`${baseUrl}/api/tributes/${tributeData.tribute.id}`, {
    method: 'DELETE'
  });
  assert.equal(delTributeRes.status, 200);

  const delCandleRes = await fetch(`${baseUrl}/api/candles/${candleData.candle.id}`, {
    method: 'DELETE'
  });
  assert.equal(delCandleRes.status, 200);
});
