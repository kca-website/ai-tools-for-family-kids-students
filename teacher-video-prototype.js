/* aitools4kids teacher video prototype */
(function(){
  "use strict";

  const q=(id)=>document.getElementById(id);
  let project=null;
  let narrationAudio=null;
  let narrationObjectUrl=null;
  let playFrame=0;
  let playStarted=0;
  let browserSpeechActive=false;
  let puterPromise=null;
  let audioObjectUrl=null;
  let exportedBlob=null;
  let mp4ObjectUrl=null;
  let exportedMp4Blob=null;
  let subtitleObjectUrl=null;
  let previewTotalMs=0;
  let previewRunning=false;
  let ownMaterialText="";
  let projectDirty=false;
  let narrationBusy=false;
  let narrationRevision=0;
  function voiceMode(){return q("videoNarration")?.value||"local";}
  function voiceLanguage(){return project?.language||(q("videoLanguage")?.value==="en"?"en":"el");}
  function hasExportVoice(){return ["local","ai"].includes(voiceMode());}
  function say(el,en){return document.documentElement.lang==="en"?en:el;}

  function selectedText(id){
    const el=q(id);
    return el?.options?.[el.selectedIndex]?.textContent?.trim()||"";
  }

  function topicText(){
    const unit=q("unit");
    if(!unit) return "";
    if(unit.value==="custom") return q("customUnit")?.value.trim()||"";
    return selectedText("unit");
  }

  function styleLabel(){
    return selectedText("videoStyle")||"Καθαρό εκπαιδευτικό";
  }

  function sceneCount(){
    const sec=Number(q("videoDuration")?.value||60);
    if(sec<=30)return 4;
    if(sec<=60)return 6;
    if(sec<=90)return 8;
    if(sec<=120)return 11;
    if(sec<=180)return 15;
    return 22;
  }

  function wordTarget(){
    const sec=Number(q("videoDuration")?.value||60);
    if(sec<=30)return "55–70";
    if(sec<=60)return "115–135";
    if(sec<=90)return "170–200";
    if(sec<=120)return "230–270";
    if(sec<=180)return "340–400";
    return "560–650";
  }

  function outputTokenBudget(){
    const sec=Number(q("videoDuration")?.value||60);
    if(sec<=90)return 2600;
    if(sec<=120)return 3200;
    if(sec<=180)return 3800;
    return 4800;
  }

  function updateLongVideoNotice(){
    const notice=q("videoLongNotice");
    if(!notice)return;
    notice.hidden=Number(q("videoDuration")?.value||60)<120;
  }

  function sourceMode(){return q("videoSourceMode")?.value||"curriculum";}
  function showVideoReferences(info){
    const host=q("videoWebReferences");
    if(!host)return;
    host.replaceChildren();host.hidden=true;
    if(!info?.kind)return;
    const label=document.createElement("strong");
    if(info.kind==="web_research"){
      label.textContent="Διαδικτυακές πηγές — όχι επίσημη σχολική ύλη";
      host.appendChild(label);
      const list=document.createElement("ul");
      for(const entry of info.sources||[]){
        try{
          const url=new URL(entry.url);if(url.protocol!=="https:")continue;
          const item=document.createElement("li"),link=document.createElement("a");
          link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";link.textContent=entry.title||url.hostname;
          item.appendChild(link);list.appendChild(item);
        }catch(_){}
      }
      host.appendChild(list);host.hidden=false;
    }else if(info.kind==="official_schoolbook"&&info.url){
      label.textContent="Επίσημο σχολικό βιβλίο — η σύνδεση δεν πιστοποιεί από μόνη της την ετήσια εξεταστέα ύλη";
      const link=document.createElement("a");link.href=info.url;link.textContent=info.title||"Άνοιγμα πηγής";
      link.target="_blank";link.rel="noopener noreferrer";host.append(label,document.createElement("p"),link);host.hidden=false;
    }else if(info.kind==="teacher_upload"){
      label.textContent="Πηγή: υλικό εκπαιδευτικού — όχι αυτόματα επαληθευμένο σχολικό βιβλίο";
      host.appendChild(label);host.hidden=false;
    }
  }

  function ownMaterial(){
    return (q("videoOwnMaterial")?.value||ownMaterialText||"").trim();
  }

  function normaliseSearchText(value){
    return String(value||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9α-ω]+/gi," ").replace(/\s+/g," ").trim();
  }

  function selectRelevantMaterial(text,query,maxChars=9000){
    const full=String(text||"").trim();
    if(!full||full.length<=maxChars)return full;
    const chunks=[];
    const pageParts=full.split(/(?=\[Page\s+\d+\])/i).filter(Boolean);
    const base=pageParts.length>1?pageParts:[full];
    for(const part of base){
      if(part.length<=2600){chunks.push(part);continue;}
      for(let i=0;i<part.length;i+=2200)chunks.push(part.slice(i,i+2600));
    }
    const stop=new Set(["και","την","των","του","της","στο","στη","στην","για","απο","από","με","σε","να","το","τα","οι","ένα","μια","the","and","for","with","from","this","that"]);
    const keys=[...new Set(normaliseSearchText(query).split(" ").filter(w=>w.length>=4&&!stop.has(w)))].slice(0,24);
    const scored=chunks.map((chunk,index)=>{
      const n=normaliseSearchText(chunk);
      let score=0;
      for(const k of keys) if(n.includes(k)) score+=k.length>=7?4:2;
      return {chunk,index,score};
    }).sort((a,b)=>b.score-a.score||a.index-b.index);

    const picked=[];let used=0;
    for(const row of scored){
      if(used>=maxChars)break;
      const room=maxChars-used;
      if(room<500)break;
      const piece=row.chunk.slice(0,room);
      picked.push({piece,index:row.index});
      used+=piece.length;
    }
    if(!picked.length)return full.slice(0,maxChars);
    return picked.sort((a,b)=>a.index-b.index).map(x=>x.piece).join("\n\n").slice(0,maxChars);
  }

  function isContextLimitError(message){
    const s=String(message||"").toLowerCase();
    return s.includes("request too large")||s.includes("context")&&s.includes("limit")||s.includes("requested")&&s.includes("tokens");
  }

  function buildPrompt(sourceCharBudget=9000,includeSource=true,verifiedMode=""){
    const curriculum=(q("curriculumNote")?.innerText||"").replace(/\s+/g," ").trim();
    const context=selectedText("context");
    const grade=selectedText("grade");
    const subject=selectedText("subject");
    const topic=topicText()||"Δεν δόθηκε ακριβής ενότητα";
    const purpose=selectedText("videoPurpose");
    const style=styleLabel();
    const count=sceneCount();
    const duration=q("videoDuration")?.value||"60";
    const objective=q("objective")?.value.trim()||"Να κατανοηθεί η βασική έννοια και να συνδεθεί με ένα απλό παράδειγμα.";
    const notes=q("notes")?.value.trim()||"Καμία.";
    const mode=sourceMode();
    const own=ownMaterial();
    const ownInstruction=(q("videoOwnInstruction")?.value||"").trim();
    const sourceQuery=[topic,objective,notes,ownInstruction,purpose].join(" ");
    const selectedOwn=mode==="own"?selectRelevantMaterial(own,sourceQuery,sourceCharBudget):"";
    const ownPolicy=q("videoOwnPolicy")?.value||"exact";

    if(mode==="own"&&!own) throw new Error("Πρόσθεσε κείμενο ή φόρτωσε PDF/TXT πριν δημιουργήσεις βίντεο.");

    const sourceBlock=mode==="own"
      ?`ΠΗΓΗ ΠΕΡΙΕΧΟΜΕΝΟΥ: Υλικό που έδωσε ο εκπαιδευτικός.
Οδηγία εκπαιδευτικού: ${ownInstruction||"Μετέτρεψε το υλικό σε σαφές εκπαιδευτικό βίντεο."}
Πολιτική χρήσης: ${ownPolicy==="exact"
  ?"Κράτησε πιστά το νόημα και τα πραγματολογικά στοιχεία του υλικού. Μην προσθέσεις νέες πληροφορίες. Μπορείς μόνο να το χωρίσεις σε σκηνές και να προσθέσεις μικρές συνδετικές φράσεις."
  :"Μπορείς να βελτιώσεις τη σειρά, τη σαφήνεια και την προφορικότητα, αλλά ΜΗΝ προσθέσεις γεγονότα ή πληροφορίες που δεν υπάρχουν στο υλικό."}
ΥΛΙΚΟ ΕΚΠΑΙΔΕΥΤΙΚΟΥ:
--- ΑΡΧΗ ΥΛΙΚΟΥ ---
${includeSource?selectedOwn:"Το επιλεγμένο απόσπασμα δίνεται στο συνοδευτικό USER-SUPPLIED DOCUMENT. Χρησιμοποίησε μόνο αυτό."}
--- ΤΕΛΟΣ ΥΛΙΚΟΥ ---
${own.length>selectedOwn.length?"Σημείωση συστήματος: Το αρχείο ήταν μεγαλύτερο από το ασφαλές όριο του μοντέλου. Χρησιμοποιήθηκαν μόνο τα πιο σχετικά αποσπάσματα με βάση το θέμα, τον στόχο και τις οδηγίες του εκπαιδευτικού. Μην ισχυριστείς ότι καλύπτεις τμήματα που δεν εμφανίζονται παραπάνω.":""}`
      :`ΠΗΓΗ ΠΕΡΙΕΧΟΜΕΝΟΥ: ${verifiedMode==="internet_search"?"Τεκμηριωμένες διαδικτυακές πηγές μετά από συναίνεση του εκπαιδευτικού (όχι επίσημη σχολική ύλη).":"Χαρτογραφημένη σχολική ύλη του aitools4kids."}
Συγκεκριμένη σχολική ενότητα: ${topic}
Τεκμηρίωση/καθεστώς ύλης από το site: ${curriculum||"Χρησιμοποίησε μόνο την ακριβή ενότητα που δόθηκε και μην επινοήσεις επίσημη ύλη."}`;

    return `Δημιούργησε storyboard για σύντομο εκπαιδευτικό animated explainer ${q("videoLanguage")?.value==="en"?"στα αγγλικά (όλα τα πεδία περιεχομένου στα αγγλικά)":"στα ελληνικά"}.

Σχολικό πλαίσιο: ${context}
Τάξη: ${grade}
Μάθημα: ${subject}
${sourceBlock}
Σκοπός βίντεο: ${purpose}
Στόχος: ${objective}
Οπτικό ύφος: ${style}
Πρόσθετες οδηγίες: ${notes}
Στόχος διάρκειας: περίπου ${duration} δευτερόλεπτα.
Συνολική αφήγηση: περίπου ${wordTarget()} λέξεις.
Ακριβώς ${count} σκηνές.

Επέστρεψε ΜΟΝΟ έγκυρο JSON χωρίς markdown ή επεξηγήσεις, στη μορφή:
{
  "title":"σύντομος τίτλος",
  "subtitle":"μία σύντομη γραμμή",
  "learningGoal":"ένας σαφής μαθησιακός στόχος",
  "scenes":[
    {
      "title":"τίτλος σκηνής έως 7 λέξεις",
      "onscreen":"κείμενο οθόνης έως 16 λέξεις",
      "narration":"φυσική αφήγηση στη γλώσσα που επιλέχθηκε",
      "symbol":"ένα σχετικό emoji",
      "visual":"σύντομη περιγραφή της κίνησης/οπτικής ιδέας χωρίς ανάγκη εξωτερικής εικόνας"
    }
  ]
}

Κανόνες:
- ${mode==="own"?"Βασίσου αποκλειστικά στο υλικό του εκπαιδευτικού.":"Μην επινοήσεις γεγονότα, τύπους, χρονολογίες ή επίσημη ύλη που δεν στηρίζονται στη δοθείσα ενότητα."}
- Η αφήγηση να είναι κατάλληλη για τη συγκεκριμένη τάξη και να ακούγεται φυσική.
- Κάθε σκηνή να έχει μία μόνο βασική ιδέα.
- Ξεκίνα με σαφή οπτικό hook και κλείσε με σύντομη ερώτηση ανάκλησης ή εφαρμογής.
- Μην αναφέρεις AI, prompts, πηγές ή τεχνικές οδηγίες μέσα στο βίντεο.
- Μην χρησιμοποιείς προσωπικά δεδομένα μαθητών.`;
  }

  function extractJson(raw){
    const text=String(raw||"").trim().replace(/^\`\`\`(?:json)?/i,"").replace(/\`\`\`$/,"").trim();
    const start=text.indexOf("{"),end=text.lastIndexOf("}");
    if(start<0||end<=start) throw new Error("Το AI δεν επέστρεψε έγκυρο storyboard.");
    const parsed=JSON.parse(text.slice(start,end+1));
    if(!Array.isArray(parsed.scenes)||parsed.scenes.length<3) throw new Error("Το storyboard δεν περιέχει αρκετές σκηνές.");
    parsed.scenes=parsed.scenes.slice(0,24).map((s,i)=>({
      title:String(s.title||`Σκηνή ${i+1}`).trim(),
      onscreen:String(s.onscreen||"").trim(),
      narration:String(s.narration||"").trim(),
      symbol:String(s.symbol||"✨").trim().slice(0,4),
      visual:String(s.visual||"Απλή κίνηση και καθαρή τυπογραφία.").trim()
    }));
    parsed.title=String(parsed.title||selectedText("subject")||"Εκπαιδευτικό βίντεο").trim();
    parsed.subtitle=String(parsed.subtitle||topicText()||"").trim();
    parsed.learningGoal=String(parsed.learningGoal||"").trim();
    return parsed;
  }

  function subtitlesEnabled(){
    return (q("videoSubtitles")?.value||"el")==="el";
  }

  function subtitleChunks(text,maxWords=9){
    const words=String(text||"").replace(/\s+/g," ").trim().split(" ").filter(Boolean);
    if(!words.length)return[];
    const chunks=[];
    let current=[];
    for(const word of words){
      current.push(word);
      const sentenceEnd=/[.!?;:]$/.test(word);
      if(current.length>=maxWords||sentenceEnd){
        chunks.push(current.join(" "));
        current=[];
      }
    }
    if(current.length)chunks.push(current.join(" "));
    if(chunks.length>1&&chunks[chunks.length-1].split(" ").length<3){
      chunks[chunks.length-2]+=" "+chunks.pop();
    }
    return chunks;
  }

  function subtitleForScene(scene,local=0){
    const chunks=subtitleChunks(scene?.narration||"");
    if(!chunks.length)return"";
    const index=Math.min(chunks.length-1,Math.floor(Math.max(0,Math.min(.999999,local))*chunks.length));
    return chunks[index];
  }

  function vttTimestamp(seconds){
    const total=Math.max(0,Number(seconds)||0);
    const h=Math.floor(total/3600);
    const m=Math.floor((total%3600)/60);
    const s=Math.floor(total%60);
    const ms=Math.floor((total-Math.floor(total))*1000);
    return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")+"."+String(ms).padStart(3,"0");
  }

  function buildVtt(){
    if(!project)return"";
    const total=previewDurationSeconds();
    const weights=sceneWeights();
    const cues=["WEBVTT",""];
    let cueNo=1;
    project.scenes.forEach((scene,i)=>{
      const chunks=subtitleChunks(scene.narration);
      if(!chunks.length)return;
      const sceneStart=weights[i].start*total;
      const sceneEnd=weights[i].end*total;
      const span=Math.max(.3,(sceneEnd-sceneStart)/chunks.length);
      chunks.forEach((chunk,j)=>{
        const start=sceneStart+j*span;
        const end=j===chunks.length-1?sceneEnd:sceneStart+(j+1)*span;
        cues.push(String(cueNo++));
        cues.push(vttTimestamp(start)+" --> "+vttTimestamp(Math.max(start+.25,end)));
        cues.push(chunk);
        cues.push("");
      });
    });
    return cues.join("\n");
  }

  function refreshVttDownload(){
    const a=q("videoVttDownload");
    if(!a)return;
    if(subtitleObjectUrl){URL.revokeObjectURL(subtitleObjectUrl);subtitleObjectUrl=null;}
    if(!project||!subtitlesEnabled()){a.hidden=true;a.removeAttribute("href");return;}
    const blob=new Blob([buildVtt()],{type:"text/vtt;charset=utf-8"});
    subtitleObjectUrl=URL.createObjectURL(blob);
    a.href=subtitleObjectUrl;
    a.download=(project.title||"ekpaideutiko-video").replace(/[^a-zA-Z0-9α-ωΑ-Ωάέήίόύώϊϋΐΰ -]/g,"").trim().replace(/\s+/g,"-")+"-subtitles.vtt";
    a.hidden=false;
  }

  function subtitleVisuals(){
    const size=q("videoSubtitleSize")?.value||"large";
    const contrast=q("videoSubtitleContrast")?.value||"high";
    const fontSize=size==="xlarge"?48:size==="normal"?30:38;
    const lineHeight=Math.round(fontSize*1.28);
    return {
      fontSize,
      lineHeight,
      maxLines:size==="xlarge"?2:2,
      background:contrast==="soft"?"rgba(11,18,32,.68)":"rgba(0,0,0,.9)"
    };
  }

  function palette(){
    const mode=q("videoStyle")?.value||"clean";
    if(mode==="younger") return {a:"#F59E0B",b:"#EC4899",c:"#FFF7ED",ink:"#31160b"};
    if(mode==="visual") return {a:"#2563EB",b:"#7C3AED",c:"#0F172A",ink:"#F8FAFC"};
    return {a:"#2E6F5E",b:"#2E6BA3",c:"#F8FAFC",ink:"#10212a"};
  }

  function rounded(ctx,x,y,w,h,r){
    const rr=Math.min(r,w/2,h/2);
    ctx.beginPath();
    ctx.moveTo(x+rr,y);
    ctx.arcTo(x+w,y,x+w,y+h,rr);
    ctx.arcTo(x+w,y+h,x,y+h,rr);
    ctx.arcTo(x,y+h,x,y,rr);
    ctx.arcTo(x,y,x+w,y,rr);
    ctx.closePath();
  }

  function wrapLines(ctx,text,maxWidth,maxLines=3){
    const words=String(text||"").split(/\s+/).filter(Boolean),lines=[];
    let line="";
    for(const word of words){
      const next=line?line+" "+word:word;
      if(ctx.measureText(next).width>maxWidth&&line){
        lines.push(line);line=word;
        if(lines.length===maxLines-1) break;
      }else line=next;
    }
    if(line&&lines.length<maxLines) lines.push(line);
    if(lines.length===maxLines&&words.join(" ").length>lines.join(" ").length){
      let last=lines[maxLines-1];
      while(last.length>2&&ctx.measureText(last+"…").width>maxWidth) last=last.slice(0,-1);
      lines[maxLines-1]=last+"…";
    }
    return lines;
  }

  function drawScene(scene,index,phase=1,local=0){
    const canvas=q("videoCanvas"); if(!canvas) return;
    const ctx=canvas.getContext("2d"),w=canvas.width,h=canvas.height,p=palette();
    ctx.clearRect(0,0,w,h);
    const grad=ctx.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,p.c);
    grad.addColorStop(1,index%2?p.a+"22":p.b+"22");
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);

    // motion shapes
    ctx.globalAlpha=.14;
    ctx.fillStyle=index%2?p.b:p.a;
    ctx.beginPath();ctx.arc(w-110-80*phase,90+20*phase,180,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=index%2?p.a:p.b;
    rounded(ctx,40-30*(1-phase),h-170,360,120,38);ctx.fill();
    ctx.globalAlpha=1;

    const enter=Math.min(1,Math.max(0,phase*1.35));
    const offset=(1-enter)*42;
    ctx.globalAlpha=enter;

    ctx.fillStyle=p.a;
    ctx.font="800 28px system-ui, sans-serif";
    ctx.fillText(`ΣΚΗΝΗ ${index+1} / ${project?.scenes?.length||1}`,74,82);

    ctx.font="900 64px system-ui, sans-serif";
    ctx.fillStyle=p.ink;
    const titleLines=wrapLines(ctx,scene.title,w-320,2);
    titleLines.forEach((line,i)=>ctx.fillText(line,74+offset,180+i*76));

    ctx.font="600 34px system-ui, sans-serif";
    const bodyLines=wrapLines(ctx,scene.onscreen,w-430,3);
    bodyLines.forEach((line,i)=>ctx.fillText(line,78+offset,360+i*48));

    ctx.font="100px system-ui, sans-serif";
    ctx.textAlign="center";
    ctx.fillText(scene.symbol||"✨",w-185,h/2+20);
    ctx.textAlign="left";

    ctx.globalAlpha=.78;
    ctx.font="600 22px system-ui, sans-serif";
    ctx.fillStyle=p.ink;
    ctx.fillText(project?.title||"aitools4kids.gr",74,h-68);
    ctx.textAlign="right";
    ctx.fillText("aitools4kids.gr",w-72,h-68);
    ctx.textAlign="left";
    ctx.globalAlpha=1;

    if(subtitlesEnabled()){
      const subtitle=subtitleForScene(scene,local);
      if(subtitle){
        const sv=subtitleVisuals();
        ctx.font="800 "+sv.fontSize+"px system-ui, sans-serif";
        const sidePadding=sv.fontSize>=48?150:115;
        const subtitleLines=wrapLines(ctx,subtitle,w-sidePadding*2,sv.maxLines);
        const boxH=subtitleLines.length*sv.lineHeight+34;
        const boxY=h-150-boxH;
        ctx.globalAlpha=1;
        ctx.fillStyle=sv.background;
        rounded(ctx,sidePadding-22,boxY,w-(sidePadding-22)*2,boxH,20);
        ctx.fill();
        ctx.fillStyle="#FFFFFF";
        ctx.textAlign="center";
        ctx.shadowColor="rgba(0,0,0,.85)";
        ctx.shadowBlur=5;
        subtitleLines.forEach((line,i)=>ctx.fillText(line,w/2,boxY+sv.lineHeight-3+i*sv.lineHeight));
        ctx.shadowBlur=0;
        ctx.textAlign="left";
      }
    }
  }

  function setExportStepsStatus(message){
    const el=q("videoExportStepsStatus");
    if(el)el.textContent=message;
  }

  function invalidateExports(){
    projectDirty=true;
    setExportStepsStatus("Το βίντεο άλλαξε. Δημιούργησε ξανά το MP4 πριν από τη λήψη.");
    ["videoDownload","videoMp4Download","videoSaveBtn"].forEach(id=>{if(q(id))q(id).hidden=true;});
    if(q("videoFilePreview")){q("videoFilePreview").hidden=true;q("videoFilePreview").removeAttribute("src");}
    refreshVttDownload();
  }

  function invalidateNarration(message=true){
    narrationRevision++;
    if(narrationAudio){try{narrationAudio.pause()}catch(_){}}
    narrationAudio=null;
    if(narrationObjectUrl){URL.revokeObjectURL(narrationObjectUrl);narrationObjectUrl=null;}
    if(hasExportVoice()&&project){
      q("videoRefreshNarrationBtn").hidden=false;
      if(message)q("videoStatus").textContent="Η αφήγηση άλλαξε. Πάτησε «Ανανέωσε αφήγηση» πριν την τελική εξαγωγή με φωνή.";
    }
  }

  function syncPreviewAfterEdit(){
    if(!project?.scenes?.length)return;
    const total=previewDurationSeconds();
    const seconds=(Number(q("videoTimeline")?.value)||0)/1000*total;
    drawAtSeconds(seconds,total);
    invalidateExports();
  }

  function renderStoryboard(){
    const list=q("videoSceneList"); if(!list||!project) return;
    list.innerHTML=project.scenes.map((s,i)=>`
      <article class="video-scene-card video-scene-card--edit" data-scene-index="${i}">
        <div class="video-scene-card__no">${i+1}</div>
        <div>
          <div class="video-scene-fields">
            <div><label>Σύμβολο</label><input data-field="symbol" maxlength="4" value="${escapeAttr(s.symbol)}"></div>
            <div><label>Τίτλος</label><input data-field="title" maxlength="80" value="${escapeAttr(s.title)}"></div>
            <div class="video-scene-field--full"><label>Κείμενο στην οθόνη</label><textarea data-field="onscreen" maxlength="240">${escapeHtml(s.onscreen)}</textarea></div>
            <div class="video-scene-field--full"><label>Αφήγηση / υπότιτλοι</label><textarea data-field="narration" maxlength="900">${escapeHtml(s.narration)}</textarea></div>
            <div class="video-scene-field--full"><label>Οπτική / κίνηση</label><textarea data-field="visual" maxlength="320">${escapeHtml(s.visual)}</textarea></div>
          </div>
          <div class="video-scene-actions">
            <button type="button" data-action="up" title="Μετακίνηση πάνω">↑ Πάνω</button>
            <button type="button" data-action="down" title="Μετακίνηση κάτω">↓ Κάτω</button>
            <button type="button" data-action="regenerate">↻ Ξαναφτιάξε σκηνή</button>
            <button type="button" data-action="delete">🗑 Διαγραφή</button>
          </div>
        </div>
      </article>`).join("");
  }

  function escapeAttr(value){
    return escapeHtml(value).replace(/\n/g,"&#10;");
  }

  function normaliseScene(s,i=0){
    return {
      title:String(s?.title||`Σκηνή ${i+1}`).trim(),
      onscreen:String(s?.onscreen||"").trim(),
      narration:String(s?.narration||"").trim(),
      symbol:String(s?.symbol||"✨").trim().slice(0,4),
      visual:String(s?.visual||"Απλή κίνηση και καθαρή τυπογραφία.").trim()
    };
  }

  function updateSceneField(card,field,value){
    const i=Number(card?.dataset?.sceneIndex);
    if(!Number.isInteger(i)||!project?.scenes?.[i]||!["title","onscreen","narration","symbol","visual"].includes(field))return;
    project.scenes[i][field]=String(value||"");
    if(field==="narration")invalidateNarration(false);
    syncPreviewAfterEdit();
  }

  function moveScene(index,delta){
    const next=index+delta;
    if(!project||next<0||next>=project.scenes.length)return;
    const [scene]=project.scenes.splice(index,1);
    project.scenes.splice(next,0,scene);
    invalidateNarration(false);
    renderStoryboard();syncPreviewAfterEdit();
  }

  function deleteScene(index){
    if(!project||project.scenes.length<=1)return;
    project.scenes.splice(index,1);
    invalidateNarration(false);
    renderStoryboard();syncPreviewAfterEdit();
  }

  function addScene(){
    if(!project)return;
    project.scenes.push(normaliseScene({title:"Νέα σκηνή",onscreen:"",narration:"",symbol:"✨",visual:"Απλή κίνηση και καθαρή τυπογραφία."},project.scenes.length));
    invalidateNarration(false);
    renderStoryboard();syncPreviewAfterEdit();
    q("videoSceneList")?.lastElementChild?.scrollIntoView({behavior:"smooth",block:"nearest"});
  }

  function extractSingleScene(raw,index){
    const text=String(raw||"").trim().replace(/^\`\`\`(?:json)?/i,"").replace(/\`\`\`$/,"").trim();
    const start=text.indexOf("{"),end=text.lastIndexOf("}");
    if(start<0||end<=start)throw new Error("Δεν επέστρεψε έγκυρη σκηνή.");
    const parsed=JSON.parse(text.slice(start,end+1));
    return normaliseScene(parsed.scene||parsed,index);
  }

  async function regenerateScene(index,card){
    if(!project?.scenes?.[index])return;
    card?.classList.add("video-scene-regenerating");
    q("videoStatus").textContent=`Ξαναδημιουργία σκηνής ${index+1}…`;
    try{
      const context=buildPrompt(7000)+`\nΓλώσσα σκηνής: ${voiceLanguage()==="en"?"English":"Ελληνικά"}.`;
      const current=project.scenes[index];
      let prompt=`${context}

Τώρα ξαναδημιούργησε ΜΟΝΟ τη σκηνή ${index+1}. Η τρέχουσα σκηνή είναι:
${JSON.stringify(current)}

Επέστρεψε ΜΟΝΟ JSON:
{"title":"...","onscreen":"...","narration":"...","symbol":"...","visual":"..."}
Να παραμένει συνεπής με τις προηγούμενες/επόμενες σκηνές και με την πηγή περιεχομένου.`;
      const ownMode=sourceMode()==="own";
      const ownSource=ownMode?selectRelevantMaterial(ownMaterial(),topicText(),7000):"";
      const requestSource=ownMode
        ?{sourceMode:"teacher_upload",documentText:ownSource,documentName:q("videoOwnFile")?.files?.[0]?.name||"Υλικό εκπαιδευτικού"}
        :await window.AITOOLSKIDS_TEACHER_SOURCE.prepare();
      const {sourceText,sourceUrl,...sourceFields}=requestSource;
      if(sourceFields.sourceMode==="internet_search"){
        prompt=prompt.replace("ΠΗΓΗ ΠΕΡΙΕΧΟΜΕΝΟΥ: Χαρτογραφημένη σχολική ύλη του aitools4kids.","ΠΗΓΗ ΠΕΡΙΕΧΟΜΕΝΟΥ: Τεκμηριωμένες διαδικτυακές πηγές, όχι επίσημη σχολική ύλη.");
      }
      const r=await fetch("/api/teacher-assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,format:"video_scene",sourceMode:sourceFields.sourceMode,...sourceFields})});
      const d=await r.json();
      if(!r.ok)throw new Error(d.message||"Αποτυχία επαναδημιουργίας.");
      project.scenes[index]=extractSingleScene(d.text,index);
      showVideoReferences(d.source);
      invalidateNarration(false);
      renderStoryboard();syncPreviewAfterEdit();
      q("videoRefreshNarrationBtn").hidden=!hasExportVoice();
      q("videoStatus").textContent=`Η σκηνή ${index+1} ενημερώθηκε.`;
    }catch(e){
      q("videoStatus").textContent="Δεν ολοκληρώθηκε: "+(e?.message||e);
    }finally{
      card?.classList.remove("video-scene-regenerating");
    }
  }

  function escapeHtml(value){
    return String(value||"").replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[c]));
  }

  function totalNarration(){
    return project?.scenes?.map(s=>s.narration).filter(Boolean).join(" ")||"";
  }

  async function readOwnFile(file){
    if(!file)return;
    const status=q("videoOwnFileStatus");
    status.textContent="Διαβάζω το αρχείο…";
    try{
      let text="",note="";
      if(file.type==="application/pdf"||/\.pdf$/i.test(file.name||"")){
        if(!window.AITOOLSKIDS_PDF?.read)throw new Error("Δεν φορτώθηκε ο αναγνώστης PDF.");
        const result=await window.AITOOLSKIDS_PDF.read(file,{maxBytes:15*1024*1024,maxPages:60,maxChars:28000});
        text=result.text;
        note=`${result.pagesRead}/${result.totalPages} σελίδες${result.truncated?" · το κείμενο περιορίστηκε για ασφαλή επεξεργασία":""}`;
      }else if(file.type==="text/plain"||/\.txt$/i.test(file.name||"")){
        text=(await file.text()).slice(0,28000);
        note=`${text.length.toLocaleString("el-GR")} χαρακτήρες`;
      }else throw new Error("Υποστηρίζονται PDF και TXT.");
      ownMaterialText=text;
      q("videoOwnMaterial").value=text;
      if(q("videoSourceMode")){
        q("videoSourceMode").value="own";
        q("videoOwnMaterialPanel").hidden=false;
      }
      status.textContent=`✓ ${file.name} · ${note} · θα χρησιμοποιηθεί ως κύρια πηγή του βίντεο`;
    }catch(e){
      ownMaterialText="";
      status.textContent="Δεν διαβάστηκε το αρχείο: "+(e?.message||e);
    }
  }

  async function refreshNarration(){
    if(!project||narrationBusy||!hasExportVoice())return;
    if(voiceMode()==="ai"&&!window.confirm(say("Το Puter είναι εξωτερική υπηρεσία με όρια χρήσης και μπορεί να ζητήσει αναβάθμιση. Συνέχισε μόνο αν το επιθυμείς. Η τοπική αφήγηση είναι δωρεάν.","Puter is an external service with usage limits and may ask you to upgrade. Continue only if you wish. Local narration is free.")))return;
    const btn=q("videoRefreshNarrationBtn");
    btn.disabled=true;
    q("videoStatus").textContent=say("Δημιουργώ την αφήγηση…","Generating narration…");
    try{
      await createNarration();
      btn.hidden=true;
      invalidateExports();
      updateTimeline(0,previewDurationSeconds());
      q("videoStatus").textContent=say("Η αφήγηση είναι έτοιμη για εξαγωγή.","Narration is ready for export.");
    }catch(e){
      if(voiceMode()==="ai"){
        q("videoNarration").value="local";
        q("videoAiVoiceProviderField").hidden=true;
        try{
          await createNarration();
          btn.hidden=true;invalidateExports();updateTimeline(0,previewDurationSeconds());
          q("videoStatus").textContent=say("Η εξωτερική αφήγηση απέτυχε. Δημιουργήθηκε δωρεάν τοπική αφήγηση, χωρίς νέα κλήση στο Puter.","External narration failed. Free local narration was created without another Puter request.");
          return;
        }catch(_){}
      }
      btn.hidden=false;
      q("videoStatus").textContent=say("Η αφήγηση δεν ολοκληρώθηκε. Το storyboard διατηρήθηκε. Δοκίμασε ξανά ή διάλεξε χωρίς αφήγηση.","Narration failed. Your storyboard is preserved. Retry or select no narration.");
    }finally{btn.disabled=false;}
  }

  function localWav(text,language){
    return new Promise((resolve,reject)=>{
      const worker=new Worker("/video-local-tts-worker.js",{type:"module"});
      let timer=setTimeout(()=>finish(new Error("Local narration timed out.")),90000);
      function finish(error,data){clearTimeout(timer);worker.terminate();if(error)reject(error);else resolve(data);}
      worker.onmessage=({data})=>data?.ok&&data.wav?finish(null,data.wav):finish(new Error("Local narration failed."));
      worker.onerror=()=>finish(new Error("Local narration worker failed."));
      worker.postMessage({text,language});
    });
  }

  async function createLocalNarration(){
    const wav=await localWav(totalNarration(),voiceLanguage());
    return new Blob([wav],{type:"audio/wav"});
  }

  function loadPuter(){
    if(window.puter) return Promise.resolve(window.puter);
    if(puterPromise) return puterPromise;
    puterPromise=new Promise((resolve,reject)=>{
      const existing=document.querySelector('script[src="https://js.puter.com/v2/"]');
      if(existing){
        existing.addEventListener("load",()=>resolve(window.puter),{once:true});
        existing.addEventListener("error",reject,{once:true});
        return;
      }
      const s=document.createElement("script");
      s.src="https://js.puter.com/v2/";
      s.onload=()=>resolve(window.puter);
      s.onerror=()=>reject(new Error("Δεν φορτώθηκε το Puter."));
      document.head.appendChild(s);
    });
    return puterPromise;
  }

  function narrationTextChunks(maxChars=1700){
    const scenes=project?.scenes||[];
    const chunks=[];
    let current="";
    for(const scene of scenes){
      const text=String(scene?.narration||"").replace(/\s+/g," ").trim();
      if(!text)continue;
      if(current&&current.length+text.length+1>maxChars){
        chunks.push(current.trim());
        current="";
      }
      if(text.length>maxChars){
        const sentences=text.split(/(?<=[.!?;])\s+/).filter(Boolean);
        for(const sentence of sentences){
          if(current&&current.length+sentence.length+1>maxChars){
            chunks.push(current.trim());current="";
          }
          current+=(current?" ":"")+sentence;
        }
      }else{
        current+=(current?" ":"")+text;
      }
    }
    if(current.trim())chunks.push(current.trim());
    return chunks;
  }

  function writeAscii(view,offset,text){
    for(let i=0;i<text.length;i++)view.setUint8(offset+i,text.charCodeAt(i));
  }

  function decodedBuffersToMonoWav(buffers,sampleRate){
    const totalFrames=buffers.reduce((sum,b)=>sum+b.length,0);
    const dataBytes=totalFrames*2;
    const out=new ArrayBuffer(44+dataBytes);
    const view=new DataView(out);
    writeAscii(view,0,"RIFF");
    view.setUint32(4,36+dataBytes,true);
    writeAscii(view,8,"WAVE");
    writeAscii(view,12,"fmt ");
    view.setUint32(16,16,true);
    view.setUint16(20,1,true);
    view.setUint16(22,1,true);
    view.setUint32(24,sampleRate,true);
    view.setUint32(28,sampleRate*2,true);
    view.setUint16(32,2,true);
    view.setUint16(34,16,true);
    writeAscii(view,36,"data");
    view.setUint32(40,dataBytes,true);
    let offset=44;
    for(const buffer of buffers){
      const channels=[];
      for(let c=0;c<buffer.numberOfChannels;c++)channels.push(buffer.getChannelData(c));
      for(let i=0;i<buffer.length;i++){
        let sample=0;
        for(const ch of channels)sample+=ch[i]||0;
        sample=channels.length?sample/channels.length:0;
        sample=Math.max(-1,Math.min(1,sample));
        view.setInt16(offset,sample<0?sample*0x8000:sample*0x7fff,true);
        offset+=2;
      }
    }
    return new Blob([out],{type:"audio/wav"});
  }

  async function mergeNarrationAudio(audioElements){
    const AudioCtx=window.AudioContext||window.webkitAudioContext;
    if(!AudioCtx)throw new Error("Η συσκευή δεν υποστηρίζει ένωση τμημάτων αφήγησης.");
    const ctx=new AudioCtx();
    try{
      const buffers=[];
      for(let i=0;i<audioElements.length;i++){
        const audio=audioElements[i];
        const src=audio?.currentSrc||audio?.src;
        if(!src)throw new Error("Δεν βρέθηκε το ηχητικό τμήμα "+(i+1)+".");
        q("videoStatus").textContent=`Ενώνω την αφήγηση ${i+1}/${audioElements.length}…`;
        const response=await fetch(src);
        if(!response.ok)throw new Error("Δεν διαβάστηκε το ηχητικό τμήμα "+(i+1)+".");
        const data=await response.arrayBuffer();
        buffers.push(await ctx.decodeAudioData(data.slice(0)));
      }
      const wav=decodedBuffersToMonoWav(buffers,ctx.sampleRate);
      if(narrationObjectUrl)URL.revokeObjectURL(narrationObjectUrl);
      narrationObjectUrl=URL.createObjectURL(wav);
      const audio=new Audio(narrationObjectUrl);
      await new Promise(resolve=>{
        if(audio.readyState>=1&&Number.isFinite(audio.duration))return resolve();
        audio.addEventListener("loadedmetadata",resolve,{once:true});
        setTimeout(resolve,3000);
      });
      return audio;
    }finally{
      try{await ctx.close()}catch(_){}
    }
  }

  async function createNarration(){
    const mode=voiceMode();
    if(!hasExportVoice())return null;
    if(narrationBusy)throw new Error("Narration already running.");
    invalidateNarration(false);
    const revision=narrationRevision;
    narrationBusy=true;
    try{
      if(mode==="local"){
        const wav=await createLocalNarration();
        if(revision!==narrationRevision)throw new Error("Narration changed.");
        narrationObjectUrl=URL.createObjectURL(wav);
        const audio=new Audio(narrationObjectUrl);
        await new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>reject(new Error("Audio metadata timed out.")),10000);
          audio.addEventListener("loadedmetadata",()=>{clearTimeout(timer);resolve();},{once:true});
          audio.addEventListener("error",()=>{clearTimeout(timer);reject(new Error("Invalid narration audio."));},{once:true});
          audio.load();
        });
        if(revision!==narrationRevision||!Number.isFinite(audio.duration)||audio.duration<=0)throw new Error("Invalid narration.");
        narrationAudio=audio;return audio;
      }
      await loadPuter();
    const chunks=narrationTextChunks();
    if(!chunks.length)return null;
    const audioParts=[];
    for(let i=0;i<chunks.length;i++){
      q("videoStatus").textContent=`2/3 Δημιουργία ελληνικής αφήγησης ${i+1}/${chunks.length}…`;
      if(q("generationMessage"))q("generationMessage").textContent=`2/3 Αφήγηση ${i+1}/${chunks.length}.`;
      const useOpenAi=q("videoAiVoiceProvider")?.value==="openai";
      const opts=useOpenAi?{
        provider:"openai",model:"gpt-4o-mini-tts",voice:"nova",
        instructions:voiceLanguage()==="en"?"Speak clearly in English, like a teacher, with a moderate pace.":"Speak clearly and naturally in Greek, like a teacher. Moderate pace, clear pauses, consistent delivery."
      }:{
        provider:"gemini",model:"gemini-3.8-flash-lite-tts",voice:"Kore",
        instructions:voiceLanguage()==="en"?"Speak clearly in English, like a teacher, with a moderate pace.":"Μίλησε στα ελληνικά καθαρά, ζεστά και φυσικά, σαν εκπαιδευτικός σε τάξη. Μέτριος ρυθμός, σαφείς παύσεις. Διατήρησε σταθερό ύφος και ταχύτητα με τα υπόλοιπα τμήματα."
      };
      const audio=await window.puter.ai.txt2speech(chunks[i],opts);
      audioParts.push(audio);
    }
    const resultAudio=audioParts.length===1?audioParts[0]:await mergeNarrationAudio(audioParts);
    if(revision!==narrationRevision)throw new Error("Narration changed.");
    narrationAudio=resultAudio;
    await new Promise((resolve)=>{
      if(Number.isFinite(narrationAudio?.duration)&&narrationAudio.duration>0) return resolve();
      narrationAudio?.addEventListener?.("loadedmetadata",resolve,{once:true});
      setTimeout(resolve,3000);
    });
    return narrationAudio;
    }finally{narrationBusy=false;}
  }

  function sceneWeights(){
    const lengths=project.scenes.map(s=>Math.max(20,s.narration.length));
    const sum=lengths.reduce((a,b)=>a+b,0);
    let acc=0;
    return lengths.map(len=>{const start=acc/sum;acc+=len;return{start,end:acc/sum};});
  }

  function sceneAtFraction(frac){
    const weights=sceneWeights();
    let i=weights.findIndex(x=>frac>=x.start&&frac<x.end);
    if(i<0)i=weights.length-1;
    const range=weights[i];
    const local=(frac-range.start)/Math.max(.001,range.end-range.start);
    return {i,local};
  }

  function formatTime(seconds){
    const s=Math.max(0,Math.round(Number(seconds)||0));
    return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
  }

  function previewDurationSeconds(){
    const selected=Math.max(1,Number(q("videoDuration")?.value||60));
    const audio=Number.isFinite(narrationAudio?.duration)&&narrationAudio.duration>0?narrationAudio.duration:0;
    return voiceMode()==="local"&&audio>0?audio:Math.max(selected,audio);
  }

  function updateTimeline(currentSeconds,totalSeconds=previewDurationSeconds()){
    const current=Math.max(0,Math.min(totalSeconds,Number(currentSeconds)||0));
    const frac=totalSeconds>0?current/totalSeconds:0;
    if(q("videoTimeline")) q("videoTimeline").value=String(Math.round(frac*1000));
    if(q("videoCurrentTime")) q("videoCurrentTime").textContent=formatTime(current);
    if(q("videoTotalTime")) q("videoTotalTime").textContent=formatTime(totalSeconds);
  }

  function drawAtSeconds(seconds,totalSeconds=previewDurationSeconds()){
    if(!project)return;
    const frac=Math.min(1,Math.max(0,seconds/Math.max(.1,totalSeconds)));
    const pos=sceneAtFraction(frac>=1?0.999999:frac);
    drawScene(project.scenes[pos.i],pos.i,Math.min(1,pos.local*3),pos.local);
    updateTimeline(seconds,totalSeconds);
  }

  function stopPlayback(){
    cancelAnimationFrame(playFrame);
    previewRunning=false;
    if(narrationAudio){try{narrationAudio.pause();narrationAudio.currentTime=0}catch(_){}}
    if(window.speechSynthesis){window.speechSynthesis.cancel();}
    browserSpeechActive=false;
    if(q("videoPlayBtn"))q("videoPlayBtn").textContent="▶ Προεπισκόπηση από την αρχή";
  }

  function animateTimed(totalMs){
    const start=performance.now();
    playStarted=start;
    function tick(now){
      const frac=Math.min(1,(now-start)/totalMs);
      const pos=sceneAtFraction(frac);
      drawScene(project.scenes[pos.i],pos.i,Math.min(1,pos.local*3),pos.local);
      if(frac<1) playFrame=requestAnimationFrame(tick);
    }
    playFrame=requestAnimationFrame(tick);
  }

  function speakBrowser(){
    if(!("speechSynthesis" in window)) return false;
    window.speechSynthesis.cancel();
    browserSpeechActive=true;
    const utter=new SpeechSynthesisUtterance(totalNarration());
    utter.lang=voiceLanguage()==="en"?"en-US":"el-GR"; utter.rate=.95; utter.pitch=1;
    const voices=window.speechSynthesis.getVoices();
    const match=voices.find(v=>v.localService&&v.lang.toLowerCase().startsWith(voiceLanguage()));
    if(!match){browserSpeechActive=false;q("videoStatus").textContent=say("Δεν υπάρχει εγκατεστημένη φωνή αυτής της γλώσσας στη συσκευή.","No installed device voice for this language.");return false;}
    utter.voice=match;
    utter.onend=()=>{browserSpeechActive=false;};
    window.speechSynthesis.speak(utter);
    return true;
  }

  async function play(){
    if(!project)return;
    stopPlayback();
    const totalSeconds=previewDurationSeconds();
    previewTotalMs=totalSeconds*1000;
    q("videoPlayBtn").textContent="■ Διακοπή προεπισκόπησης";
    previewRunning=true;
    updateTimeline(0,totalSeconds);

    if(narrationAudio){
      try{
        narrationAudio.currentTime=0;
        await narrationAudio.play();
      }catch(e){
        q("videoStatus").textContent="Η προεπισκόπηση συνεχίζεται χωρίς αυτόματη αναπαραγωγή ήχου. Πάτησε ξανά αν ο browser μπλόκαρε τον ήχο.";
      }
    }else if(q("videoNarration")?.value==="browser"){
      speakBrowser();
    }

    const started=performance.now();
    function tick(now){
      if(!previewRunning)return;
      const elapsed=Math.min(totalSeconds,(now-started)/1000);
      drawAtSeconds(elapsed,totalSeconds);
      if(elapsed<totalSeconds){
        playFrame=requestAnimationFrame(tick);
      }else{
        drawAtSeconds(totalSeconds,totalSeconds);
        previewRunning=false;
        q("videoPlayBtn").textContent="▶ Προεπισκόπηση από την αρχή";
        q("videoStatus").textContent="Η προεπισκόπηση ολοκληρώθηκε. Εμφανίστηκαν όλες οι σκηνές.";
      }
    }
    playFrame=requestAnimationFrame(tick);
  }

  function renderFrameForTime(ctxAudio,total){
    const frac=Math.min(1,ctxAudio/Math.max(.1,total));
    const pos=sceneAtFraction(frac>=1?0.999999:frac);
    drawScene(project.scenes[pos.i],pos.i,Math.min(1,pos.local*3),pos.local);
  }

  function supportedMime(format){
    if(!("MediaRecorder" in window))return"";
    const candidates=format==="mp4"
      ?[
        'video/mp4;codecs="avc1.424028,mp4a.40.2"',
        'video/mp4;codecs="avc1,opus"',
        'video/mp4'
      ]
      :[
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm"
      ];
    return candidates.find(type=>MediaRecorder.isTypeSupported(type))||"";
  }

  async function renderVideoBlob(format="webm"){
    if(!project)throw new Error("Δεν υπάρχει έτοιμο βίντεο.");
    if(narrationBusy)throw new Error(say("Περίμενε να ολοκληρωθεί η αφήγηση.","Wait for narration to finish."));
    if(hasExportVoice()&&!narrationAudio)throw new Error(say("Πρώτα δημιούργησε την αφήγηση ή επίλεξε «Χωρίς αφήγηση».","Generate narration first or choose no narration."));
    if(!q("videoCanvas")?.captureStream||!("MediaRecorder" in window)){
      throw new Error("Η συσκευή δεν υποστηρίζει εξαγωγή βίντεο από browser.");
    }
    const mime=supportedMime(format);
    if(!mime){
      if(format==="mp4")throw new Error("Ο browser αυτής της συσκευής δεν υποστηρίζει απευθείας MP4. Το WebM παραμένει διαθέσιμο.");
      throw new Error("Ο browser αυτής της συσκευής δεν υποστηρίζει WebM.");
    }

    stopPlayback();
    const canvas=q("videoCanvas");
    const canvasStream=canvas.captureStream(30);
    const tracks=[...canvasStream.getVideoTracks()];
    let recordAudio=null,audioCtx=null,dest=null;

    if(narrationAudio?.src){
      recordAudio=new Audio(narrationAudio.src);
      recordAudio.crossOrigin="anonymous";
      await new Promise((resolve)=>{
        if(recordAudio.readyState>=1)return resolve();
        recordAudio.addEventListener("loadedmetadata",resolve,{once:true});
        recordAudio.load();
        setTimeout(resolve,2500);
      });
      try{
        audioCtx=new (window.AudioContext||window.webkitAudioContext)();
        dest=audioCtx.createMediaStreamDestination();
        const source=audioCtx.createMediaElementSource(recordAudio);
        source.connect(dest);
        tracks.push(...dest.stream.getAudioTracks());
      }catch(e){
        tracks.forEach(t=>t.stop());try{await audioCtx?.close()}catch(_){}
        throw new Error(say("Δεν μπόρεσε να συνδεθεί ο ήχος. Δεν δημιουργήθηκε σιωπηλό αρχείο.","Audio could not be connected; no silent file was created."));
      }
    }

    const stream=new MediaStream(tracks);
    const chunks=[];
    const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4500000,audioBitsPerSecond:128000});
    rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
    const done=new Promise((resolve,reject)=>{
      rec.onstop=resolve;
      rec.onerror=e=>reject(e.error||new Error("Αποτυχία εγγραφής βίντεο."));
    });

    rec.start(250);
    const duration=previewDurationSeconds();
    const started=performance.now();

    if(recordAudio){
      try{
        await audioCtx?.resume?.();
        await recordAudio.play();
      }catch(e){if(rec.state!=="inactive")rec.stop(); await done.catch(()=>{});stream.getTracks().forEach(t=>t.stop());try{await audioCtx?.close()}catch(_){};throw new Error(say("Η αναπαραγωγή αφήγησης απέτυχε. Δεν δημιουργήθηκε σιωπηλό αρχείο.","Narration playback failed; no silent file was created."));}
    }

    await new Promise(resolve=>{
      function tick(now){
        // The video timeline always follows wall-clock time, not audio playback.
        // This prevents early/late narration from truncating the final scenes.
        const current=Math.min(duration,(now-started)/1000);
        renderFrameForTime(current,duration);
        if(current<duration)requestAnimationFrame(tick);
        else{renderFrameForTime(duration,duration);setTimeout(resolve,250);}
      }
      requestAnimationFrame(tick);
    });

    rec.stop();
    await done;
    stream.getTracks().forEach(t=>t.stop());
    try{recordAudio?.pause?.()}catch(_){}
    try{await audioCtx?.close?.()}catch(_){}

    const blob=new Blob(chunks,{type:mime});
    if(!blob.size)throw new Error(say("Δεν δημιουργήθηκε αρχείο.","No video file was created."));
    return blob;
  }

  function safeVideoFilename(ext){
    return (project?.title||"ekpaideutiko-video")
      .replace(/[^a-zA-Z0-9α-ωΑ-Ωάέήίόύώϊϋΐΰ -]/g,"")
      .trim().replace(/\s+/g,"-")+"."+ext;
  }

  async function exportWebm(){
    const btn=q("videoExportBtn");
    if(!project)return;
    btn.disabled=true;
    q("videoStatus").textContent="Σύνθεση τελικού WebM…";
    try{
      const blob=await renderVideoBlob("webm");
      exportedBlob=blob;
      if(audioObjectUrl)URL.revokeObjectURL(audioObjectUrl);
      audioObjectUrl=URL.createObjectURL(blob);
      const a=q("videoDownload");
      a.href=audioObjectUrl;
      a.download=safeVideoFilename("webm");
      a.hidden=false;
      setExportStepsStatus("Το WebM δημιουργήθηκε! Πάτησε «2. Λήψη έτοιμου WebM». Για MP4 απαιτείται ξεχωριστή δημιουργία.");
      const filePreview=q("videoFilePreview");
      filePreview.src=audioObjectUrl;
      filePreview.hidden=false;
      q("videoSaveBtn").hidden=false;
      q("videoStatus").textContent="Έτοιμο WebM. Μπορείς να το δεις ολόκληρο και να το κατεβάσεις.";
    }catch(e){
      q("videoStatus").textContent=e?.message||"Δεν ολοκληρώθηκε η εξαγωγή WebM.";
    }finally{
      btn.disabled=false;
    }
  }

  async function exportMp4(){
    const btn=q("videoExportMp4Btn");
    if(!project)return;
    btn.disabled=true;
    q("videoMp4Download").hidden=true;
    q("videoMp4Download").removeAttribute("href");
    setExportStepsStatus("Βήμα 1/2: Δημιουργείται το MP4. Περίμενε να ολοκληρωθεί πριν πατήσεις λήψη.");
    q("videoStatus").textContent="Σύνθεση MP4… Αυτό μπορεί να χρειαστεί όσο περίπου η διάρκεια του βίντεο.";
    try{
      const blob=await renderVideoBlob("mp4");
      exportedMp4Blob=blob;
      if(mp4ObjectUrl)URL.revokeObjectURL(mp4ObjectUrl);
      mp4ObjectUrl=URL.createObjectURL(blob);
      const a=q("videoMp4Download");
      a.href=mp4ObjectUrl;
      a.download=safeVideoFilename("mp4");
      a.hidden=false;
      setExportStepsStatus("Βήμα 2/2: Το MP4 δημιουργήθηκε! Πάτησε τώρα «2. Λήψη έτοιμου MP4».");
      const filePreview=q("videoFilePreview");
      filePreview.src=mp4ObjectUrl;
      filePreview.hidden=false;
      q("videoStatus").textContent="Έτοιμο MP4. Μπορείς να το δεις και να το κατεβάσεις.";
    }catch(e){
      setExportStepsStatus("Δεν δημιουργήθηκε MP4, επομένως δεν υπάρχει αρχείο για λήψη. Δοκίμασε WebM ή διαφορετικό browser.");
      q("videoStatus").textContent=(e?.message||"Δεν ολοκληρώθηκε η εξαγωγή MP4.")+" Δοκίμασε WebM αν η συσκευή δεν υποστηρίζει MP4.";
    }finally{
      btn.disabled=false;
    }
  }

  async function toggleFullscreen(){
    const target=q("videoStageWrap");
    if(!target)return;
    try{
      if(document.fullscreenElement||document.webkitFullscreenElement){
        if(document.exitFullscreen)await document.exitFullscreen();
        else if(document.webkitExitFullscreen)document.webkitExitFullscreen();
        return;
      }
      if(target.requestFullscreen)await target.requestFullscreen();
      else if(target.webkitRequestFullscreen)target.webkitRequestFullscreen();
      else q("videoStatus").textContent="Η πλήρης οθόνη δεν υποστηρίζεται από αυτόν τον browser.";
    }catch(e){
      q("videoStatus").textContent="Δεν μπόρεσε να ανοίξει η πλήρης οθόνη.";
    }
  }

  async function generate(){
    const btn=q("videoCreateBtn");
    if(!btn)return;
    if(narrationBusy)return;
    stopPlayback();
    invalidateNarration(false);
    btn.disabled=true;
    q("videoStudio").hidden=true;
    q("videoStatus").textContent="1/3 Δημιουργία σεναρίου και σκηνών…";
    showVideoReferences(null);
    q("generationProgress").hidden=false;
    q("generationTitle").textContent="Δημιουργείται το εκπαιδευτικό βίντεο…";
    q("generationMessage").textContent="1/3 Σενάριο και storyboard πάνω στην επιλεγμένη ύλη.";
    try{
      const videoLanguage=q("videoLanguage")?.value==="en"?"en":"el";
      const videoSystem="Είσαι εκπαιδευτικός σχεδιαστής σύντομων βίντεο για ελληνικό σχολικό πλαίσιο. Ακολουθείς αυστηρά την ενότητα και το καθεστώς ύλης που δίνει ο χρήστης. Επιστρέφεις μόνο το JSON που ζητείται, χωρίς markdown.";
      const requestStoryboard=async(sourceBudget)=>{
        const ownMode=sourceMode()==="own";
        const ownSource=ownMode
          ?selectRelevantMaterial(
              ownMaterial(),
              [topicText(),q("videoOwnInstruction")?.value||"",q("objective")?.value||"",q("notes")?.value||"",selectedText("videoPurpose")].join(" "),
              Math.min(9000,Math.max(2000,sourceBudget))
            )
          :"";
        const sourceFile=q("videoOwnFile")?.files?.[0];
        const requestSource=ownMode
          ?{sourceMode:"teacher_upload",documentText:ownSource,documentName:sourceFile?.name||"Υλικό εκπαιδευτικού"}
          :await window.AITOOLSKIDS_TEACHER_SOURCE.prepare();
        const {sourceText,sourceUrl,...sourceFields}=requestSource;
        const strictSourceSystem=ownMode
          ?"\nΟ εκπαιδευτικός έχει δώσει δικό του αρχείο/κείμενο. Αυτό είναι η κύρια και δεσμευτική πηγή περιεχομένου. ΜΗΝ χρησιμοποιήσεις την επιλεγμένη σχολική ενότητα για πραγματολογικό περιεχόμενο και ΜΗΝ συμπληρώσεις από γενικές γνώσεις. Η τάξη και το μάθημα χρησιμοποιούνται μόνο για επίπεδο γλώσσας και παρουσίασης."
          :"";
        const response=await fetch("/api/teacher-assistant",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({
            system:videoSystem+strictSourceSystem,
            format:"storyboard",
            prompt:buildPrompt(sourceBudget,false,sourceFields.sourceMode),
            ...sourceFields,
            outputTokens:outputTokenBudget()
          })
        });
        const data=await response.json().catch(()=>({}));
        return {response,data};
      };
      let attempt=await requestStoryboard(6000);
      if(!attempt.response.ok&&(attempt.data?.error==="context_limit"||isContextLimitError(attempt.data?.message))){
        q("generationMessage").textContent="Το αρχείο είναι μεγάλο. Κρατάω μόνο τα πιο σχετικά αποσπάσματα και ξαναδοκιμάζω…";
        attempt=await requestStoryboard(3000);
      }
      if(!attempt.response.ok){
        if(isContextLimitError(attempt.data?.message)) throw new Error("Το υλικό είναι πολύ μεγάλο για μία κλήση AI. Μείωσε λίγο την επιλεγμένη ύλη ή γράψε πιο συγκεκριμένο στόχο ώστε να κρατήσουμε τα σωστά αποσπάσματα.");
        throw new Error(attempt.data?.message||"Αποτυχία δημιουργίας storyboard.");
      }
      if(!attempt.data?.source?.kind)throw new Error("Δεν υπάρχει επαληθευμένο καθεστώς πηγής για το βίντεο.");
      project=extractJson(attempt.data.text);
      project.language=videoLanguage;
      showVideoReferences(attempt.data.source);
      projectDirty=false;
      drawScene(project.scenes[0],0,1,0);
      renderStoryboard();
      refreshVttDownload();
      q("videoRefreshNarrationBtn").hidden=true;

      q("generationMessage").textContent="2/3 Προετοιμασία αφήγησης.";
      if(voiceMode()==="local"){
        try{
          await createNarration();
          q("videoStudioHint").textContent=say("Το storyboard και η δωρεάν τοπική αφήγηση είναι έτοιμα. Ο ήχος ενσωματώνεται στην εξαγωγή.","Storyboard and free local narration are ready. Audio is included in export.");
        }catch(e){
          narrationAudio=null;
          q("videoRefreshNarrationBtn").hidden=false;
          q("videoStudioHint").textContent=say("Το storyboard είναι έτοιμο. Η τοπική αφήγηση δεν ολοκληρώθηκε. Δοκίμασε ξανά ή διάλεξε χωρίς αφήγηση.","Storyboard is ready. Local narration failed; retry or select no narration.");
        }
      }else if(voiceMode()==="ai"){
        q("videoRefreshNarrationBtn").hidden=false;
        q("videoStudioHint").textContent=say("Το storyboard είναι έτοιμο. Το Puter δεν κλήθηκε. Πάτησε δημιουργία αφήγησης μόνο αν επιθυμείς εξωτερική υπηρεσία, ή επίλεξε δωρεάν τοπική αφήγηση.","Storyboard is ready. Puter has not been called. Explicitly request external narration or choose free local narration.");
      }else{
        q("videoStudioHint").textContent=say("Η εξαγωγή χωρίς αρχείο αφήγησης δεν περιλαμβάνει ήχο.","Export without narration audio is silent.");
      }
      q("videoExportBtn").hidden=false;
      q("videoExportMp4Btn").hidden=false;
      q("videoExportMp4Btn").disabled=!supportedMime("mp4");
      q("videoExportMp4Btn").title=supportedMime("mp4")?"Δημιουργία MP4 από τη συσκευή":"Ο browser δεν δηλώνει υποστήριξη εγγραφής MP4";
      q("videoDownload").hidden=true;
      q("videoMp4Download").hidden=true;
      q("videoDownload").removeAttribute("href");
      q("videoMp4Download").removeAttribute("href");
      refreshVttDownload();
      setExportStepsStatus(supportedMime("mp4")?"Το MP4 δεν έχει δημιουργηθεί ακόμη. Πρώτα πάτησε «1. Δημιούργησε MP4» και μετά «2. Λήψη έτοιμου MP4».":"Η συσκευή δεν υποστηρίζει εγγραφή MP4 εδώ. Δημιούργησε WebM και στη συνέχεια κατέβασέ το.");
      q("videoSaveBtn").hidden=true;
      q("videoFilePreview").hidden=true;
      q("videoFilePreview").removeAttribute("src");
      q("generationMessage").textContent="3/3 Σύνθεση προεπισκόπησης.";
      q("videoStudio").hidden=false;
      updateTimeline(0,previewDurationSeconds());
      q("videoStatus").textContent=narrationAudio?say("Έτοιμο για προεπισκόπηση και εξαγωγή με ήχο.","Ready to preview and export with audio."):hasExportVoice()?say("Το storyboard είναι έτοιμο, εκκρεμεί αφήγηση.","Storyboard ready; narration pending."):say("Έτοιμο για εξαγωγή χωρίς ήχο.","Ready to export without audio.");
      q("videoStudio").scrollIntoView({behavior:"smooth",block:"start"});
    }catch(e){
      if(q("videoOnlineFallback")&&!q("videoOnlineFallback").hidden){
        q("videoStatus").textContent="Δεν ξεκίνησε διαδικτυακή αναζήτηση. Επίλεξε «Ναι» ή «Όχι» στην ερώτηση πηγών παραπάνω για να συνεχίσεις.";
      }else{
        q("videoStatus").textContent="Δεν ολοκληρώθηκε: "+(e?.message||e);
      }
    }finally{
      btn.disabled=false;
      q("generationProgress").hidden=true;
    }
  }

  async function saveOrShare(){
    if(!exportedBlob||!audioObjectUrl)return;
    const filename=q("videoDownload")?.download||"ekpaideutiko-video.webm";
    try{
      const file=new File([exportedBlob],filename,{type:exportedBlob.type||"video/webm"});
      if(navigator.share&&navigator.canShare?.({files:[file]})){
        await navigator.share({files:[file],title:project?.title||"Εκπαιδευτικό βίντεο"});
        return;
      }
    }catch(e){
      if(e?.name==="AbortError")return;
    }
    const a=q("videoDownload");
    if(a){
      a.click();
      q("videoStatus").textContent="Ξεκίνησε η λήψη του αρχείου. Αν δεν εμφανιστεί στις Λήψεις, άνοιξε το WebM από το κουμπί λήψης.";
    }
  }

  function bind(){
    const btn=q("videoCreateBtn");
    if(!btn)return;
    btn.addEventListener("click",generate);
    q("videoDuration")?.addEventListener("change",updateLongVideoNotice);
    updateLongVideoNotice();
    if(q("videoAiVoiceProviderField"))q("videoAiVoiceProviderField").hidden=voiceMode()!=="ai";
    q("videoSourceMode")?.addEventListener("change",()=>{
      const own=q("videoSourceMode").value==="own";
      q("videoOwnMaterialPanel").hidden=!own;
      if(own)q("videoOwnInstruction")?.focus();
    });
    q("videoOwnFile")?.addEventListener("change",e=>readOwnFile(e.target.files?.[0]));
    q("videoOwnMaterial")?.addEventListener("input",e=>{ownMaterialText=e.target.value.slice(0,28000);});
    q("videoOwnClearBtn")?.addEventListener("click",()=>{
      ownMaterialText="";
      q("videoOwnMaterial").value="";
      q("videoOwnInstruction").value="";
      q("videoOwnFile").value="";
      q("videoOwnFileStatus").textContent="";
    });
    q("videoSceneList")?.addEventListener("input",e=>{
      const field=e.target?.dataset?.field;
      if(field)updateSceneField(e.target.closest(".video-scene-card"),field,e.target.value);
    });
    q("videoSceneList")?.addEventListener("click",e=>{
      const button=e.target.closest("button[data-action]");if(!button)return;
      const card=button.closest(".video-scene-card"),index=Number(card?.dataset?.sceneIndex);
      if(!Number.isInteger(index))return;
      const action=button.dataset.action;
      if(action==="up")moveScene(index,-1);
      else if(action==="down")moveScene(index,1);
      else if(action==="delete")deleteScene(index);
      else if(action==="regenerate")regenerateScene(index,card);
    });
    q("videoAddSceneBtn")?.addEventListener("click",addScene);
    q("videoRefreshNarrationBtn")?.addEventListener("click",refreshNarration);
    q("videoPlayBtn")?.addEventListener("click",()=>{if(previewRunning){stopPlayback();return;}play();});
    q("videoRestartBtn")?.addEventListener("click",()=>{stopPlayback();if(project){drawScene(project.scenes[0],0,1);updateTimeline(0,previewDurationSeconds());}});
    q("videoExportBtn")?.addEventListener("click",exportWebm);
    q("videoExportMp4Btn")?.addEventListener("click",exportMp4);
    q("videoFullscreenBtn")?.addEventListener("click",toggleFullscreen);
    q("videoSaveBtn")?.addEventListener("click",saveOrShare);
    q("videoTimeline")?.addEventListener("input",()=>{
      if(!project||previewRunning)return;
      const total=previewDurationSeconds();
      const seconds=(Number(q("videoTimeline").value)||0)/1000*total;
      drawAtSeconds(seconds,total);
    });
    q("videoNarration")?.addEventListener("change",()=>{
      if(q("videoAiVoiceProviderField"))q("videoAiVoiceProviderField").hidden=q("videoNarration").value!=="ai";
      stopPlayback();invalidateNarration(false);invalidateExports();
      q("videoRefreshNarrationBtn").hidden=!(project&&hasExportVoice());
      if(project)q("videoStudioHint").textContent=hasExportVoice()?say("Πάτησε δημιουργία αφήγησης για τη νέα επιλογή.","Generate narration for the new selection."):say("Η εξαγωγή θα είναι χωρίς ήχο.","Export will have no audio.");
    });
    q("videoAiVoiceProvider")?.addEventListener("change",()=>{invalidateNarration(false);invalidateExports();});
    ["videoSubtitleSize","videoSubtitleContrast"].forEach(id=>q(id)?.addEventListener("change",()=>{
      if(project)drawAtSeconds((Number(q("videoTimeline")?.value)||0)/1000*previewDurationSeconds(),previewDurationSeconds());
      q("videoDownload").hidden=true;
      q("videoMp4Download").hidden=true;
      q("videoSaveBtn").hidden=true;
      q("videoFilePreview").hidden=true;
    }));
    q("videoSubtitles")?.addEventListener("change",()=>{
      refreshVttDownload();
      q("videoDownload").hidden=true;
      q("videoMp4Download").hidden=true;
      q("videoSaveBtn").hidden=true;
      q("videoFilePreview").hidden=true;
      if(project)drawAtSeconds((Number(q("videoTimeline")?.value)||0)/1000*previewDurationSeconds(),previewDurationSeconds());
    });
  }

  window.AITOOLSKIDS_TEACHER_VIDEO={buildPrompt,extractJson,generate,play,exportWebm,exportMp4,toggleFullscreen,supportedMime,previewDurationSeconds,formatTime,buildVtt,subtitleChunks,readOwnFile,addScene,regenerateScene,sceneCount,wordTarget,outputTokenBudget,narrationTextChunks,updateLongVideoNotice};

  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bind,{once:true});
  else bind();
})();
