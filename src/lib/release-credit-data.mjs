import {songMetadataForEntry,songTitleCreditForEntry} from './song-detail-data.mjs';
import {releaseDisplayContextFromModel} from './release-detail-data.mjs';
import billings from './catalog-release-billings.json' with {type:'json'};

const arr=x=>Array.isArray(x)?x:[],text=x=>typeof x==='string'?x.trim():'';
export function singleReleaseCreditFromModel(model,entryId){
 const entry=model.entries.get(entryId);if(!entry)return '';
 const metadata=songMetadataForEntry(entry,undefined,model.works.get(entry.detail.primaryWorkId));
 return text(metadata.artistCredit)||text(entry.detail.displayCredit)?songTitleCreditForEntry(entry,metadata):'';
}
export function homeReleaseCreditFromModel(model,familyId,records=billings.records){
 const saved=model.releases.get(familyId),detail=saved?.detail;if(!detail)return '';
 if(Object.hasOwn(detail,'artistCredit'))return text(detail.artistCredit);
 const names=[...new Set(arr(records).filter(r=>r.status==='active'&&r.family?.familyId===familyId&&Object.entries(r.family).every(([k,v])=>detail[k]===v)&&arr(detail.resources).some(s=>s.officiality==='official'&&arr(r.catalogUrls).includes(s.url))).map(r=>text(r.displayCredit)).filter(Boolean))];
 if(names.length)return names.length===1?names[0]:'';
 // A single with one exact song can reuse that song's explicit billing.
 // An album or EP needs product billing, regardless of its guest-track links.
 if(detail.releaseKind!=='single'||!arr(saved.items).length)return '';
 const links=releaseDisplayContextFromModel(model,familyId).itemLinks,targets=arr(saved.items).map(i=>links[i.itemId]?.entryId);
 if(targets.some(id=>!id)||new Set(targets).size!==1)return '';
 return singleReleaseCreditFromModel(model,targets[0]);
}
