// IDs belong to catalogue pages. They are not stored release family IDs.
import {createHash} from 'node:crypto';

const slugs=new Map([
 ['https://anxmusic.lnk.to/T9At5D','silhouette-20250919'],
 ['https://zula.lnk.to/7UAxGEZL','chromatic-20251224'],
 ['https://linkco.re/G5dx24ge?lang=ja','kaze-no-namae-20261013'],
 ['https://linkco.re/cgHQcpX8','doppelganger-character-covers-20260719'],
 ['https://kamitsubaki-anime.jp/music/|KTR-201|2025-07-30|cd','utahime-cd-20250730'],
 ['https://store.steampowered.com/app/5086660/','false-alice-retold-tale-soundtrack']
]);
export const isReleaseProductId=id=>typeof id==='string'&&/^product-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)&&id.length<=96;
export function releaseProductId(source){
 const key=source.kind==='release'?[source.url,source.catalogNumber,source.releaseDate,'cd'].join('|'):source.url;
 return 'product-'+(slugs.get(key)??createHash('sha256').update(key).digest('hex').slice(0,24));
}
