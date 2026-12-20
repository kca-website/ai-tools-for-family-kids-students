const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const Kit = require('../lesson-kit');
const data = require('../lesson-kit-data');

function loadTools() {
  const ctx = { console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data.js'), 'utf8') + ';this.TOOLS=TOOLS;', ctx);
  return ctx.TOOLS;
}
const TOOLS = loadTools();

test('every purchase-free tool exists in the catalogue and has a unique code', () => {
  const codes = Object.values(data.CODES);
  assert.equal(new Set(codes).size, codes.length, 'codes must be unique');
  for (const [id, code] of Object.entries(data.CODES)) {
    assert.ok(TOOLS[id], `${id} missing from data.js`);
    assert.match(code, /^[a-z]{2}$/);
    assert.equal(data.PURCHASE_FREE[id], true, `${id} has a code but is not purchase-free`);
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'tools', id + '.html')), `${id} has no guide page`);
  }
});

test('adult-only, high-risk, school-only, paid and unreviewed tools never enter a kit', () => {
  for (let band = 0; band < Kit.BANDS.length; band++) {
    for (const id of Object.keys(TOOLS)) {
      const e = Kit.eligibility(id, band, TOOLS, data);
      if (!e.ok) continue;
      const t = TOOLS[id];
      assert.equal(data.PURCHASE_FREE[id], true, id);
      assert.notEqual(t.minorRecommendation, 'adult_preparation_only', id);
      assert.ok(!['high', 'unacceptable'].includes(t.independentSafety?.rating), id);
      assert.notEqual(t.schoolOnly, true, id);
      assert.ok(Kit.minimumAge(t) <= Kit.BANDS[band].lo, `${id} too old for band ${band}`);
    }
  }
  for (const id of ['chatgpt', 'gemini', 'claude', 'duolingo', 'quizlet', 'photomath']) {
    if (TOOLS[id]) assert.equal(Kit.eligibility(id, 4, TOOLS, data).ok, false, id);
  }
});

test('under-12 kits always require an adult', () => {
  assert.equal(Kit.eligibility('phet', 1, TOOLS, data).adult, true);
  assert.equal(Kit.eligibility('phet', 4, TOOLS, data).ok, true);
  const decoded = Kit.decode('kit-10-ph0', TOOLS, data);
  assert.equal(decoded.ask, true, 'a code cannot switch off adult presence for 6-9');
});

test('encode/decode round trip, including a Greek title', () => {
  const kit = { band: 1, ask: true, ai: 1, time: 2, title: 'Κλάσματα με σχήματα', tools: [{ id: 'geogebra', verb: 1 }, { id: 'phet', verb: 0 }] };
  const code = Kit.encode(kit, data);
  assert.match(code, /^kit-[0-9a-z-]+$/, 'only characters allowed in a plain #name');
  assert.deepEqual(Kit.decode(code, TOOLS, data), kit);
});

test('a tampered code cannot add ineligible tools, duplicates or personal titles', () => {
  // Scratch (8+) is not allowed for 4-6; duplicates are dropped; at most 6 tools.
  const d = Kit.decode('kit-00-sc0ph0ph1gg0ds0cm0ad0tp0', TOOLS, data);
  assert.ok(!d.tools.some(t => t.id === 'scratch'));
  assert.equal(d.tools.filter(t => t.id === 'phet').length, 0);
  assert.equal(Kit.decode('kit-10-ph0ph1', TOOLS, data).tools.length, 1);
  assert.ok(d.tools.length <= Kit.MAX_TOOLS);
  const phone = Buffer.from('Μαρία 6912345678', 'utf8').toString('hex');
  assert.equal(Kit.decode('kit-30-ph0-' + phone, TOOLS, data).title, '');
  assert.equal(Kit.decode('kit-9z-ph0', TOOLS, data), null);
  assert.equal(Kit.decode('<script>', TOOLS, data), null);
});

test('personal data heuristics', () => {
  assert.ok(Kit.personalDataWarning('γράψε στο maria@example.com'));
  assert.ok(Kit.personalDataWarning('69 1234 5678'));
  assert.ok(Kit.personalDataWarning('ΑΜΚΑ 01019912345'));
  assert.equal(Kit.personalDataWarning('Πειράματα με το φως'), '');
});
