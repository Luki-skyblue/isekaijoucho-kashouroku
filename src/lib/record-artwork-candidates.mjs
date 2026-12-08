// The square card crops the actual video frame, not the padding in the
// 4:3 YouTube poster. Keep the source as fallback before the next image.
const youtubePoster=/^https:\/\/(?:i\.ytimg\.com|img\.youtube\.com)\/vi\/[\w-]{11}\/hqdefault\.jpg(?:\?[^#]*)?$/;

export function recordArtworkCandidates(url,urls=[],fit='cover'){
 const candidates=new Set();
 for(const value of [url,...urls]){
  if(!value)continue;
  if(fit==='cover'&&youtubePoster.test(value))candidates.add(value.replace('/hqdefault.jpg','/mqdefault.jpg'));
  candidates.add(value);
 }
 return [...candidates];
}
