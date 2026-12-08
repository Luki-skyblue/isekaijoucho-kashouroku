import {rankArtworkCandidates} from './catalog-artwork.mjs';
import {registeredSongSourcesForEntry,safeSongUrl,songMetadataForEntry,songReleasesForEntry,songTitleCreditForEntry} from './song-detail-data.mjs';
import profiles from './catalog-release-products.json' with {type:'json'};

const str=value=>typeof value==='string'?value.trim():'';
const kinds=new Set(['digital_single','release','download_album']);

// Aggregate only explicit release-to-entry references. Rows supplied as
// product context never establish a song, vocal performance or play URL.
export function registeredReleaseProducts(model,{sourceRecords}={}){
 const products=new Map(),canonical=new Map();
 for(const entry of model.entries.values()){
  if(!registeredSongSourcesForEntry(entry,sourceRecords).some(r=>kinds.has(r.kind)))continue;
  const entryId=entry.detail.entryId,work=model.works.get(entry.detail.primaryWorkId)??{};
  for(const row of songReleasesForEntry(entry,work,undefined,sourceRecords)){
   if(!row.productId)continue;
   if(row.family.familyId){
    if(!model.releases.has(row.family.familyId))continue;
    if(!canonical.has(row.productId))canonical.set(row.productId,new Set());
    canonical.get(row.productId).add(row.family.familyId);
    continue;
   }
   const url=safeSongUrl(row.externalUrl);if(!url)continue;
   const signature=JSON.stringify([url,row.family.title,row.family.releaseKind,row.edition.editionKind,row.edition.releaseDate,row.edition.catalogNumber,row.purchaseOnly===true]);
   if(!products.has(row.productId))products.set(row.productId,{id:row.productId,signature,row,url,names:new Set(),tracks:new Map(),images:[]});
   const group=products.get(row.productId);
   if(group.signature!==signature){group.conflict=true;continue;}
   const metadata=songMetadataForEntry(entry,undefined,work);
   const billing=str(row.artistCredit)||((str(metadata.artistCredit)||str(entry.detail.displayCredit))?songTitleCreditForEntry(entry,metadata):'');
   if(billing)group.names.add(billing);
   const imageUrl=row.productImageUrl??row.imageUrl;
   if(imageUrl)group.images.push({kind:'release',imageUrl,sourceUrl:row.imageSourceUrl,date:row.edition.releaseDate});
   if(Number.isSafeInteger(row.trackNumber)&&row.trackNumber>0){
    if(!group.tracks.has(row.trackNumber))group.tracks.set(row.trackNumber,new Map());
    group.tracks.get(row.trackNumber).set(entryId,str(row.rawTrackTitle)||row.family.title);
   }
  }
 }
 const aliases=new Map([...canonical].filter(([,ids])=>ids.size===1).map(([id,ids])=>[id,[...ids][0]]));
 const visible=[];
 for(const {id,row,url,conflict,names,tracks,images} of products.values()){
  if(conflict||aliases.has(id))continue;
  const profile=profiles.records.find(p=>p.id===id&&p.url===url&&p.releaseDate===row.edition.releaseDate&&p.title===row.family.title&&
   (p.catalogNumber??null)===(row.edition.catalogNumber??null));
  const items=new Map((profile?.tracks??[]).map((track,i)=>[i+1,{rawTitle:track[0],durationMs:track[1]??null,contextOnly:true}]));
  const itemLinks={};
  for(const [number,entries] of tracks){
   const titles=new Set(entries.values()),rawTitle=titles.size===1?[...titles][0]:null;
   if(!items.has(number)&&rawTitle)items.set(number,{rawTitle,contextOnly:true});
   const item=items.get(number);
   if(item&&entries.size===1&&rawTitle===item.rawTitle){
    item.contextOnly=false;itemLinks[id+':'+number]={entryId:[...entries.keys()][0]};
   }
  }
  const editionId=id+':edition',componentId=id+':audio',digital=row.edition.editionKind==='digital',kind=row.family.releaseKind;
  const kindLabel=row.purchaseOnly?'ダウンロードアルバム':digital?'配信シングル':'シングル';
  const artistCredit=names.size===1?[...names][0]:'',artwork=rankArtworkCandidates(images);
  const edition={editionId,kind:row.edition.editionKind,releaseDate:row.edition.releaseDate,catalogNumber:row.edition.catalogNumber,mediaLabel:row.purchaseOnly?'ダウンロード':digital?'配信':'CD'};
  const components=[{componentId,editionId,componentKind:digital?'digital':'cd'}];
  const productItems=[...items].sort(([a],[b])=>a-b).map(([sequenceNo,item])=>({itemId:id+':'+sequenceNo,sequenceNo,editionId,componentId,...item}));
  visible.push({id,title:row.family.title,artistCredit,kindLabel,edition,components,kind,artwork,items:productItems,itemLinks,
   links:[{url,label:row.purchaseOnly?'Steamの商品ページ':digital?'配信先を見る':'公式商品情報'}]});
 }
 return {visible,aliases};
}
export function registeredReleaseView(product){
 const {id,title,artistCredit,kindLabel,edition,components,kind,artwork,items,itemLinks,links}=product;
 const release={familyId:id,title,releaseKind:kind,artistCredit,displayKindLabel:kindLabel};
 const context={artwork,itemLinks,editionArtwork:{[edition.editionId]:artwork},sharedTracklistLabel:null};
 return {release,context,editions:[edition],selectedEdition:null,components,
  groups:items.length?[{key:id,editionId:edition.editionId,editionName:null,label:null,componentKind:components[0].componentKind,items}]:[],
  total:items.length,page:1,pages:1,recordedEvents:[],artwork,links};
}
