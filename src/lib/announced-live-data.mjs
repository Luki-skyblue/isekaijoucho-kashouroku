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
