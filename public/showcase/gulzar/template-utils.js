/* Portable helpers, also available through require() for validation. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.InvitationUtils=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const escape=value=>String(value??'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
 function utcStamp(value){const date=new Date(value);if(Number.isNaN(date.valueOf()))throw new Error('Invalid calendar date');return date.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');}
 function foldLine(line){const out=[];let part='',length=0;for(const char of line){const size=new TextEncoder().encode(char).length;if(length+size>74){out.push(part);part=' ';length=1;}part+=char;length+=size;}out.push(part);return out.join('\r\n');}
 function resolveVenue(event,config){const base=config.venue||{},override=event?.venue&&typeof event.venue==='object'?event.venue:{},venue={...base,...override};const changed=['name','city','address'].some(key=>Object.prototype.hasOwnProperty.call(override,key)&&String(override[key]??'').trim()!==String(base[key]??'').trim());if(changed&&!Object.prototype.hasOwnProperty.call(override,'mapUrl'))venue.mapUrl='';return venue;}
 function calendar(event,config,created=new Date()){
  if(new Date(event.end)<=new Date(event.start))throw new Error('Calendar end must follow start');
  const names=config.couple.first+' & '+config.couple.second;
  const venue=resolveVenue(event,config);
  const place=[event.area,venue.name,venue.address,String(venue.address||'').toLowerCase().includes(String(venue.city||'').toLowerCase())?'':venue.city].filter(Boolean).join(', ');
  const identity=String(config.invitationId??'').trim()||JSON.stringify([config.couple.first,config.couple.second,config.couple.firstFamily,config.couple.secondFamily,config.weddingDate,config.venue.name,config.venue.city]);
  const uid=encodeURIComponent(identity)+'--'+encodeURIComponent(String(event.id))+'@gulzar.example';
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Gulzar//Wedding Invitation//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','UID:'+escape(uid),'DTSTAMP:'+utcStamp(created),'DTSTART:'+utcStamp(event.start),'DTEND:'+utcStamp(event.end),'SUMMARY:'+escape(names+' · '+event.title),'LOCATION:'+escape(place),'DESCRIPTION:'+escape(event.description+'\n'+config.closing),'STATUS:CONFIRMED','TRANSP:OPAQUE','END:VEVENT','END:VCALENDAR'];
  return lines.map(foldLine).join('\r\n')+'\r\n';
 }
 function countdown(target,now=Date.now()){const time=new Date(target).valueOf();if(!Number.isFinite(time))return{days:0,hours:0,minutes:0,complete:true};const r=Math.max(0,time-now);return{days:Math.floor(r/86400000),hours:Math.floor(r/3600000)%24,minutes:Math.floor(r/60000)%60,complete:r===0};}
 function responseText(response,config){const lines=['Wedding RSVP · '+config.couple.first+' & '+config.couple.second,'','Name: '+response.name,'Attendance: '+(response.attendance==='yes'?'Joyfully accept':'Regretfully decline')];if(response.attendance==='yes'){lines.push('Guests: '+response.guests);lines.push('Celebrations: '+config.events.filter(e=>response.events.includes(e.id)).map(e=>e.title).join(', '));}if(response.message)lines.push('','Message: '+response.message);lines.push('','With love');return lines.join('\n');}
 function safeWebUrl(value){try{const url=new URL(value);return['https:','http:'].includes(url.protocol)?url.href:null;}catch{return null;}}
 return{calendar,countdown,responseText,utcStamp,safeWebUrl,resolveVenue};
});
