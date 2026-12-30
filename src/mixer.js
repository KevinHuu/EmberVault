// The first gesture enables Web Audio. All one-shot effects share their own gain.
let ac,musicBus,effectsBus,playing=null;
const mixer=$('#mixer'),buffers=new Map();
const themeInfo={
 menu:{data:'#menu-data',name:'营火微光',gain:.55},
 ...Object.fromEntries(['深渊战鼓','冰镜回声','蚀日祭歌','萤火夜曲','逆时脉冲'].map((name,i)=>
  [i+1,{name,data:'#bg-'+(i+1),gain:.55}]))
};
function channel(id,label,key,muteKey,fallback){
 let level=fallback,off=false;
 try{
 const n=Number(localStorage.getItem(key));
 if(Number.isInteger(n)&&n>0&&n<=100)level=n;
 off=localStorage.getItem(muteKey)==='true'
 }catch{}
 const range=$('#'+id+'Level'),button=$('#'+id),output=$('#'+id+'Value');
 const value=()=>off?0:level;
 function render(){
  const v=value();
  output.textContent=v+'%';range.value=v;
  range.style.setProperty('--fill',v+'%');
  button.classList.toggle('off',off);
  button.setAttribute('aria-pressed',String(!off));
  button.title=(off?'开启':'关闭')+label;
  button.setAttribute('aria-label',button.title)
 }
 function change(n){
  off=n===0;if(!off)level=n;
  try{localStorage.setItem(key,String(level));localStorage.setItem(muteKey,String(off))}catch{}
  render();mixMusic()
 }
 button.onclick=()=>{change(off?level:0);if(id==='sound')sfx('load')};
 range.oninput=()=>change(range.valueAsNumber);
 if(id==='sound')range.onchange=()=>sfx('load');
 render();
 return value
}
const musicVolume=channel('music','背景音乐','emberBgmLevel','emberMusicOff',60);
const sfxVolume=channel('sound','游戏音效','emberSfxLevel','emberMute',75);
function theme(){
 return ['menu','guide','loadout','end'].includes(mode)?'menu':chapter
}
function unlock(){
 try{
  if(!ac){
   ac=new AudioContext();
   musicBus=ac.createGain();effectsBus=ac.createGain();
   for(const bus of [musicBus,effectsBus]){bus.gain.value=0;bus.connect(ac.destination)}
  }
  if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});
  mixMusic()
 }catch{}
}
function cue(name,buffer){
 if(theme()!==name||playing?.name===name||!musicVolume()||document.hidden)return;
 const source=ac.createBufferSource(),fade=ac.createGain(),now=ac.currentTime;
 source.buffer=buffer;source.loop=true;
 fade.gain.value=0;
 source.connect(fade).connect(musicBus);
 if(playing){
  const old=playing;
  // Release decoded PCM once the crossfade ends instead of keeping six full tracks.
  buffers.delete(old.name);
  old.fade.gain.setTargetAtTime(0,now,.11);
  old.source.stop(now+.66)
 }
 source.onended=()=>{source.disconnect();fade.disconnect()};
 source.start();fade.gain.setTargetAtTime(themeInfo[name].gain,now,.14);
 playing={name,source,fade}
}
async function prepare(name){
 const data=atob($(themeInfo[name].data).textContent.trim());
 const bytes=new Uint8Array(data.length);
 for(let j=0;j<data.length;j++)bytes[j]=data.charCodeAt(j);
 return ac.decodeAudioData(bytes.buffer)
}
function mixMusic(){
 const name=theme();
 $('#nowTitle').textContent=(name==='menu'?'菜单 · ':areas[name]+' · ')+themeInfo[name].name;
 $('#audioSettings').classList.toggle('silent',!musicVolume()&&!sfxVolume());
 if(!musicBus)return;
 const hidden=document.hidden,paused=mode==='pause'&&!mixer.open;
 const volume=hidden||paused?0:musicVolume()/100;
 musicBus.gain.setTargetAtTime(volume,ac.currentTime,.025);
 effectsBus.gain.setTargetAtTime(hidden?0:sfxVolume()/100,ac.currentTime,.008);
 if(!volume||playing?.name===name)return;
 if(buffers.has(name)){
  const buf=buffers.get(name);if(buf)cue(name,buf);
  return
 }
 buffers.set(name,null);
 prepare(name).then(buf=>{
  if(theme()!==name){buffers.delete(name);return}
  buffers.set(name,buf);cue(name,buf)
 }).catch(()=>{
  buffers.delete(name);$('#nowTitle').textContent='音乐加载失败，请重新打开设置'
 })
}
$('#audioSettings').onclick=()=>{
 resetInput();mixer.showModal();mixMusic();$('#musicLevel').focus({preventScroll:true})
};
$('#closeMixer').onclick=()=>mixer.close();
mixer.addEventListener('click',e=>{
 if(e.target!==mixer)return;
 const b=mixer.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)mixer.close()
});
mixer.onclose=()=>{resetInput();mixMusic();$('#audioSettings').blur()};
document.addEventListener('visibilitychange',mixMusic);
window.addEventListener('pagehide',()=>{if(ac)for(const bus of [musicBus,effectsBus])bus.gain.setTargetAtTime(0,ac.currentTime,.02)});
window.addEventListener('pageshow',mixMusic);

