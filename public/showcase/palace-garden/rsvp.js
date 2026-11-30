/* Guest replies: draft -> review -> explicit send or prepared share. */
(() => {
  'use strict';
  const api=window.PalaceInvitation;
  if(!api)return;
  const {config,dateLabel,eventById,toast,downloadFile,showDialog,paragraph,safeHttpUrl,cleanText,scrollToSection}=api;
  const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
  const form=$('#rsvp-form'),guestInput=$('#guest-count');
  const storageKey=`palace-garden-rsvp:${config.couple.first}:${config.couple.last}:${config.weddingDate}`;
  const maxGuests=Math.max(1,Math.floor(Number(config.rsvp.maxGuests)||10));
  let saveTimer,lastReply=null,pendingReply=null,busy=false,submissionId=null,lastSignature='',lastStoredState='draft',formDirty=false;
  const hasEndpoint=Boolean(config.rsvp.endpoint);
  const attendance=()=>$('input[name=attendance]:checked',form)?.value||'';
  const selectedEvents=()=>$$('input[name=events]:checked',form).map(node=>node.value);
  const closed=()=>config.rsvp.closesAt && Number.isFinite(Date.parse(config.rsvp.closesAt)) && Date.now()>Date.parse(config.rsvp.closesAt);
  const nextAction=hasEndpoint?'Send RSVP':'Prepare my reply';
  $('#confirm-rsvp').textContent=nextAction;
  $('#rsvp-delivery-note').textContent=hasEndpoint?'A little note for our hosts. Review your details before sending.':'Prepare your reply here, then share it with the family.';
  $('#review-explanation').textContent=hasEndpoint?'When everything looks right, send your reply to the hosts.':'Next, we will prepare a message for you to share with the family. Nothing is sent automatically.';
  guestInput.max=String(maxGuests);
  $('#guest-count-hint').textContent=`Including you · up to ${maxGuests} guests`;
  function make(tag,className,text) {const node=document.createElement(tag);if(className)node.className=className;if(text!=null)node.textContent=text;return node;}
  function setDraftStatus(text){if($('#draft-status').textContent!==text)$('#draft-status').textContent=text;}
  function normalizeGuests(announce=false) {
    guestInput.value=String(Math.max(1,Math.min(maxGuests,parseInt(guestInput.value,10)||1)));
    $('#guest-minus').disabled=Number(guestInput.value)<=1;
    $('#guest-plus').disabled=Number(guestInput.value)>=maxGuests;
    if(announce)setDraftStatus(`${guestInput.value} guest${Number(guestInput.value)===1?'':'s'}, including you.`);
  }
  $('#guest-minus').addEventListener('click',()=>{guestInput.value=Number(guestInput.value)-1;normalizeGuests(true);queueSave();});
  $('#guest-plus').addEventListener('click',()=>{guestInput.value=Number(guestInput.value)+1;normalizeGuests(true);queueSave();});
  guestInput.addEventListener('change',()=>normalizeGuests());
  config.events.forEach(event=>{
    const label=make('label','event-choice');
    const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.name='events';checkbox.value=event.id;
    const text=make('span','event-choice-copy');text.append(make('span','',event.name),make('small','',`${dateLabel(event.date,true)} · ${event.time}`));
    label.append(checkbox,text);$('#events-options').append(label);
  });
  const days=[...new Set(config.events.map(event=>event.date))];
  function selectionButton(label,filter) {
    const button=make('button','selection-shortcut',label);button.type='button';
    button.dataset.selection=filter||'all';button.setAttribute('aria-pressed','false');
    button.addEventListener('click',()=>{
      const choices=$$('input[name=events]',form).filter(node=>!filter || eventById(node.value)?.date===filter);
      const check=!choices.every(node=>node.checked);choices.forEach(node=>node.checked=check);updateEventSummary();queueSave();
    });$('#event-selection-tools').append(button);
  }
  selectionButton('All celebrations');
  days.forEach(date=>selectionButton(new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:config.timezone}).format(new Date(date+'T12:00:00Z')),date));
  const clearEvents=make('button','selection-clear','Clear');clearEvents.type='button';
  clearEvents.addEventListener('click',()=>{$$('input[name=events]',form).forEach(node=>node.checked=false);updateEventSummary();queueSave();});$('#event-selection-tools').append(clearEvents);
  function updateEventSummary() {
    const ids=selectedEvents();
    $('#selected-events-label').textContent=!ids.length?'Choose your celebrations':ids.length===config.events.length?'All celebrations':`${ids.length} celebration${ids.length===1?'':'s'} selected`;
    if(ids.length){$('#events-error').hidden=true;$('#events-picker summary').removeAttribute('aria-invalid');}
    $$('.selection-shortcut').forEach(button=>{
      const choices=config.events.filter(event=>button.dataset.selection==='all'||event.date===button.dataset.selection);
      button.setAttribute('aria-pressed',String(choices.length>0&&choices.every(event=>ids.includes(event.id))));
    });
    const chips=$('#selected-event-chips');chips.replaceChildren();
    ids.slice(0,3).forEach(id=>{
      const button=make('button','selected-event-chip',`${eventById(id)?.name} ×`);button.type='button';button.setAttribute('aria-label',`Remove ${eventById(id)?.name} from your reply`);
      button.addEventListener('click',()=>{const input=$$('input[name=events]',form).find(node=>node.value===id);input.checked=false;updateEventSummary();queueSave();});chips.append(button);
    });
    if(ids.length>3){const more=make('button','selected-event-chip',`+${ids.length-3} more`);more.type='button';more.addEventListener('click',()=>{$('#events-picker').open=true;$('#events-picker summary').focus();});chips.append(more);}
  }
  function updateAttendance() {
    const accepted=attendance()==='yes';$('#attending-fields').hidden=!accepted;
    $$('input,textarea,button', $('#attending-fields')).forEach(node=>node.disabled=!accepted);
    if(accepted)normalizeGuests();else $('#events-error').hidden=true;
  }
  function collectReply() {
    const yes=attendance()==='yes';
    return {guestName:cleanText($('#guest-name').value),attendance:attendance(),guestCount:yes?Number(guestInput.value):0,
      events:yes?selectedEvents():[],dietary:yes?cleanText($('#dietary').value):'',weddingDate:config.weddingDate,couple:`${config.couple.first} & ${config.couple.last}`};
  }
  function saveDraft(state='draft',reply=collectReply()) {
    if(!reply.guestName&&!reply.attendance&&!reply.events.length)return false;
    try {localStorage.setItem(storageKey,JSON.stringify({version:2,state,reply,savedAt:new Date().toISOString()}));lastStoredState=state;setDraftStatus('Draft saved on this device.');return true;}
    catch{setDraftStatus('Your browser cannot save a draft. You can still prepare and share your reply.');return false;}
  }
  function queueSave() {formDirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(()=>saveDraft('draft'),550);}
  form.addEventListener('input',queueSave);
  form.addEventListener('change',()=>{updateAttendance();updateEventSummary();queueSave();});
  function restoreDraft() {
    try {
      const stored=JSON.parse(localStorage.getItem(storageKey)),reply=stored?.reply||stored;
      if(!reply || typeof reply.guestName!=='string')return;
      $('#guest-name').value=reply.guestName.slice(0,120);
      const radio=$$('input[name=attendance]',form).find(node=>node.value===reply.attendance);if(radio)radio.checked=true;
      guestInput.value=reply.guestCount||1;$('#dietary').value=String(reply.dietary||'').slice(0,400);
      $$('input[name=events]',form).forEach(node=>node.checked=Array.isArray(reply.events)&&reply.events.includes(node.value));
      lastStoredState=stored.state||'prepared';
      $('#draft-notice').hidden=false;
      $('#draft-message').textContent=lastStoredState==='sent'?'Your previously sent reply is restored. You can review it before sending an update.':'Your saved draft is restored on this device.';
    }catch{}
  }
  restoreDraft();normalizeGuests();updateAttendance();updateEventSummary();
  $('#clear-draft').addEventListener('click',()=>{
    clearTimeout(saveTimer);try{localStorage.removeItem(storageKey);}catch{}
    form.reset();lastReply=null;pendingReply=null;lastStoredState='draft';lastSignature='';submissionId=null;formDirty=false;
    $('#draft-notice').hidden=true;$('#rsvp-review').hidden=true;$('#rsvp-confirmation').hidden=true;form.hidden=false;
    $('#name-error').hidden=true;$('#guest-name').setCustomValidity('');$('#guest-name').removeAttribute('aria-invalid');$('#events-error').hidden=true;
    updateAttendance();updateEventSummary();normalizeGuests();setDraftStatus('Draft cleared from this device.');if(closed())showClosedState();else $('#guest-name').focus();
  });
  window.addEventListener('pagehide',()=>{clearTimeout(saveTimer);if(!form.hidden)saveDraft(formDirty?'draft':lastStoredState);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!form.hidden){clearTimeout(saveTimer);saveDraft(formDirty?'draft':lastStoredState);}});
  function populateSummary(element,reply) {
    element.replaceChildren();
    const rows=[['Your name',reply.guestName],['Your reply',reply.attendance==='yes'?'Joyfully accepting':'With love, declining']];
    if(reply.attendance==='yes') {
      rows.push(['Guests',`${reply.guestCount}, including you`]);
      rows.push(['Celebrations',reply.events.map(id=>{const e=eventById(id);return e?`${e.name} · ${dateLabel(e.date,true)}`:'';}).filter(Boolean).join('\n')]);
      if(reply.dietary)rows.push(['Dietary note',reply.dietary]);
    }
    rows.forEach(([label,value])=>element.append(make('dt','',label),make('dd','',value)));
  }
  function focusPanel(panel) {panel.focus({preventScroll:true});panel.scrollIntoView({behavior:api.motionEnabled()?'smooth':'instant',block:'start'});}
  function validForm() {
    const name=cleanText($('#guest-name').value),input=$('#guest-name');
    input.setCustomValidity(name.length<2?'Please enter your full name.':'');
    $('#name-error').textContent=name.length<2?'Please enter your full name.':'';$('#name-error').hidden=name.length>=2;
    if(name.length<2)input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid');
    if(!form.reportValidity())return false;
    normalizeGuests();
    if(attendance()==='yes'&&!selectedEvents().length){$('#events-error').hidden=false;$('#events-picker').open=true;$('#events-picker summary').setAttribute('aria-invalid','true');$('#events-picker summary').focus();return false;}
    return true;
  }
  $('#guest-name').addEventListener('input',()=>{$('#guest-name').setCustomValidity('');$('#guest-name').removeAttribute('aria-invalid');$('#name-error').hidden=true;});
  function showClosedState() {
    form.hidden=true;$('#rsvp-review').hidden=true;$('#rsvp-confirmation').hidden=true;
    let panel=$('#rsvp-closed');
    if(!panel){panel=make('div','rsvp-closed');panel.id='rsvp-closed';panel.append(paragraph('The online reply window has closed. Please contact the family if your plans have changed.'));const button=make('button','button button-outline','Contact family');button.type='button';button.addEventListener('click',()=>$('#contact-family').click());panel.append(button);$('.rsvp-card').append(panel);}
  }
  if(closed())showClosedState();
  form.addEventListener('submit',event=>{
    event.preventDefault();if(closed()){showClosedState();return;}if(!validForm())return;
    pendingReply=collectReply();clearTimeout(saveTimer);saveDraft('draft',pendingReply);
    const signature=JSON.stringify(pendingReply);
    if(signature!==lastSignature){submissionId=globalThis.crypto?.randomUUID?.()||`reply-${Date.now()}-${Math.random().toString(36).slice(2)}`;lastSignature=signature;}
    populateSummary($('#review-summary'),pendingReply);form.hidden=true;$('#rsvp-review').hidden=false;
    $('#confirm-rsvp').textContent=nextAction;
    $('#review-status').textContent='';$('#reply-recovery').hidden=true;focusPanel($('#rsvp-review'));
  });
  function editReply() {
    if(busy)return;
    $('#rsvp-review').hidden=true;$('#rsvp-confirmation').hidden=true;form.hidden=false;$('#guest-name').focus({preventScroll:true});form.scrollIntoView({behavior:api.motionEnabled()?'smooth':'instant',block:'start'});
  }
  $('#edit-review').addEventListener('click',editReply);$('#edit-rsvp').addEventListener('click',editReply);
  function completeReply(reply,submitted) {
    lastReply=reply;formDirty=false;const saved=saveDraft(submitted?'sent':'prepared',reply);
    $('#rsvp-review').hidden=true;form.hidden=true;$('#rsvp-confirmation').hidden=false;
    $('#confirmation-heading').textContent=submitted?'Thank you for your reply':'Your reply is ready';
    $('#confirmation-copy').textContent=submitted?'Your RSVP has been received. Thank you for sharing your plans with us.':`${saved?'Your reply is saved on this device. ':''}Share it with the family to complete your RSVP.`;
    populateSummary($('#confirmation-summary'),reply);$('#confirmation-actions').hidden=submitted;focusPanel($('#rsvp-confirmation'));
  }
  async function finishReply(forcePrepared=false) {
    if(busy||!pendingReply)return;if(closed()){showClosedState();return;}
    busy=true;const button=$('#confirm-rsvp');button.disabled=true;button.setAttribute('aria-busy','true');$('#edit-review').disabled=true;$('#clear-draft').disabled=true;
    $('#rsvp-review').setAttribute('aria-busy','true');$('#review-status').textContent='';$('#reply-recovery').hidden=true;
    const reply={...pendingReply,submittedAt:new Date().toISOString(),submissionId};
    try {
      let submitted=false;
      if(hasEndpoint&&!forcePrepared) {
        button.textContent='Sending your reply…';const endpoint=safeHttpUrl(config.rsvp.endpoint);
        if(!endpoint||!endpoint.startsWith('https://'))throw new Error('service');
        const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
        let response;try{response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(reply),signal:controller.signal});}finally{clearTimeout(timer);}
        if(!response.ok)throw new Error('response');
        if(response.headers.get('content-type')?.includes('application/json')){
          const result=await response.json();if(result?.success===false||result?.accepted===false)throw new Error('response');
        }
        submitted=true;
      }else button.textContent='Preparing your reply…';
      completeReply(reply,submitted);
    }catch(error){
      saveDraft('draft',pendingReply);
      $('#review-status').textContent=error.name==='AbortError'?'The service took too long to respond. We could not confirm receipt. Your details are kept here; retry or prepare a message to share.':'We could not confirm that your reply was received. Your details are kept here. Retry, or prepare a message to share with the family.';
      $('#reply-recovery').hidden=false;button.textContent='Retry sending';
    }finally{
      busy=false;button.disabled=false;button.removeAttribute('aria-busy');$('#edit-review').disabled=false;$('#clear-draft').disabled=false;$('#rsvp-review').removeAttribute('aria-busy');
      if(!$('#review-status').textContent)button.textContent=nextAction;
    }
  }
  $('#confirm-rsvp').addEventListener('click',()=>finishReply());$('#prepare-fallback').addEventListener('click',()=>finishReply(true));
  const replyText=reply=>[
    `RSVP for ${config.couple.first} & ${config.couple.last}`,`Name: ${reply.guestName}`,reply.attendance==='yes'?'Joyfully accepting':'With love, declining',
    ...(reply.attendance==='yes'?[`Guests: ${reply.guestCount} (including me)`,`Celebrations: ${reply.events.map(id=>eventById(id)?.name).filter(Boolean).join(', ')}`,...(reply.dietary?[`Dietary requirements: ${reply.dietary}`]:[])]:[]),`Wedding: ${dateLabel(config.weddingDate)}`
  ].join('\n');
  $('#share-rsvp').addEventListener('click',async()=>{
    if(!lastReply)return;const text=replyText(lastReply),recipient=String(config.rsvp.whatsappNumber||'').replace(/\D/g,'');
    if(recipient){window.open(`https://wa.me/${recipient}?text=${encodeURIComponent(text)}`,'_blank','noopener,noreferrer');return;}
    if(navigator.share){try{await navigator.share({title:`Wedding RSVP — ${lastReply.guestName}`,text});return;}catch(error){if(error.name==='AbortError')return;}}
    const pre=make('p','selectable-reply',text);const link=make('a','button','Choose a family contact in WhatsApp');link.href=`https://wa.me/?text=${encodeURIComponent(text)}`;link.target='_blank';link.rel='noopener noreferrer';
    showDialog('Share your reply',[paragraph('Choose the family member who invited you, then send your prepared message.'),pre,link]);
  });
  $('#copy-rsvp').addEventListener('click',async()=>{
    if(!lastReply)return;
    try{await navigator.clipboard.writeText(replyText(lastReply));toast('Reply copied. Send it to the family to complete your RSVP.');}
    catch{const p=make('p','selectable-reply',replyText(lastReply));showDialog('Your reply',[paragraph('Select and copy your reply below.'),p]);}
  });
  $('#download-rsvp').addEventListener('click',()=>{if(lastReply){downloadFile('wedding-rsvp.txt',replyText(lastReply),'text/plain;charset=utf-8');toast('Reply downloaded. Share it with the family.');}});
  document.addEventListener('select-rsvp-event',event=>{
    if(busy){toast('Please wait while we confirm your reply.');return;}
    if(closed()){scrollToSection('rsvp');toast('Please contact the family to update your plans.');return;}
    const selected=eventById(event.detail.id);if(!selected)return;
    $('#rsvp-review').hidden=true;$('#rsvp-confirmation').hidden=true;form.hidden=false;
    $('input[name=attendance][value=yes]',form).checked=true;
    const checkbox=$$('input[name=events]',form).find(node=>node.value===selected.id);if(checkbox)checkbox.checked=true;
    updateAttendance();updateEventSummary();queueSave();scrollToSection('rsvp');toast(`${selected.name} added to your reply.`);
  });
  api.rsvp={collectReply,replyText};
})();
