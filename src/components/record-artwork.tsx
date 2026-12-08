import {artworkForMode} from '@/lib/public-artwork-policy.mjs';
import {recordArtworkCandidates} from '@/lib/record-artwork-candidates.mjs';
import {RecordArtworkClient} from './record-artwork-client';

export function RecordArtwork({url,urls=[],fit='cover'}:{url:string|null;urls?:string[];fit?:'cover'|'contain'}){
 const candidates=urls.map(value=>artworkForMode(value)).filter((value):value is string=>value!==null);
 const source=artworkForMode(url);
 return <RecordArtworkClient candidates={recordArtworkCandidates(source,candidates,fit)} fit={fit}/>;
}
