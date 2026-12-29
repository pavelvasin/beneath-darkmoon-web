/* A small struck-bell synthesizer. All sounds are generated locally. */
(() => {
  let ac,master,level=.35;
  const voice=(hz,at,len,gain,type='sine',down=1)=>{
    const o=ac.createOscillator(),amp=ac.createGain(),t=ac.currentTime+at;
    o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*down,t+len);
    amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(gain,t+.012);
    amp.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(amp).connect(master);o.start(t);o.stop(t+len+.01);
  };
  function sound(type){
    if(!level)return;
    try {
      if(!ac){
        ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=level;master.connect(ac.destination);
      }
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      const bell=(base,t)=>[1,2.008,2.394,3.08,4.9].forEach((ratio,i)=>voice(base*ratio,t,3.5-i*.56,.27/(i+1)));
      if(type==='chapter'||type==='ending'||type==='start'){
        (type==='ending'?[196,294,392,494,587,784]:[147,220,329.63]).forEach((f,i)=>bell(f,i*.32));return;
      }
      if(type==='step'){voice(107,0,.14,.28,'triangle',.45);voice(185,.075,.1,.16,'triangle',.4);return}
      if(type==='open'){bell(220,0);voice(89,0,.7,.3,'triangle',.57);return}
      if(type==='heal'||type==='ward'){[392,494,587,784].forEach((f,i)=>bell(f,i*.09));return}
      if(type==='hit'||type==='enemy'){voice(114,0,.35,.6,'triangle',.32);voice(786,0,.12,.12,'sawtooth',.13);voice(1320,.02,.26,.09);return}
      if(type==='fire'||type==='frost'||type==='bolt'){[160,320,640].forEach((f,i)=>voice(f,i*.04,.53,.16,'triangle',type==='frost'?3:.17));return}
      if(type==='defeat'){voice(124,0,2,.6,'triangle',.32);return}
      voice(508,0,.12,.08,'sine',1.5);
    }catch{}
  }
  window.Music={play:sound,volume:v=>{level=v;if(master)master.gain.setTargetAtTime(v,ac.currentTime,.03)}};
})();
