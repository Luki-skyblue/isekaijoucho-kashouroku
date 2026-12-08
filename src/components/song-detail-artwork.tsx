import {artworkForMode} from '@/lib/public-artwork-policy.mjs';
import {SongDetailArtworkClient} from './song-detail-artwork-client';

export function SongDetailArtwork({url,urls=[],className='',eager=false}:{url:string|null;urls?:string[];className?:string;eager?:boolean}){
 const candidates=urls.map(value=>artworkForMode(value)).filter((value):value is string=>value!==null);
 return <SongDetailArtworkClient url={artworkForMode(url)} urls={candidates} className={className} eager={eager}/>;
}
