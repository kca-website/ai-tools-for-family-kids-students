const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
// Execute actual markup builders without starting unrelated DOM/event code.
function load(file, end, expose) {
  const src = read(file);
  assert.ok(src.includes(end), file+' initialization marker missing');
  const document = { documentElement: {lang:'el',classList:{add(){}}}, querySelector(){return null;}, getElementById(){return null;} };
  const ctx=vm.createContext({document,window:{},location:{pathname:'/',hash:'',search:''},sessionStorage:{getItem(){return null;}}});
  vm.runInContext(src.slice(0,src.lastIndexOf(end))+expose+'\n})();',ctx,{filename:file});
  return ctx;
}
const chrome=load('site-chrome.js','  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init','window.test={menuPanelMarkup,ICONS,PRIMARY};');
const menu=chrome.window.test;
assert.match(menu.menuPanelMarkup(), /href="\/tsanta\.html"[^>]*data-ia-key="lessonKit"/);
assert.match(menu.menuPanelMarkup(), /Τσάντα Μαθήματος/);
assert.equal(menu.PRIMARY.length,5,'Keep the compact top navigation');
chrome.document.documentElement.lang='en';
assert.match(menu.menuPanelMarkup(), /href="\/en\/lesson-kit\.html"/);
assert.match(menu.menuPanelMarkup(), /Lesson Kit/);
const home=load('navigator-home.js','  if(document.readyState === "loading"){','window.test={lessonKitMarkup,stepMarkup,currentCopy,finderState};');
const h=home.window.test;
home.window.AITOOLSKIDS_IA={icons:menu.ICONS};
assert.match(h.lessonKitMarkup(),/href="\/tsanta\.html"/);
assert.match(h.lessonKitMarkup(),/Τσάντα Μαθήματος/);
h.finderState.need='teacher';
assert.match(h.stepMarkup(h.currentCopy()),/href="\/tsanta\.html"/);
home.document.documentElement.lang='en';
assert.match(h.lessonKitMarkup(),/Lesson Kit/);
assert.match(h.lessonKitMarkup(),/href="\/en\/lesson-kit\.html"/);
assert.match(h.stepMarkup(h.currentCopy()),/Lesson Kit/);
assert.match(read('navigator-home.js'),/shell\.prepend\(kit\)/);
const search=load('home-search.js','  const observer=new MutationObserver','window.test={staticItems,score};');
const item=search.window.test.staticItems().find(x=>x.href==='/tsanta.html');
assert.ok(item);
assert.ok(item.searchable.includes('τσαντα'));
assert.match(read('teacher-assistant.html'),/<div class="hero-actions"><a href="\/tsanta.html">/);
console.log('PASS: shared Greek/English menu, first homepage shortcut, teacher finder, search index and educator shortcut');

