import {validId} from './core';
import {isReleaseProductId} from './release-product-key.mjs';

export function validReleasePageId(id:string){return validId(id)||isReleaseProductId(id);}
