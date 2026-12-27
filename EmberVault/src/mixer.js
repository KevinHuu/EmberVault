// The first gesture enables Web Audio. All one-shot effects share their own gain.
let ac,musicBus,effectsBus,playing=null;
const mixer=$('#mixer'),buffers=new Map();
const themeInfo={
 menu:{data:'#menu-data',name:'营火微光',gain:.55},
 dungeon:{data:'#bg-data',name:'地牢回声',gain:.74}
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
 return ['menu','guide','loadout'].includes(mode)?'menu':'dungeon'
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
 $('#nowTitle').textContent=(name==='menu'?'菜单 · ':'地图 · ')+themeInfo[name].name;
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
 prepare(name).then(buf=>{buffers.set(name,buf);cue(name,buf)}).catch(()=>{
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
