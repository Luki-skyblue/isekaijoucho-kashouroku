import data from './catalog-junshin-announcement.json' with {type:'json'};
import {artworkEntryMatches,rankArtworkCandidates} from './catalog-artwork.mjs';

export const JUNSHIN_ID=data.id;
export function catalogToday(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
const announcedOn='2026-12-09';
const editions=data.editions.map(e=>({...e,editionId:e.key,kind:'physical',mediaLabel:'CD',releaseDate:data.releaseDate,
 inclusionLabels:e.bonus?['ヰ世界音声記録（Mカード）：'+e.bonus]:[]}));
const artworkFor=e=>rankArtworkCandidates([{kind:'release',imageUrl:e.imageUrl,sourceUrl:e.url,date:data.releaseDate}]);
const entryFor=(model,track)=>track.entry&&artworkEntryMatches(model.entries?.get(track.entry.entryId),track.entry)?track.entry.entryId:null;
const announcedSongTitle=track=>track.title==='タイトル未定'?`${track.title}（${track.songPage.creator}）`:track.title;
export function announcedSongForId(songId){
 const track=data.tracks.find(t=>t.songPage?.id===songId&&t.songPage);
 return track?{title:announcedSongTitle(track),credit:track.credit,albumTitle:data.title,
  albumHref:'/releases/'+data.id+'#release-tracks',sourceUrl:data.announcementUrl}:null;
}
// Once a saved edition has an announced catalogue number and the exact album
// identity, keep a single listing. Multiple saved matches never get merged.
export function announcedAlbumSavedIds(model){
 return [...(model.releases?.values()??[])].filter(({detail})=>detail.title===data.title&&detail.releaseKind==='album'&&
  (detail.editions??[]).some(e=>e.releaseDate===data.releaseDate&&editions.some(a=>a.catalogNumber===e.catalogNumber))).map(({detail})=>detail.familyId);
}
export function announcedAlbumListRow(model,today=catalogToday()){
 if(today<announcedOn||announcedAlbumSavedIds(model).length)return null;
 const images=artworkFor(editions[0]).map(x=>x.imageUrl);
 return {key:data.id,familyId:data.id,sourceOnly:true,title:data.title,href:'/releases/'+data.id,external:false,
  category:'music',date:data.releaseDate,kindLabel:'アルバム',displayCredit:data.artistCredit,releaseKind:'album',medium:'cd',
  catalogNumber:editions[0].catalogNumber,thumbnailUrl:images[0]??null,thumbnailUrls:images};
}
export function announcedAlbumView(model,editionId){
 const editionArtwork=Object.fromEntries(editions.map(e=>[e.editionId,artworkFor(e)])),selectedEdition=editions.find(e=>e.editionId===editionId)??null;
 const artwork=editionArtwork[selectedEdition?.editionId??'regular'],itemLinks={};
 const items=data.tracks.map(track=>{
  const itemId=data.id+':'+track.key,entryId=entryFor(model,track);
  if(entryId)itemLinks[itemId]={entryId};
  return {itemId,rawTitle:track.title,...(track.songPage?{announcedSongId:track.songPage.id,displayTitle:announcedSongTitle(track)}:{})};
 });
 return {release:{familyId:data.id,title:data.title,releaseKind:'album',artistCredit:data.artistCredit,reading:data.reading},
  context:{artwork,editionArtwork,itemLinks,sharedTracklistLabel:null},editions,selectedEdition,components:[],
  groups:[{key:'shared',editionId:null,editionName:'全形態共通',label:null,componentKind:'cd',items,unordered:true}],
  total:items.length,page:1,pages:1,recordedEvents:[],artwork,contentNote:'曲順は未発表です。',
  links:[{url:selectedEdition?.url??data.announcementUrl,label:'公式情報'},{url:data.storeUrl,label:'公式ストア'}]};
}
export function announcedAlbumLinksForEntry(model,entryId){
 if(announcedAlbumSavedIds(model).length)return [];
 const t=data.tracks.find(track=>entryFor(model,track)===entryId);
 return t?[{releaseItemId:data.id+':'+t.key,productId:data.id,rawTrackTitle:t.title,family:{title:data.title,releaseKind:'album'},
  edition:{editionKind:'physical',releaseDate:data.releaseDate},editionLabel:'CD',
  productImageUrl:artworkFor(editions[0])[0]?.imageUrl??null}]:[];
}
export function anniversaryPremiereForEvent(event){
 const row=data.premieres.find(r=>r.eventId===event?.eventId&&r.title===event.title);
 return row?{date:row.date,time:'19:00',sourceUrl:data.premiereAnnouncementUrl,youtubeUrl:row.youtubeUrl??null}:null;
}
