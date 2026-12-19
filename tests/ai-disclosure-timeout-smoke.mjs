import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../ai-disclosure.js',import.meta.url),'utf8');
async function run(fetcher){
 const el={textContent:'',getAttribute:()=>null,closest:()=>null};
 const c=vm.createContext({document:{querySelectorAll:()=>[el],documentElement:{lang:'el'},addEventListener(){}},MutationObserver:class{observe(){}},AbortController,fetch:fetcher,setTimeout:(fn)=>setTimeout(fn,15),clearTimeout});
 vm.runInContext(source,c);
 await new Promise(resolve=>setTimeout(resolve,35));return el.textContent;
}
assert.match(await run(async()=>({ok:true,json:async()=>({providers:[{name:'groq',model:'test-model'}]})})),/Groq · test-model/);
assert.match(await run(async()=>({ok:false})),/δεν είναι διαθέσιμη/);
assert.match(await run((_url,{signal})=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(new Error('timeout'))))),/δεν είναι διαθέσιμη/);
console.log('AI disclosure success, error and timeout passed');
