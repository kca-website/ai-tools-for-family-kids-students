// Local narration: no text is sent to any remote service.
import ESpeakNG from "/assets/vendor/espeak-ng-1.0.2/espeak-ng.js";
self.onmessage=async({data})=>{
  try{
    const text=String(data?.text||"").trim();
    if(!text||text.length>24000)throw new Error("Invalid narration length");
    const voice=data.language==="en"?"en-us":"el";
    const engine=await ESpeakNG({
      arguments:["-v",voice,"-s","145","-w","narration.wav","--",text],
      print:()=>{},printErr:()=>{}
    });
    const wav=engine.FS.readFile("narration.wav");
    if(wav.length<44||String.fromCharCode(...wav.slice(0,4))!=="RIFF")throw new Error("Invalid WAV output");
    const bytes=wav.slice().buffer;
    self.postMessage({ok:true,wav:bytes},[bytes]);
  }catch(error){self.postMessage({ok:false,error:String(error.message||error)});}
};
