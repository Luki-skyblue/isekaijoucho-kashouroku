'use client';
import {useState} from 'react';

/** Try the ranked candidates before showing the placeholder. */
export function RecordArtworkClient({candidates,fit}:{candidates:string[];fit:'cover'|'contain'}){
 const [failed,setFailed]=useState<string[]>([]),current=candidates.find(candidate=>!failed.includes(candidate));
 // SSR images can fail before hydration attaches onError; the ref catches it.
 const markFailed=()=>{if(current)setFailed(previous=>previous.includes(current)?previous:[...previous,current]);};
 return <span className="record-cover" data-artwork={current?fit:'placeholder'} aria-hidden="true">
  {current?<img src={current} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" ref={image=>{if(image?.complete&&image.naturalWidth===0)markFailed();}} onError={markFailed}/>:<span className="record-cover-glyph">♪</span>}
 </span>;
}
