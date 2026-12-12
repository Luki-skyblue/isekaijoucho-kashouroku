// Sourced display rows for an empty or specifically reviewed partial programme. These are not DB
// programme/capture IDs, full-performance findings or closed singer sets.
import registry from './catalog-live-program-supplements.json' with {type:'json'};
import {artworkEntryMatches} from './catalog-artwork.mjs';
import {liveVocalTargetForRow} from './live-vocal-entries.mjs';
export const LIVE_PROGRAM_SUPPLEMENTS=registry.records;
const arr=x=>Array.isArray(x)?x:[];
function sourceUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}}
function reviewedExistingRows(record,occurrence,program){
 const items=arr(program.items),pages=arr(program.pages);
 if(!pages.length||pages.some(p=>p.programId!==occurrence.programId||p.totalItems!==items.length))return null;
 if(occurrence.programId===null&&occurrence.programItemCount===0&&!items.length&&pages.every(p=>!arr(p.items).length))return new Map();
 // The full set is allowed only around this exact, reviewed subset. Preserve
 // the saved rows and their IDs. A changed/conflicting saved programme wins.
 const anchors=arr(record.existingSongPositions);
 if(!record.coversAllSongs||!occurrence.programId||!anchors.length||items.length!==anchors.length||
  occurrence.programItemCount!==items.length||occurrence.status!=='completed')return null;
 if(!items.every((item,i)=>item.itemKind==='rendition'&&item.programItemId&&
  item.rawLabel===record.items[anchors[i]-1]?.rawLabel))return null;
 return new Map(anchors.map((position,i)=>[position,items[i]]));
}
export function liveProgramSupplementsForEvent(model,eventId,records=LIVE_PROGRAM_SUPPLEMENTS){
 const event=model.events?.get(eventId);if(!event)return [];
 const candidates=arr(records).filter(r=>r.status==='active'&&r.eventId===eventId&&r.title===event.detail.title&&sourceUrl(r.url));
 const result=[];
 for(const occurrence of arr(event.occurrences)){
  const matches=candidates.filter(r=>r.officialDate===occurrence.officialDate&&(r.occurrenceId===occurrence.occurrenceId&&r.sessionLabel===occurrence.sessionLabel||
   r.occurrenceId===null&&r.onlyOccurrenceOnDate===true&&arr(event.occurrences).filter(o=>o.officialDate===r.officialDate).length===1));
  if(matches.length!==1)continue;
  const programs=arr(event.programs).filter(p=>p.occurrenceId===occurrence.occurrenceId),program=programs[0];
  if(programs.length!==1)continue;
  const r=matches[0],existing=reviewedExistingRows(r,occurrence,program);
  if(!existing)continue;
  const programLinks={},programVocals={};
  const items=arr(r.items).map((row,index)=>{
   const saved=existing.get(index+1);
   const programItemId=saved?.programItemId??`source:${r.sourceId}:${occurrence.occurrenceId}:${index+1}`;
   const target=row.entry&&model.entries.get(row.entry.entryId);
   if(target&&row.rawLabel===row.entry.title&&(r.coversAllSongs||row.displayCredit===row.entry.displayCredit)&&artworkEntryMatches(target,row.entry)&&target.detail.displayCredit===row.entry.displayCredit)
    programLinks[programItemId]={entryId:row.entry.entryId,title:target.detail.title};
   const sourcedTarget=liveVocalTargetForRow(model,row);if(sourcedTarget)programLinks[programItemId]=sourcedTarget;
   // Keep raw source billing. Group membership and an incomplete list never
   // establish a missing singer's absence, nor generate participant IDs.
   programVocals[programItemId]={displayCredit:row.displayCredit,people:[],targetVocal:row.displayCredit.split('×').includes('ヰ世界情緒')?'present':r.coversAllSongs&&row.targetVocal==='absent'?'absent':'unknown'};
   return {...saved,programItemId,sequenceNo:index+1,rawPosition:row.rawPosition,rawLabel:row.rawLabel,itemKind:'rendition',associations:saved?.associations??[]};
  });
  result.push({occurrenceId:occurrence.occurrenceId,totalItems:items.length,items,programLinks,programVocals,
   ...(r.coversAllSongs?{coversAllSongs:true}:{}),source:{label:r.sourceLabel,url:sourceUrl(r.url)}});
 }
 return result;
}
export function supplementalLivesForEntry(model,entryId,records=LIVE_PROGRAM_SUPPLEMENTS){
 const lives=[];
 for(const eventId of new Set(arr(records).map(r=>r.eventId)))for(const program of liveProgramSupplementsForEvent(model,eventId,records)){
  if(!Object.values(program.programLinks).some(link=>link.entryId===entryId))continue;
  const event=model.events.get(eventId),occurrence=event.occurrences.find(o=>o.occurrenceId===program.occurrenceId);
  lives.push({eventId,title:event.detail.title,date:occurrence.officialDate,uncertain:true});
 }
 return lives;
}
