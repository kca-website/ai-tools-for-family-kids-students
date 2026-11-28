import fs from 'node:fs';
import {englishHome} from './english-home-template.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const output=englishHome(read('index.html'),read('app.js'));
const target=new URL('../en/index.html',import.meta.url);
if(process.argv.includes('--check')){if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==output)throw Error('English home is stale: run node scripts/sync-english-home.mjs');}else fs.writeFileSync(target,output);
