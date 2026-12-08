import {SongDetailArtworkClient} from './song-detail-artwork-client';

export function SongDetailArtwork({url,urls=[],className='',eager=false}:{url:string|null;urls?:string[];className?:string;eager?:boolean}){
 return <SongDetailArtworkClient url={url} urls={urls} className={className} eager={eager}/>;
}
