'use client';
import Link,{useLinkStatus} from 'next/link';
import type {ComponentProps,ReactNode} from 'react';

function SearchLinkLabel({children}:{children:ReactNode}){
 const {pending}=useLinkStatus();
 return <span className="search-link-feedback" data-pending={pending||undefined}>
  <span className="search-link-label">{children}</span>
  <span className="search-link-status" role="status">{pending?'読み込み中…':''}</span>
 </span>;
}

export function DetailedSearchLink({children,aside,...props}:ComponentProps<typeof Link>&{aside?:ReactNode}){
 return <Link {...props}><SearchLinkLabel>{children}</SearchLinkLabel>{aside}</Link>;
}
