import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ESpeakNG from "espeak-ng";
const html=readFileSync(new URL("../teacher-assistant.html",import.meta.url),"utf8");
const video=readFileSync(new URL("../teacher-video-prototype.js",import.meta.url),"utf8");
assert.match(html,/<option value="local" selected>/);
assert.match(video,/new Worker\("\/video-local-tts-worker.js"/);
assert.match(video,/if\(voiceMode\(\)==="local"\)/);
assert.match(video,/else if\(voiceMode\(\)==="ai"\)/);
for (const [voice,text] of [["el","Η μάχη των Θερμοπυλών έγινε στην αρχαία Ελλάδα."],["en-us","The battle of Thermopylae took place in ancient Greece."]]) {
 const e=await ESpeakNG({arguments:["-v",voice,"-s","145","-w","out.wav","--",text],print(){},printErr(){}});
 const b=e.FS.readFile("out.wav");
 assert.equal(Buffer.from(b.slice(0,4)).toString(),"RIFF");
 assert.ok(b.length>40000);
 assert.ok(b.slice(44).some(x=>x!==0));
 console.log(voice,b.length,"WAV bytes");
}
console.log("Local narration smoke passed");
