import {recordArtworkCandidates} from '@/lib/record-artwork-candidates.mjs';
import {RecordArtworkClient} from './record-artwork-client';

export function RecordArtwork({url,urls=[],fit='cover'}:{url:string|null;urls?:string[];fit?:'cover'|'contain'}){
 return <RecordArtworkClient candidates={recordArtworkCandidates(url,urls,fit)} fit={fit}/>;
}
