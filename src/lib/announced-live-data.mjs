const eventId='c61ba328-aecb-5529-8708-9eb15e6caafd', occurrenceId='480b6070-654f-5b2e-8247-3c11fcbc9559';
const title='Asterism', date='2027-01-10', status='scheduled';
const artist={entityId:'81a01233-230e-50a8-a309-11275c794cd0',name:'ヰ世界情緒'};
const cast={...artist,scope:'event',role:'performer',castStatus:'confirmed_present',provesParticipationInEverySong:false};

export const ASTERISM_ARTWORK={eventId,title,officialDate:date,
 imageUrl:'https://kamitsubaki.jp/wp-content/uploads/2026/12/event_20261209_115830_12275-1400x788.jpg',
 sourceUrl:'https://kamitsubaki.jp/event/2027/01/10/12275/'};

// Treat the official announcement as a scheduled show in the read model.
// It is superseded by a saved matching show; no performances are inferred.
export function withAnnouncedLives(model){
 if(model.events.has(eventId)||model.directories.event.some(item=>
  item.firstOfficialDate===date&&/^(?:ヰ世界情緒\s*Acoustic Live\s*)?[「『]?Asterism[」』]?$/i.test(item.title?.trim()??'')))return model;
 const directory={eventId,title,status,eventKind:'one_man',firstOfficialDate:date,lastOfficialDate:date,occurrenceCount:1,programItemCount:0};
 const event={detail:{eventId,title,status,eventKind:'one_man',eventCast:[cast]},occurrences:[{
  occurrenceId,officialDate:date,doorsAt:date+'T18:30:00+09:00',startsAt:date+'T19:00:00+09:00',timezone:'Asia/Tokyo',
  status,venueName:'都内某所',programItemCount:0,occurrenceCast:[],distributions:[{
   provider:'YouTube',officiality:'official',url:'https://www.youtube.com/live/_o8CBcPuJ5g',startsAt:date+'T19:00:00+09:00'}]}],programs:[],
  filterMetadata:{format:'one_man',billingArtists:[artist],officialBillingLabel:'ヰ世界情緒 Acoustic Live'}};
 return {...model,directories:{...model.directories,event:[...model.directories.event,directory]},events:new Map([...model.events,[eventId,event]])};
}

// Confirmed by the event's official recap and the Z-aN schedule. Add only to
// this recorded occurrence; event cast is not a claim about any one song.
const rebirthId='79744844-4e1f-58a3-93f8-1d8e85cbb8eb', rebirthOccurrence='249eefb4-5d72-5504-8d20-b318b5b2c569';
const rebirthGuests=[
 {entityId:'b8307e06-2046-5415-a1f7-0b892dd41041',name:'春猿火'},
 {entityId:'36129afb-1fe8-5255-958e-b090e17c7905',name:'花譜'},
 {entityId:'ae41fa12-3b09-52c0-bc08-1d9218492391',name:'理芽'},
 {entityId:'9ab42d1f-671c-57c5-a5ce-b5bd4303232c',name:'幸祜'}];

// B134: the organiser names Hall 406 for MUSIC FEST. Its advertised
// start time covers the whole festival programme, not this artist's slot.
const singaporeId='9691c2de-85dc-55cd-9282-4f64faec7d49';
function withReviewedSingapore(model){
 const event=model.events.get(singaporeId),title='Anime Festival Asia Singapore 2026',date='2026-11-28';
 if(event?.detail.title!==title||!['scheduled','completed'].includes(event.detail.status))return model;
 const sessions=event.occurrences.filter(o=>o.officialDate===date);
 if(sessions.length!==1||!['scheduled','completed'].includes(sessions[0].status))return model;
 const session=sessions[0],venue=session.venueName?.trim();
 const venueName=!venue||/^suntec singapore(?: convention (?:and|&) exhibition cent(?:er|re))?$/i.test(venue)?'Suntec Singapore Hall 406':session.venueName;
 if(event.detail.status==='completed'&&session.status==='completed'&&venueName===session.venueName)return model;
 const status='completed',eventStatus=event.occurrences.length===1?status:event.detail.status;
 const next={...event,detail:{...event.detail,status:eventStatus},
  occurrences:event.occurrences.map(o=>o===session?{...o,status,venueName}:o),
  programs:event.programs.map(p=>p.occurrenceId===session.occurrenceId?{...p,pages:p.pages.map(page=>({...page,eventStatus,occurrenceStatus:status}))}:p)};
 return {...model,events:new Map(model.events).set(singaporeId,next),
  directories:{...model.directories,event:model.directories.event.map(r=>r.eventId===singaporeId?{...r,status:eventStatus}:r)}};
}

