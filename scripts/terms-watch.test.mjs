import test from 'node:test';
import assert from 'node:assert/strict';
import {fingerprint,compare,sources} from './terms-watch.mjs';
test('ignores markup, scripts and whitespace while preserving textual changes',()=>{
  assert.equal(fingerprint('<p>Age 18</p><script>noise=1</script>'),fingerprint('<div> Age 18 </div>'));
  assert.notEqual(fingerprint('<p>Age 18</p>'),fingerprint('<p>Age 13</p>'));
});
test('baseline, unreliable observations, changed and unchanged signals',()=>{
  const base={status:'observed',url:'https://example.com',finalURL:'https://example.com',algorithm:'v1',hash:'a'};
  assert.equal(compare(base), 'baseline');
  assert.equal(compare(base,base),'unchanged-fingerprint');
  assert.equal(compare({...base,hash:'b'},base),'review-required');
  assert.equal(compare({...base,finalURL:'https://other.example'},base),'baseline');
  assert.equal(compare({status:'unverified'},base),'unverified');
});
test('curated source identifiers and HTTPS URLs are unique',()=>{
  assert.equal(new Set(sources.map(s=>s.id)).size,sources.length);
  assert.equal(new Set(sources.map(s=>s.url)).size,sources.length);
  assert.ok(sources.every(s=>new URL(s.url).protocol==='https:'));
});
