(() => {
  const $ = (id) => document.getElementById(id);
  const scenes = ["welcome","letter-scene","reading","goodbye","finale"];
  function show(id) {
    scenes.forEach(s => $(s).classList.toggle("active", s === id));
    window.scrollTo({top:0,behavior:"smooth"});
  }
  $("meet").addEventListener("click", () => show("letter-scene"));
  $("unlock").addEventListener("click", unlock);
  $("password").addEventListener("keydown", e => { if(e.key==="Enter") unlock(); });
  $("password").addEventListener("input", e => { e.target.value=e.target.value.replace(/\D/g,"").slice(0,4); $("error").textContent=""; });
  function unlock() {
    if ($("password").value !== "2025") {
      $("error").textContent = "Кажется, Дедушка Мороз не расслышал пароль. Попробуй ещё раз.";
      $("password").animate([{transform:"translateX(0)"},{transform:"translateX(-5px)"},{transform:"translateX(5px)"},{transform:"translateX(0)"}],{duration:260});
      return;
    }
    $("unlock").disabled = true;
    $("envelope").classList.add("open");
    setTimeout(() => {
      show("reading");
      setTimeout(() => {
        $("paper").classList.add("visible");
        [...$("letterText").children].forEach((p,i)=>setTimeout(()=>p.classList.add("shown"),650+i*1050));
      },350);
    },950);
  }
  let utterance = null;
  $("readAloud").addEventListener("click", () => {
    if (!("speechSynthesis" in window)) {
      $("voiceNote").textContent = "Озвучивание не поддерживается этим браузером. Попробуй открыть ссылку в Safari или Chrome.";
      return;
    }
    speechSynthesis.cancel();
    const text = [...$("letterText").children].map(p=>p.innerText).join(" ");
    utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ru-RU"; utterance.rate = .83; utterance.pitch = .82; utterance.volume = 1;
    const voices = speechSynthesis.getVoices();
    const russian = voices.filter(v=>v.lang.toLowerCase().startsWith("ru"));
    const maleHints = /male|david|pavel|александр|иван|дмитрий|андрей|максим/i;
    utterance.voice = russian.find(v=>maleHints.test(v.name)) || russian[0] || null;
    $("voiceNote").textContent = russian.length ? "Письмо звучит. Голос зависит от доступных голосов на телефоне." : "Голос загружается. Если не звучит — проверь настройки озвучивания телефона.";
    utterance.onend = () => $("voiceNote").textContent = "Если захочешь, можешь послушать ещё раз.";
    speechSynthesis.speak(utterance);
  });
  $("continue").addEventListener("click", () => {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    show("goodbye");
    setTimeout(() => {
      $("hoho").animate([{opacity:1,transform:"scale(1)"},{opacity:0,transform:"scale(1.12)"}],{duration:1900,fill:"forwards"});
      $("goodbye").animate([{opacity:1},{opacity:0}],{duration:2100,delay:1500,fill:"forwards"});
      setTimeout(() => {
        show("finale");
        setTimeout(()=> $("lights").classList.add("on"),250);
      },2600);
    },1200);
  });
  const no = $("no");
  let noCount=0;
  no.addEventListener("click", () => {
    noCount++;
    $("noMessage").textContent = noCount===1 ? "Ага, конечно!" : ["Ну уж нет 😏","Не-а, не получится!","Кажется, кнопка всё решила за тебя 😌"][Math.min(noCount-2,2)];
    const area=$(".choices");
    const maxX=Math.max(0,area.clientWidth-no.offsetWidth);
    const x=Math.random()*maxX;
    no.style.position="absolute"; no.style.left=x+"px"; no.style.top=(noCount%2? "-8px":"9px");
  });
  $("yes").addEventListener("click", () => {
    $("yes").disabled=true; no.style.display="none";
    $("noMessage").textContent="";
    $("loadingWrap").classList.add("show");
    let value=0;
    const duration=7000, start=performance.now();
    function tick(now){
      value=Math.min(100,Math.round((now-start)/duration*100));
      $("progress").style.width=value+"%"; $("percent").textContent=value+"%";
      if(value<100) requestAnimationFrame(tick);
      else {
        $("loadingWrap").classList.remove("show");
        $("accepted").classList.add("show");
        if ("speechSynthesis" in window) speechSynthesis.cancel();
      }
    }
    requestAnimationFrame(tick);
  });

  // Soft, slowly appearing and fading snow particles.
  const canvas=$("snow"),ctx=canvas.getContext("2d");
  let w=0,h=0,flakes=[];
  function resize(){
    const dpr=Math.min(window.devicePixelRatio||1,2);
    w=window.innerWidth;h=window.innerHeight;
    canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    flakes=Array.from({length:Math.min(85,Math.max(35,Math.floor(w/5)))}).map(()=>({
      x:Math.random()*w,y:Math.random()*h,r:.7+Math.random()*2.1,
      speed:.12+Math.random()*.38,drift:(Math.random()-.5)*.22,
      phase:Math.random()*Math.PI*2,rate:.004+Math.random()*.009
    }));
  }
  function snow(){
    ctx.clearRect(0,0,w,h);
    flakes.forEach(f=>{
      f.y+=f.speed;f.x+=f.drift;f.phase+=f.rate;
      if(f.y>h+5){f.y=-5;f.x=Math.random()*w}
      if(f.x>w+5)f.x=-5;if(f.x< -5)f.x=w+5;
      const alpha=.12+(.5+.5*Math.sin(f.phase))*.52;
      ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(255,255,255,${alpha})`;ctx.fill();
    });
    requestAnimationFrame(snow);
  }
  window.addEventListener("resize",resize,{passive:true});resize();snow();
})();