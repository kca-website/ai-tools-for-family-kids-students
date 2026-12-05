import { pickFinder } from './lib/home-finder.mjs';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const URL='http://127.0.0.1:4173/';
const browser=await chromium.launch({headless:true});

const tutorApi=readFileSync('api/tutor-assistant.js','utf8');
const teacherApi=readFileSync('api/teacher-assistant.js','utf8');
const teacherSource=readFileSync('teacher-assistant.html','utf8');
const schoolAiSource=readFileSync('school-ai-use.html','utf8');
const licenseSource=readFileSync('LICENSE','utf8');
const aboutSource=readFileSync('about.html','utf8');
const methodologySource=readFileSync('methodology.html','utf8');
const classroomSource=readFileSync('classroom.html','utf8');
assert.match(tutorApi,/provider_limit/,'Tutor API must expose an explicit provider-limit state');
assert.match(teacherApi,/provider_limit/,'Teacher API must expose an explicit provider-limit state');
assert.match(teacherSource,/params\.set\('classroom','1'\)/,'Teacher deep links must enable classroom mode');
assert.match(teacherSource,/φωνητικά δείγματα/,'Teacher privacy details must explicitly cover voice samples');
assert.match(schoolAiSource,/55909\/Δ6\/2026/,'School AI page must cite the 2026 joint ministerial decision');
assert.match(schoolAiSource,/ΦΕΚ Β[΄']?\s*2639\/12\.05\.2026/,'School AI page must identify the Gazette issue');
assert.match(schoolAiSource,/Υ\.ΠΑΙ\.Θ\.Α\.[\s\S]{0,180}DPIA|DPIA[\s\S]{0,180}Υ\.ΠΑΙ\.Θ\.Α\./,'School AI page must attribute the DPIA obligation to the Ministry');
assert.match(licenseSource,/All rights reserved/i,'Repository must have an explicit protective LICENSE');
assert.match(aboutSource,/data-ai-provider-status/,'About must use the authoritative provider status');
assert.match(methodologySource,/data-ai-provider-status/,'Methodology must use the authoritative provider status');
assert.match(classroomSource,/href="\/school-ai-use\.html"/,'Classroom compatibility page must link to school AI use guidance');
assert.match(aboutSource,/Ιωάννα Κουμάρη/,'About page must identify Ioanna Koumari');
assert.match(aboutSource,/ελέγχονται ανά τακτά χρονικά διαστήματα από εκπαιδευτικούς/,'About page must disclose periodic educator review');
assert.match(teacherSource,/classActivityLiveAi/,'Classroom QR must expose an explicit live-AI opt-in');

try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.route('**/api/tutor-assistant',route=>route.fulfill({json:{configured:true,providers:[{name:'cloudflare',model:'@cf/openai/gpt-oss-120b'},{name:'groq',model:'openai/gpt-oss-120b'},{name:'gemini',model:'gemini-test'}]}}));
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));

  await page.goto(URL,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>document.documentElement.classList.contains('navigator-home-ready'),null,{timeout:15000});
  await page.waitForSelector('#homeV8AiTechDetails',{state:'visible',timeout:10000});
  assert.equal(await page.locator('#homeV8AiTechDetails[open]').count(),0,'Homepage AI technical details must start collapsed');
  assert.equal(await page.locator('#homeV8AiTechDetails p').isVisible(),false,'Provider/model details must not be visible before user disclosure');
  await page.locator('#homeV8AiTechDetails summary').click();
  assert.equal(await page.locator('#homeV8AiTechDetails p').isVisible(),true,'Provider/model details must become visible on demand');
  await page.waitForFunction(()=>document.querySelector('#homeV8AiTechDetails [data-ai-provider-status]')?.textContent.includes('Google Gemini'));
  assert.match(await page.locator('#homeV8AiTechDetails').innerText(),/Cloudflare Workers AI[\s\S]*Groq[\s\S]*Google Gemini/,'AI details must reveal the API-configured chain on demand');
  await page.locator('#homeV8AiTechDetails summary').click();
  await pickFinder(page,{need:'tools',zone:'primary',role:'guardian'});
  await page.locator('#homeV9FinderCta').click();
  await page.waitForSelector('#pathView:not([hidden])',{timeout:10000});
  await page.waitForSelector('#greekFilterWrap:not([hidden])',{timeout:10000});
  const before=await page.locator('#toolGrid .tool-card').count();
  assert.ok(before>0,'Primary tools should render before filtering');
  await page.check('#greekFilterToggle');
  await page.waitForTimeout(100);
  const after=await page.locator('#toolGrid .tool-card').count();
  assert.ok(after>0&&after<=before,'Greek filter should keep a non-empty verified subset');
  const greekBadges=await page.locator('#toolGrid .tool-card__greek-support').allTextContents();
  assert.ok(greekBadges.length===after,'Every filtered tool must expose its Greek-support badge');
  assert.ok(greekBadges.every(t=>/Ελληνικά:\s*Ναι/.test(t)),`Greek filter leaked non-verified cards: ${greekBadges.join(' | ')}`);

  await page.goto(URL+'methodology.html',{waitUntil:'domcontentloaded',timeout:30000});
  assert.match(await page.locator('h1').innerText(),/επιλέγουμε και ελέγχουμε τα εργαλεία/);
  await page.waitForFunction(()=>document.querySelector('[data-ai-provider-status]')?.textContent.includes('Google Gemini'));
  assert.match(await page.locator('body').innerText(),/Cloudflare Workers AI[\s\S]*Groq[\s\S]*Google Gemini/);

  await page.goto(URL+'about.html',{waitUntil:'domcontentloaded',timeout:30000});
  const faq=page.locator('details');
  assert.equal(await faq.count(),6,'About/FAQ must keep six compact disclosures');
  assert.match(await page.locator('.team').innerText(),/Ιωάννα Κουμάρη/,'About team section must include Ioanna Koumari');
  assert.equal(await page.locator('details[open]').count(),0,'FAQ disclosures must start collapsed');

  await page.goto(URL+'teacher-assistant.html',{waitUntil:'domcontentloaded',timeout:30000});
  assert.equal(await page.locator('#teacherAiProviderDetails[open]').count(),0,'Teacher provider details must start collapsed');
  assert.doesNotMatch(await page.locator('.provider.groq').innerText(),/Cloudflare Workers AI|GPT-OSS 120B|Groq\s*\+/,'Teacher primary generation card must keep provider jargon collapsed');
  assert.equal(await page.locator('#classActivityLiveAi').isChecked(),false,'Classroom QR must default to static/no-live-AI');
  const staticLink=await page.evaluate(()=>tutorDeepLink());
  assert.match(staticLink,/([?&])ai=0(&|$)/,'Default classroom deep link must disable live AI');
  for (const context of ['primary','middle','gel','epal']) {
    await page.selectOption('#context',context);
    const allowed=['gel','epal'].includes(context);
    const toggle=page.locator('#classActivityLiveAi');
    assert.equal(await toggle.isDisabled(),!allowed,context+' live-AI availability');
    assert.equal(await toggle.isChecked(),false,context+' live-AI starts unchecked');
    // Simulate even a programmatic checkbox change to verify URL policy.
    await toggle.evaluate(el=>{el.checked=true;});
    const link=await page.evaluate(()=>tutorDeepLink());
    assert.equal(new globalThis.URL(link).searchParams.get('ai'),allowed?'1':'0',context+' live-AI URL policy');
    await toggle.evaluate(el=>{el.checked=false;});
  }
  const schoolRules=page.locator('.privacy details');
  assert.equal(await schoolRules.count(),1,'Teacher school rules disclosure missing');
  assert.equal(await schoolRules.getAttribute('open'),null,'Teacher school rules must start collapsed');
  assert.match(await page.locator('.privacy').innerText(),/Μην εισάγεις ονοματεπώνυμα/);

  await page.goto(URL,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>window.AITutor?.render,{timeout:15000});
  await page.goto(URL+'school-ai-use.html',{waitUntil:'domcontentloaded',timeout:30000});
  assert.match(await page.locator('h1').innerText(),/Χρήση AI στο σχολείο/);
  assert.match(await page.locator('body').innerText(),/55909\/Δ6\/2026/);

  await page.goto(URL,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>window.AITutor?.render,{timeout:15000});
  await page.evaluate(()=>{
    history.replaceState({},'','/high/student/tutor?classroom=1&activity=1&ai=0&minutes=15&finalCheck=1');
    window.dispatchEvent(new PopStateEvent('popstate'));
    document.getElementById('tutorView')?.removeAttribute('hidden');
    window.AITutor.render({zoneId:'high',roleId:'student',lang:'el'});
  });
  await page.waitForSelector('#tutorMic',{state:'attached',timeout:10000});
  assert.equal(await page.locator('#tutorForm').isHidden(),true,'Static classroom activity must hide the live AI composer');
  assert.equal(await page.locator('.tutor-auth-card').isHidden(),true,'Static classroom activity must hide provider choices');
  assert.match(await page.locator('.tutor-class-activity--static').innerText(),/χωρίς live AI/i,'Static classroom activity must explain that live AI is off');
  assert.equal(await page.locator('#tutorMic').isHidden(),true,'Classroom tutor must hide microphone input');
  assert.match(await page.locator('.tutor-voice-hint').innerText(),/Λειτουργία τάξης/);
  assert.equal(await page.locator('.tutor-privacy-details[open]').count(),0,'Tutor privacy details must start collapsed');

  // A modified QR URL cannot enable the primary/middle guardian tutor.
  for (const zone of ['primary','middle']) {
    await page.goto(URL,{waitUntil:'domcontentloaded',timeout:60000});
    await page.waitForFunction(()=>window.AITutor?.render,{timeout:15000});
    await page.evaluate(zone=>{
      history.replaceState({},'','/'+zone+'/guardian/tutor?classroom=1&activity=1&ai=1');
      window.dispatchEvent(new PopStateEvent('popstate'));
      document.getElementById('tutorView')?.removeAttribute('hidden');
      window.AITutor.render({zoneId:zone,roleId:'guardian',lang:'el'});
    },zone);
    await page.waitForSelector('.tutor-class-activity--static',{state:'attached'});
    assert.equal(await page.locator('#tutorForm').isHidden(),true,zone+' modified QR must hide composer');
    assert.equal(await page.locator('#tutorAccessGate.tutor-access--good').count(),0,zone+' modified QR must block live access');
  }

  assert.deepEqual(errors,[],`Stabilization release browser errors:\n${errors.join('\n')}`);
  console.log('Stabilization release smoke passed.');
}finally{
  await browser.close();
}