// B136: use the official concert billing and parent venue. The exhibition
// hall numbers and the festival's doors are not the artist's stage metadata.
const indonesiaId='867196af-3599-5b59-86da-f62540b079ef';
function withReviewedIndonesia(model){
 const event=model.events.get(indonesiaId);
 if(event?.detail.title!=='Anime Festival Asia Indonesia 2026'||event.detail.status!=='completed')return model;
 const sessions=event.occurrences.filter(o=>o.officialDate==='2026-08-15');
 if(sessions.length!==1||sessions[0].status!=='completed')return model;
 const session=sessions[0],venue=session.venueName?.trim();
 const venueName=!venue||/^indonesia convention exhibition(?: \(ice\))?$/i.test(venue)?'Indonesia Convention Exhibition (ICE), BSD City':session.venueName;
 const metadata=event.filterMetadata??{},officialBillingLabel=metadata.officialBillingLabel?.trim()?metadata.officialBillingLabel:'AFAID26 Music Fest';
 if(venueName===session.venueName&&officialBillingLabel===metadata.officialBillingLabel)return model;
 const next={...event,occurrences:event.occurrences.map(o=>o===session?{...o,venueName}:o),
  filterMetadata:{...metadata,officialBillingLabel}};
 return {...model,events:new Map(model.events).set(indonesiaId,next)};
}

// B137: the event operator confirms local date, time and hall. The show
// report confirms these guests at the event, not on every performance.
const hongKongId='10eb73e1-82b6-5dd5-a9c4-980282299297';
function withReviewedHongKong(model){
 const event=model.events.get(hongKongId),date='2026-05-30';
 if(event?.detail.title!=='花譜 ONE-MAN LIVE「宿聲」 in Hong Kong'||event.detail.status!=='completed')return model;
 const sessions=event.occurrences.filter(o=>o.officialDate===date);
 if(sessions.length!==1||sessions[0].status!=='completed')return model;
 const session=sessions[0],metadata=event.filterMetadata??{},cast=metadata.castAdditions??[];
 const known=new Set([...(event.detail.eventCast??[]),...(session.occurrenceCast??[]),...cast].filter(c=>c.role==='performer'&&c.castStatus==='confirmed_present').map(c=>c.entityId));
 const additions=[rebirthGuests[1],rebirthGuests[2],artist].filter(p=>!known.has(p.entityId))
  .map(p=>({...p,scope:'event',role:'performer',castStatus:'confirmed_present',provesParticipationInEverySong:false}));
 const venue=session.venueName?.trim();
 const venueName=!venue||/^AsiaWorld-Expo$/i.test(venue)?'AsiaWorld-Expo, Hall 10':session.venueName;
 const next={...event,occurrences:event.occurrences.map(o=>o===session?{...o,venueName,
  startsAt:o.startsAt||date+'T20:00:00+08:00',timezone:o.timezone||'Asia/Hong_Kong'}:o),
  filterMetadata:{...metadata,castAdditions:[...cast,...additions]}};
 return {...model,events:new Map(model.events).set(hongKongId,next)};
}

export function withReviewedLives(base){
 const model=withReviewedHongKong(withReviewedIndonesia(withReviewedSingapore(withAnnouncedLives(base)))),event=model.events.get(rebirthId);
 if(event?.detail.title!=='Anima Re:birth'||event.detail.status!=='completed')return model;
 const occurrence=event.occurrences.find(o=>o.occurrenceId===rebirthOccurrence&&o.officialDate==='2026-05-02');
 if(!occurrence)return model;
 const metadata=event.filterMetadata??{},current=metadata.castAdditions??[];
 const known=new Set([...(event.detail.eventCast??[]),...(occurrence.occurrenceCast??[]),...current]
  .filter(c=>c.role==='performer').map(c=>c.entityId));
 const additions=[artist,...rebirthGuests].filter(p=>!known.has(p.entityId))
  .map(p=>({...p,scope:'event',role:'performer',castStatus:'confirmed_present',provesParticipationInEverySong:false}));
 const occurrences=event.occurrences.map(o=>o===occurrence?{...o,
  venueName:o.venueName||'Zepp Haneda (TOKYO)',doorsAt:o.doorsAt||'2026-05-02T17:00:00+09:00',
  startsAt:o.startsAt||'2026-05-02T18:00:00+09:00',timezone:o.timezone||'Asia/Tokyo'}:o);
 const next={...event,occurrences,filterMetadata:{...metadata,
  officialBillingLabel:metadata.officialBillingLabel??'ヰ世界情緒 2DAYS LIVE DAY-2',castAdditions:[...current,...additions]}};
 return {...model,events:new Map(model.events).set(rebirthId,next)};
}
