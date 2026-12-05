const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
test('plain reading format preserves verified source and audio path',()=>{
const study=read('study.html'),api=read('api/tutor-assistant.js'),summary=read('api/source-summary.js');
assert.match(study,/id="studyPlainLanguage"/);assert.match(study,/readingStyle:activity==='explain'\?readingStyle\(\):'standard'/);
assert.match(summary,/SPECIAL_SECTIONS\.has\(sid\) \|\| \(explanation && req\.body\?\.readingStyle === 'plain'\)/);
assert.match(summary,/activity === 'audio' && !simple/);assert.match(api,/Preserve all required task formats, evidence excerpts, quiz counts, source boundaries/);
assert.match(api,/system: messages\[0\]\.content/);
assert.doesNotMatch(study,/function recommendationSet|chatgpt\.com\/studymode/);
for(const p of ['accessibility.html','en/accessibility.html']){assert.match(read(p),/colspan="5"/);assert.match(read(p),/scope="row"/);assert.match(read(p),/media-table-scroll/);}
assert.match(read('accessibility-data.js'),/captions: "documented_partial", transcripts: "not_reviewed"/);
});
