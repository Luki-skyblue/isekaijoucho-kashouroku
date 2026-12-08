import {PAGE_LABELS} from '@/lib/ui-copy.mjs';
import {Breadcrumb,Heading} from '@/components/ui';
import './search.css';

export default function SearchLoading(){
 return <article className="search-detail-page">
  <Breadcrumb parts={[{label:PAGE_LABELS.search}]}/><Heading title={PAGE_LABELS.search}/>
  <p className="search-opening" role="status">読み込み中…</p>
 </article>;
}
