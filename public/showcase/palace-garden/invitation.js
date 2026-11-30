/* The Palace Garden · presentation, navigation and shared guest interface. */
(() => {
  'use strict';
  const config = window.INVITATION_CONFIG;
  if (!config) return;
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const safeHttpUrl = value => { try { const url = new URL(value); return /^https?:$/.test(url.protocol) ? url.href : null; } catch { return null; } };
  const cleanText = value => String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
  const dateLabel = (value, short = false) => {
    const date = new Date(`${value}T12:00:00Z`);
    return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('en-GB', { day:'numeric', month:'long', ...(short ? {} : { year:'numeric' }), timeZone:config.timezone }).format(date) : cleanText(value);
  };
  const eventById = id => config.events.find(event => event.id === id);
  const paragraph = value => { const p = document.createElement('p'); p.textContent = value; return p; };
  const store = { get(key) { try { return localStorage.getItem(key); } catch { return null; } }, set(key,value) { try { localStorage.setItem(key,value); return true; } catch { return false; } } };
  const openedKey = `palace-garden-opened:${config.couple.first}:${config.couple.last}:${config.weddingDate}`;
  const motionKey = 'palace-garden-motion';
  let motionAllowed = store.get(motionKey) !== 'off';
  const motionEnabled = () => motionAllowed && !reducedMotion.matches;
  let opening = false, toastTimer, lastFocus, revealObserver, ambientObserver, countdownTimer;
  let countdownVisible = false, hasOpened = false;
  const main = $('#invitation'), entrance = $('#entrance'), dock = $('#guest-dock');
  const portalStage = $('#portal-stage'), portalOrigin = $('#portal-origin'), portalHome = $('#welcome-portal');
  let portalFlight = null;
  // The same artwork lives in the document welcome, then moves into the closed
  // entrance until it opens. There is never a second, fading copy of the arch.
  portalOrigin.append(portalStage);
  main.inert = true; main.setAttribute('aria-hidden', 'true');

  const getPath = path => path.split('.').reduce((value, key) => value?.[key], config);
  $$('[data-bind]').forEach(node => { const value = getPath(node.dataset.bind); if (value != null) node.textContent = value; });
  $$('[data-monogram]').forEach(node => { node.textContent = config.couple.monogram; });
  document.title = `${config.couple.first} & ${config.couple.last} — ${config.templateName}`;
  $('#wedding-date').textContent = dateLabel(config.weddingDate);
  $('#reply-date').textContent = dateLabel(config.rsvpDeadline);
  $$('[data-event-date]').forEach(node => { const event = eventById(node.dataset.eventDate); if (event) node.textContent = dateLabel(event.date, node.hasAttribute('data-short-date')); });
  $$('[data-event]').forEach(card => {
    const event = eventById(card.dataset.event);
    if (!event) { card.hidden = true; return; }
    card.id = `event-${event.id}`; card.tabIndex = -1;
    card.classList.add('event-card', 'reveal-block');
    $$('[data-event-field]', card).forEach(node => {
      const value = event[node.dataset.eventField];
      if (value != null) node.textContent = value;
      else node.closest('.event-note')?.setAttribute('hidden', '');
    });
    if (card.classList.contains('timeline-event')) {
      $('.timeline-title',card).textContent = event.name;
      const time = paragraph(event.time); time.className = 'event-time';
      $('.event-subtitle',card).after(time);
    }
    else if ($('.event-time',card)) $('.event-time',card).textContent=event.time;
    const date = document.createElement('time');
    date.className = 'card-date'; date.dateTime = event.date;
    date.textContent = new Intl.DateTimeFormat('en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:config.timezone }).format(new Date(`${event.date}T12:00:00Z`));
    $('.event-time',card)?.before(date);
    const attire = $('[data-event-field=attire]',card)?.closest('.event-note');
    if (attire) attire.classList.add('attire-note');
    if (event.note && !$('[data-event-field=note]',card)) {
      const note = paragraph(event.note); note.className = 'event-note ceremony-note'; card.append(note);
    }
  });
  $$('.venue-card,.rsvp-card').forEach(node => node.classList.add('reveal-block'));
  const days = [...new Set(config.events.map(event=>event.date))];
  days.forEach((date, index) => {
    const first = config.events.find(event=>event.date===date);
    const button = document.createElement('button'); button.type = 'button'; button.className = 'day-shortcut';
    button.dataset.day = date; button.dataset.scrollTo = `event-${first.id}`;
    const number = document.createElement('span'); number.className = 'day-number'; number.textContent = `Day ${index+1}`;
    const label = document.createElement('span'); label.textContent = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:config.timezone}).format(new Date(date+'T12:00:00Z'));
    button.append(number,label); $('#day-shortcuts').append(button);
  });

  function toast(message) {
    const node=$('#toast');
    clearTimeout(toastTimer); node.textContent = message;
    if(typeof node.showPopover==='function') {node.setAttribute('popover','manual');try{node.showPopover();}catch{}}
    else if(dialog.open) {let feedback=$('.dialog-feedback',dialog);if(!feedback){feedback=paragraph('');feedback.className='dialog-feedback';feedback.setAttribute('role','status');dialog.append(feedback);}feedback.textContent=message;}
    node.classList.add('visible');
    toastTimer = setTimeout(() => {node.classList.remove('visible');try{node.hidePopover?.();}catch{}$('.dialog-feedback',dialog)?.remove();}, 4000);
  }
  function downloadFile(filename, content, type) {
    const url = URL.createObjectURL(new Blob([content], {type}));
    const link = document.createElement('a'); link.href=url; link.download=filename;
    document.body.append(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  const dialog = $('#information-dialog');
  let dialogCloseTimer;
  function showDialog(title, nodes) {
    clearTimeout(dialogCloseTimer);
    if (!dialog.open) lastFocus = document.activeElement;
    $('#dialog-title').textContent=title; $('#dialog-content').replaceChildren(...nodes);
    dialog.scrollTop=0;
    if (!dialog.open) { dialog.showModal(); document.body.classList.add('dialog-open'); }
    requestAnimationFrame(()=>dialog.classList.add('is-open'));
  }
  function closeDialog(callback) {
    if (!dialog.open) { callback?.(); return; }
    dialog.classList.remove('is-open');
    clearTimeout(dialogCloseTimer);
    dialogCloseTimer = setTimeout(()=>{ dialog.close(); if(callback) requestAnimationFrame(callback); },motionEnabled()?180:0);
  }
  $('#close-dialog').addEventListener('click',()=>closeDialog());
  dialog.addEventListener('cancel',event=>{event.preventDefault();closeDialog();});
  dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open'); dialog.classList.remove('is-open'); lastFocus?.isConnected && lastFocus.focus({preventScroll:true});});
  dialog.addEventListener('click',event=>{
    const r=dialog.getBoundingClientRect();
    if(event.target===dialog && (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom))closeDialog();
  });
  function scrollToSection(id, updateHash=true) {
    const target=document.getElementById(id); if(!target || target.hidden)return false;
    if(!target.hasAttribute('tabindex'))target.tabIndex=-1;
    target.focus({preventScroll:true});
    target.scrollIntoView({behavior:motionEnabled()?'smooth':'instant',block:'start'});
    if(updateHash) { try { history.replaceState(null,'',`#${id}`); } catch {} }
    return true;
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-scroll-to]');
    if(button) {event.preventDefault();scrollToSection(button.dataset.scrollTo);}
  });
  window.PalaceInvitation = { config,dateLabel,eventById,toast,downloadFile,showDialog,closeDialog,paragraph,safeHttpUrl,cleanText,scrollToSection,motionEnabled,
    selectEventForRsvp(id){ document.dispatchEvent(new CustomEvent('select-rsvp-event',{detail:{id}})); }
  };

  // Asset failures keep their reserved space and never block the guest's invitation.
  $$('img').forEach(image=>{image.addEventListener('error',()=>{image.classList.add('art-unavailable');},{once:true});if(image.complete&&!image.naturalWidth)image.classList.add('art-unavailable');});
  const panelSize=matchMedia('(min-resolution: 1.5dppx)').matches?800:400;
  const panelImage=new Image(); panelImage.src=`designing/sky/responsive/door-panels-${panelSize}.webp`;
  const criticalImages=[$('.portal-frame-source'),$('.peacock-left'),$('.peacock-right'),$('.seal-whole img'),panelImage].filter(Boolean);
  const artworkReady=Promise.allSettled(criticalImages.map(image=>image.decode?image.decode():Promise.resolve()));
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function syncMotion() {
    document.body.classList.toggle('reduce-motion',!motionEnabled());
    const button=$('#motion-toggle');
    button.setAttribute('aria-pressed',String(motionEnabled()));
    button.textContent=reducedMotion.matches?'Motion reduced':'Gentle motion: '+(motionAllowed?'on':'off');
    if(!motionEnabled()) {document.body.classList.remove('motion-ready'); revealObserver?.disconnect();try{portalFlight?.finish();}catch{}}
  }
  $('#motion-toggle').addEventListener('click',()=>{
    if(reducedMotion.matches){toast('Your device is set to reduced motion.');return;}
    motionAllowed=!motionAllowed;store.set(motionKey,motionAllowed?'on':'off');syncMotion();
    toast(motionAllowed?'Gentle movement enabled.':'Gentle movement paused.');
  });
  reducedMotion.addEventListener?.('change',syncMotion);syncMotion();

  function startReveals() {
    if(!motionEnabled() || !('IntersectionObserver'in window))return;
    const nodes=$$('.reveal-block,.hero-elephant,.mandap-scene,.lamp-scene');
    nodes.forEach(node=>{if(node.getBoundingClientRect().top<innerHeight)node.classList.add('is-visible');});
    document.body.classList.add('motion-ready');revealObserver?.disconnect();
    revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}
    }),{threshold:.035,rootMargin:'0px 0px 24px 0px'});
    nodes.forEach(node=>revealObserver.observe(node));
  }
  if('IntersectionObserver'in window) {
    ambientObserver=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('motion-in-view',entry.isIntersecting)),{rootMargin:'30px'});
    $$('.canopy-art,.page-bell,.entrance-canopy,.entrance-bell,.mandap-fire,.sacred-fire-art,.closing-pond').forEach(node=>{node.dataset.ambient='';ambientObserver.observe(node);});
  }
  function placePortalInWelcome() {
    portalFlight?.cancel();portalFlight=null;
    portalStage.classList.remove('is-transferring');
    portalStage.classList.add('portal-is-welcome');
    ['left','top','width','height'].forEach(name=>portalStage.style.removeProperty(name));
    portalHome.append(portalStage);
  }
  async function enterThroughPortal() {
    const from=portalStage.getBoundingClientRect();
    const to=portalHome.getBoundingClientRect();
    // A measured handoff keeps the painted crown, feet and birds connected.
    // Only the plain column shafts stretch to the live welcome text's height.
    Object.assign(portalStage.style,{left:`${from.left}px`,top:`${from.top}px`,width:`${from.width}px`,height:`${from.height}px`});
    portalStage.classList.add('is-transferring');
    document.body.append(portalStage);
    document.body.classList.add('is-entering');
    entrance.classList.add('is-dismissed');
    portalStage.classList.add('portal-is-welcome');
    if(typeof portalStage.animate==='function' && motionEnabled()) {
      portalFlight=portalStage.animate([
        {left:`${from.left}px`,top:`${from.top}px`,width:`${from.width}px`,height:`${from.height}px`},
        {left:`${to.left}px`,top:`${to.top}px`,width:`${to.width}px`,height:`${to.height}px`}
      ],{duration:980,easing:'cubic-bezier(.24,.65,.25,1)',fill:'forwards'});
      await portalFlight.finished.catch(()=>{});
    }
    placePortalInWelcome();
  }
  async function revealInvitation({instant=false,target=null}={}) {
    if(opening)return;opening=true;
    const button=$('#open-invitation');button.disabled=true;button.setAttribute('aria-busy','true');
    $('span',button).textContent='Opening your invitation…';
    window.scrollTo({top:0,behavior:'instant'});
    try {
      if(!instant) {
        await Promise.race([Promise.allSettled([artworkReady,document.fonts?.ready]),wait(1100)]);
        document.body.classList.add('is-opening');
        if(motionEnabled()) {await wait(1350);await enterThroughPortal();}
        else placePortalInWelcome();
      } else placePortalInWelcome();
      document.body.classList.add('welcome-unveiled');
      entrance.classList.add('is-dismissed');
      if(!instant && motionEnabled())await wait(470);
    } finally {
      // Even a cancelled animation or changed viewport resolves to a complete,
      // accessible invitation, with its arch in normal document flow.
      placePortalInWelcome();
      entrance.hidden=true;main.inert=false;main.removeAttribute('aria-hidden');
      document.body.classList.remove('invitation-closed');
      document.body.classList.add('welcome-unveiled');
      hasOpened=true;dock.hidden=false;
      if(config.experience?.rememberOpening)store.set(openedKey,'yes');
      if(target)scrollToSection(target,false);else $('#couple-heading').focus({preventScroll:true});
      button.removeAttribute('aria-busy');opening=false;startReveals();updateScroll();
    }
  }
  $('#open-invitation').addEventListener('click',()=>revealInvitation());
  $('#replay-invitation').addEventListener('click',()=>{
    if(opening)return;
    stopMusic();entrance.hidden=false;entrance.classList.remove('is-dismissed');
    document.body.classList.remove('is-opening','is-entering','welcome-unveiled');document.body.classList.add('invitation-closed');
    portalStage.classList.remove('portal-is-welcome','is-transferring');
    portalOrigin.append(portalStage);
    main.inert=true;main.setAttribute('aria-hidden','true');dock.hidden=true;dock.inert=false;hasOpened=false;
    $('#open-invitation').disabled=false;$('#open-invitation span').textContent='Tap to begin the celebration';
    window.scrollTo({top:0,behavior:'instant'});$('#open-invitation').focus({preventScroll:true});
  });
  window.addEventListener('resize',()=>{try{portalFlight?.finish();}catch{}});

  let scrollScheduled=false;
  function updateScroll() {
    // On short displays, let the complete architectural base be seen before
    // the fixed controls appear once the threshold clears their position.
    const resting=hasOpened && $('#welcome-scene').getBoundingClientRect().bottom>innerHeight-dock.offsetHeight-25;
    dock.classList.toggle('is-welcome-resting',resting);dock.inert=resting||document.body.classList.contains('keyboard-open');
    const maximum=document.documentElement.scrollHeight-innerHeight;
    $('#reading-progress').style.transform=`scaleX(${maximum>0?Math.min(1,Math.max(0,scrollY/maximum)):0})`;
    const anchor=innerHeight*.38;
    let active='events';
    if($('#venue').getBoundingClientRect().top<=anchor)active='venue';
    if($('#rsvp').getBoundingClientRect().top<=anchor)active='rsvp';
    ['events','venue','rsvp'].forEach(name=>{
      const node=$(`#nav-${name}`);if(active===name)node.setAttribute('aria-current','location');else node.removeAttribute('aria-current');
    });
    let activeDate=days[0];
    $$('.event-card').forEach(card=>{if(card.getBoundingClientRect().top<=anchor)activeDate=eventById(card.dataset.event)?.date;});
    $$('.day-shortcut').forEach(node=>{if(node.dataset.day===activeDate)node.setAttribute('aria-current','date');else node.removeAttribute('aria-current');});
    scrollScheduled=false;
  }
  window.addEventListener('scroll',()=>{if(!scrollScheduled){scrollScheduled=true;requestAnimationFrame(updateScroll);}},{passive:true});
  window.addEventListener('resize',()=>requestAnimationFrame(updateScroll),{passive:true});
  function updateKeyboard() {
    const editing=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
    const compressed=window.visualViewport && innerHeight-window.visualViewport.height>140;
    const keyboardOpen=Boolean(editing&&compressed);
    document.body.classList.toggle('keyboard-open',keyboardOpen);dock.inert=keyboardOpen||dock.classList.contains('is-welcome-resting');
  }
  window.visualViewport?.addEventListener('resize',updateKeyboard,{passive:true});
  document.addEventListener('focusin',updateKeyboard);document.addEventListener('focusout',()=>setTimeout(updateKeyboard,100));

  function updateCelebrationState() {
    const now=Date.now();
    const events=config.events.filter(event=>Number.isFinite(Date.parse(event.startsAt))).sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt));
    const current=events.find(event=>Date.parse(event.startsAt)<=now && Date.parse(event.endsAt)>now);
    const next=current || events.find(event=>Date.parse(event.startsAt)>now);
    const line=$('#next-celebration');
    line.hidden=!events.length;
    line.textContent=next?`${current?'Celebrating now':'Next gathering'} · ${next.name} · ${dateLabel(next.date,true)}, ${next.time}`:'Thank you for being part of our celebration.';
    const countdown=$('#countdown');
    if(!config.showCountdown){countdown.hidden=true;return;}
    const seconds=Math.floor((Date.parse(config.ceremonyStart)-now)/1000);
    countdown.hidden=!Number.isFinite(seconds);
    if(!Number.isFinite(seconds))return;
    if(seconds<=0){countdown.replaceChildren(paragraph(next?'Our celebration is here':'A lifetime of memories, together.'));countdown.classList.add('countdown-arrived');return;}
    if(!$('.countdown-value',countdown)) {
      countdown.replaceChildren();
      ['Days','Hours','Minutes'].forEach(label=>{
        const unit=document.createElement('div');unit.className='countdown-unit';
        const value=document.createElement('span');value.className='countdown-value';
        const caption=document.createElement('span');caption.className='countdown-label';caption.textContent=label;
        unit.append(value,caption);countdown.append(unit);
      });
    }
    const values=[Math.floor(seconds/86400),Math.floor(seconds%86400/3600),Math.floor(seconds%3600/60)];
    $$('.countdown-value',countdown).forEach((node,index)=>node.textContent=String(values[index]).padStart(2,'0'));
  }
  function syncCountdown(){clearInterval(countdownTimer);if(!document.hidden&&countdownVisible){updateCelebrationState();countdownTimer=setInterval(updateCelebrationState,60000);}}
  if('IntersectionObserver'in window){new IntersectionObserver(entries=>{countdownVisible=entries.some(entry=>entry.isIntersecting);syncCountdown();}).observe($('#welcome'));}
  else {countdownVisible=true;syncCountdown();}
  updateCelebrationState();

  // Every scheduled note is owned and stopped: repeated toggles cannot stack melodies.
  let audioContext,musicMaster,musicTimer,musicOn=false,musicStarting=false,musicGeneration=0;
  const oscillators=new Set();
  function pluck(frequency,when,duration=4.5,gain=.14) {
    const oscillator=audioContext.createOscillator(),envelope=audioContext.createGain();
    oscillator.type='sine';oscillator.frequency.value=frequency;
    envelope.gain.setValueAtTime(0,when);envelope.gain.linearRampToValueAtTime(gain,when+.035);envelope.gain.exponentialRampToValueAtTime(.0001,when+duration);
    oscillator.connect(envelope);envelope.connect(musicMaster);oscillators.add(oscillator);
    oscillator.onended=()=>{oscillators.delete(oscillator);oscillator.disconnect();envelope.disconnect();};
    oscillator.start(when);oscillator.stop(when+duration+.1);
  }
  function scheduleMusic(generation) {
    if(!musicOn||generation!==musicGeneration)return;
    const now=audioContext.currentTime+.1;
    [261.63,329.63,392,523.25,440,392,329.63,293.66,261.63,392,329.63,293.66].forEach((frequency,index)=>{
      pluck(frequency,now+index*.78,4,.12);if(index%4===0)pluck(frequency/2,now+index*.78,5.5,.09);
    });
    musicTimer=setTimeout(()=>scheduleMusic(generation),9360);
  }
  async function startMusic() {
    if(musicOn||musicStarting)return;
    musicStarting=true;const generation=++musicGeneration;
    try {
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio){toast('Music is not supported by this browser.');return;}
      audioContext ||= new Audio();
      if(!musicMaster){musicMaster=audioContext.createGain();musicMaster.gain.value=0;musicMaster.connect(audioContext.destination);}
      await audioContext.resume();
      if(generation!==musicGeneration)return;
      musicOn=true;musicMaster.gain.cancelScheduledValues(audioContext.currentTime);musicMaster.gain.setTargetAtTime(.23,audioContext.currentTime,.22);
      $('#music-toggle').setAttribute('aria-pressed','true');$('#music-toggle').setAttribute('aria-label','Pause gentle instrumental music');$('#music-label').textContent='Music on';scheduleMusic(generation);
    }catch{toast('Tap again to enable music.');}finally{musicStarting=false;}
  }
  function stopMusic() {
    musicOn=false;musicGeneration++;clearTimeout(musicTimer);
    if(audioContext&&musicMaster){musicMaster.gain.cancelScheduledValues(audioContext.currentTime);musicMaster.gain.setTargetAtTime(0,audioContext.currentTime,.03);}
    for(const source of oscillators){try{source.stop();}catch{}}
    oscillators.clear();$('#music-toggle').setAttribute('aria-pressed','false');$('#music-toggle').setAttribute('aria-label','Play gentle instrumental music');$('#music-label').textContent='Music off';
  }
  $('#music-toggle').addEventListener('click',()=>musicOn||musicStarting?stopMusic():startMusic());
  document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('page-sleeping',document.hidden);if(document.hidden)stopMusic();syncCountdown();});
  window.addEventListener('pagehide',()=>{stopMusic();clearInterval(countdownTimer);});
  window.addEventListener('pageshow',()=>syncCountdown());
  window.addEventListener('hashchange',()=>{const target=decodeURIComponent(location.hash.slice(1));if(hasOpened)scrollToSection(target,false);});
  let initialTarget='';try{initialTarget=decodeURIComponent(location.hash.slice(1));}catch{}
  const forceReplay=new URLSearchParams(location.search).has('replay');
  if(!forceReplay && ((initialTarget&&document.getElementById(initialTarget)) || (config.experience?.rememberOpening && store.get(openedKey)==='yes'))){revealInvitation({instant:true,target:initialTarget});}
})();
