import {songMetadataForEntry,songTitleCreditForEntry} from './song-detail-data.mjs';
import billings from './catalog-release-billings.json' with {type:'json'};
import editions from './catalog-release-editions.json' with {type:'json'};

const arr=x=>Array.isArray(x)?x:[],text=x=>typeof x==='string'?x.trim():'';
export function singleReleaseCreditFromModel(model,entryId){
 const entry=model.entries.get(entryId);if(!entry)return '';
 const metadata=songMetadataForEntry(entry,undefined,model.works.get(entry.detail.primaryWorkId));
 return text(metadata.artistCredit)||text(entry.detail.displayCredit)?songTitleCreditForEntry(entry,metadata):'';
}
export function reviewedSharedRelease(detail){
 const raw=arr(detail?.editions),ids=new Set(raw.map(e=>e.editionId));
 return editions.releases.find(r=>r.familyId===detail?.familyId&&r.title===detail.title&&r.editionIds.length===ids.size&&raw.length===ids.size&&
  r.editionIds.every(id=>ids.has(id))&&r.editions.every(e=>raw.some(x=>x.editionId===e.editionId&&x.name===e.name)));
}
export function releaseCreditForSaved(model,saved,getItemLinks,records=billings.records){
 const detail=saved?.detail,familyId=detail?.familyId;if(!detail)return '';
 const explicit=text(detail.artistCredit),reviewed=text(reviewedSharedRelease(detail)?.artistCredit);
 if(explicit||reviewed||Object.hasOwn(detail,'artistCredit'))return explicit||reviewed;
 const names=[...new Set(arr(records).filter(r=>r.status==='active'&&r.family?.familyId===familyId&&Object.entries(r.family).every(([k,v])=>detail[k]===v)&&arr(detail.resources).some(s=>s.officiality==='official'&&arr(r.catalogUrls).includes(s.url))).map(r=>text(r.displayCredit)).filter(Boolean))];
 if(names.length)return names.length===1?names[0]:'';
 // A single with one exact song can reuse that song's explicit billing.
 // An album or EP needs product billing, regardless of its guest-track links.
 if(detail.releaseKind!=='single'||!arr(saved.items).length)return '';
 const links=getItemLinks(),targets=arr(saved.items).map(i=>links[i.itemId]?.entryId);
 if(targets.some(id=>!id)||new Set(targets).size!==1)return '';
 return singleReleaseCreditFromModel(model,targets[0]);
}
