// One read-only index of real release families and registered external products.
// Classification happens before search/pagination and shares the home predicate.
import {isLiveRelease,releaseKindLabel,releaseMediaLabel,releaseListArtworkFromModel} from './release-detail-data.mjs';
import {registeredReleaseProducts} from './release-product-data.mjs';
import {catalogNameMatches} from './catalog-name-search.mjs';
import {releaseTitleMatches} from './catalog-title-search.mjs';
import {homeReleaseCreditFromModel} from './release-credit-data.mjs';
import {announcedAlbumListRow} from './announced-music-data.mjs';

const arr=x=>Array.isArray(x)?x:[],text=x=>typeof x==='string'?x.trim():'';
const compare=(a,b)=>a<b?-1:a>b?1:0;
const categories=[{id:'music',label:'リリース'},{id:'live',label:'LIVE音源・映像'}];
export const RELEASE_SORTS=[
 {id:'date_desc',label:'発売日：新しい順'},
 {id:'date_asc',label:'発売日：古い順'},
 {id:'title_asc',label:'作品名：昇順'},
 {id:'title_desc',label:'作品名：降順'},
];
export const releaseListSort=value=>RELEASE_SORTS.some(s=>s.id===value)?value:'date_desc';
function compareReleases(sort,a,b){
 if(sort==='date_desc'||sort==='date_asc'){
  if(!a.date||!b.date){if(a.date!==b.date)return a.date?-1:1;}
  else if(a.date!==b.date)return (sort==='date_desc'?-1:1)*compare(a.date,b.date);
  return compare(a.title,b.title)||compare(a.key,b.key);
 }
 return (sort==='title_desc'?-1:1)*compare(a.title,b.title)||compare(a.key,b.key);
}
function day(value,precision){
 if(precision&&precision!=='date'||typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const parsed=new Date(value+'T00:00:00Z');
 return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===value?value:null;
}
function rowsFromModel(model,options){
 const rows=[];
 for(const {detail}of model.releases.values()){
  const editions=arr(detail.editions),dates=editions.map(e=>day(e.releaseDate,e.datePrecision)).filter(Boolean).sort();
  const digital=editions.length>0&&editions.every(e=>e.kind==='digital');
  const media=[...new Set(arr(detail.components).map(c=>releaseMediaLabel(c.componentKind)).filter(Boolean))];
  rows.push({key:detail.familyId,familyId:detail.familyId,title:detail.title,href:'/releases/'+detail.familyId,external:false,
   category:isLiveRelease(detail)?'live':'music',date:dates[0]??null,
   kindLabel:digital&&detail.releaseKind==='single'?'配信シングル':releaseKindLabel(detail.releaseKind)||media.join('・')||null});
 }
 for(const product of registeredReleaseProducts(model,options).visible)rows.push({
  key:product.id,familyId:product.id,sourceOnly:true,title:product.title,href:'/releases/'+product.id,external:false,
  category:'music',date:day(product.edition.releaseDate),kindLabel:product.kindLabel,displayCredit:product.artistCredit,
  releaseKind:product.kind,medium:product.edition.kind==='digital'?'digital':'cd',catalogNumber:product.edition.catalogNumber,
  thumbnailUrl:product.artwork[0]?.imageUrl??null,thumbnailUrls:product.artwork.map(x=>x.imageUrl)
 });
 const announced=announcedAlbumListRow(model,options.today);if(announced)rows.push(announced);
 return rows;
}
export function releaseListFromModel(model,query={},options={}){
 const category=query.category==='live'?'live':'music',term=text(query.term).slice(0,100),sort=releaseListSort(query.sort),limit=options.limit===5?5:24;
 const matches=rowsFromModel(model,options).filter(row=>!term||(row.sourceOnly?catalogNameMatches({name:row.title},term):releaseTitleMatches(model,model.releases.get(row.familyId)?.detail??row,term)));
 const selected=matches.filter(row=>row.category===category).sort((a,b)=>compareReleases(sort,a,b)),pages=Math.max(1,Math.ceil(selected.length/limit));
 const requested=Number.isSafeInteger(query.page)&&query.page>0?query.page:1,page=Math.min(requested,pages);
 const items=selected.slice((page-1)*limit,page*limit).map(row=>row.sourceOnly?row:releaseListArtworkFromModel(model,{items:[{...row,displayCredit:homeReleaseCreditFromModel(model,row.familyId)}]}).items[0]);
 return {category,term,sort,page,pages,limit,total:selected.length,categories:categories.map(c=>({...c,count:matches.filter(row=>row.category===c.id).length})),items};
}
export function releaseListHref({category='music',term='',page=1,view='list',sort='date_desc'}={}){
 const query=new URLSearchParams();
 if(category==='live')query.set('category','live');
 if(term)query.set('q',term);
 if(view==='grid')query.set('view','grid');
 if(releaseListSort(sort)!=='date_desc')query.set('sort',sort);
 if(page>1)query.set('page',String(page));
 return '/releases'+(query.size?'?'+query.toString():'');
}