// Frequency of the body, decay in seconds, playback level, in arsenal order.
const shotProfiles=[
 [164,.135,.67], // pistol
 [ 86,.295,.82], // shotgun
 [132,.115,.58], // rifle
 [105,.105,.51], // machine gun
 [205,.078,.46], // SMG
 [ 94,.365,.84], // sniper
 [310,.205,.53], // bow
 [223,.149,.61], // crossbow
 [720,.095,.2], // laser
 [105,.29,.32] // EMP
];
const shotBuffers=[];
function makeShot(family){
 const [hz,decay]=shotProfiles[family],rate=ac.sampleRate;
 const bow=family===6||family===7,echo=Math.round(rate*.061);
 const buffer=ac.createBuffer(1,Math.ceil(rate*decay)+2*echo,rate);
 const data=buffer.getChannelData(0);
 // Split noise into a sharp muzzle crack and a low, longer powder burst.
 const cutoff=f=>1-Math.exp(-2*Math.PI*f/rate);
 const bass=cutoff(hz*4),treble=cutoff(4600);
 let low=0,high=0;
 for(let i=0;i<rate*decay;i++){
  const t=i/rate,u=t/decay,noise=Math.random()*2-1;
  low+=bass*(noise-low);high+=treble*(noise-high);
  const crack=(high-low)*Math.exp(-u*13);
  const phase=2*Math.PI*hz*t;
  let sample;
  if(family===8)sample=Math.sin(TAU*hz*t*(1-.42*u))*Math.exp(-u*4);
  else if(family===9)sample=(Math.sin(TAU*hz*t*(2-u))+.24*noise)*Math.exp(-u*5);
  else if(bow){
   const string=Math.sin(phase+.65*Math.sin(phase*2))+.32*Math.sin(phase*3.02);
   sample=.46*string*Math.exp(-u*5)+crack*(family===7?1.3:.4)
          +high*3*u*Math.exp(-u*6)
  }else{
   const boom=Math.sin(phase*.68+10*(1-Math.exp(-t*140)));
   sample=1.55*crack+(2.1*low+.59*boom)*Math.exp(-u*5.4)
  }
  // Short stone-wall reflections. Build once per family, never per pellet.
  const dry=Math.tanh(sample)*Math.min(1,t*3500);
  data[i]+=dry;data[i+echo]+=dry*.17;data[i+2*echo]+=dry*.065
 }
 return buffer
}
function playShot(family,level=1){
 if(!effectsBus||!sfxVolume()||document.hidden)return;
 const source=ac.createBufferSource(),gain=ac.createGain();
 source.buffer=shotBuffers[family]??=makeShot(family);
 source.playbackRate.value=.96+Math.random()*.08;
 gain.gain.value=shotProfiles[family][2]*level;
 source.connect(gain).connect(effectsBus);
 source.onended=()=>{source.disconnect();gain.disconnect()};
 source.start()
}
