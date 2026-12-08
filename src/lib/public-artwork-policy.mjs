// Record the source and explicit publication basis in docs before making a
// local copy available in the public build. External candidates are separate.
const approvedLocalArtwork=new Set([]);

export function allowLocalArtwork(path){
 return typeof path==='string'&&approvedLocalArtwork.has(path);
}

export function artworkForMode(value,mode=process.env.CATALOG_DATA_MODE){
 if(typeof value!=='string'||!value)return null;
 if(mode!=='public_release')return value;
 if(value.startsWith('/artwork/')&&!allowLocalArtwork(value))return null;
 if(value.startsWith('/home-themes/'))return null;
 return value;
}
