import {PAGE_LABELS,INFO_STATES} from '@/lib/ui-copy.mjs';
import Link from 'next/link';
import {homePageData} from '@/lib/home-page-data';
import {displayDate} from '@/lib/core';
import {RecordArtwork} from '@/components/record-artwork';
import {ReleaseCardText} from '@/components/release-card-text';
import '@/components/home-page.css';
import {sitePageMetadata} from '@/lib/page-metadata';

export const dynamic='force-dynamic';
export function generateMetadata(){return sitePageMetadata('/');}

export default async function Home() {
 const recent=await homePageData();
 return <div className="home-page">
  <section className="home-cover" aria-labelledby="home-title">
   <svg className="home-cover-motif" viewBox="0 0 560 560" aria-hidden="true" focusable="false">
    <circle className="home-cover-disc" cx="280" cy="280" r="164"/>
    <g className="home-cover-lines" fill="none">
     <circle cx="280" cy="280" r="123"/><circle cx="280" cy="280" r="164"/><circle cx="280" cy="280" r="216"/>
     <ellipse cx="280" cy="280" rx="266" ry="99" transform="rotate(-32 280 280)"/>
     <ellipse cx="280" cy="280" rx="246" ry="111" transform="rotate(30 280 280)"/>
    </g>
    <g className="home-cover-points"><circle cx="280" cy="280" r="4"/><circle cx="427" cy="157" r="6"/><circle cx="153" cy="363" r="4"/><circle cx="330" cy="484" r="4"/></g>
   </svg>
   <div className="shell home-cover-inner">
    <p className="home-kicker">非公式ファンサイト</p>
    <h1 id="home-title">ヰ世界情緒<br/>歌唱録</h1>
    <nav className="home-nav" aria-label="掲載情報を探す">
     <Link href="/songs">{PAGE_LABELS.songs} <span aria-hidden="true">→</span></Link>
     <Link href="/lives">{PAGE_LABELS.lives} <span aria-hidden="true">→</span></Link>
     <Link href="/releases">{PAGE_LABELS.releases} <span aria-hidden="true">→</span></Link>
    </nav>
   </div>
  </section>
  <div className="shell home-recent">
   <section className="home-recent-section" aria-labelledby="home-songs-title">
    <div className="home-recent-heading"><h2 id="home-songs-title">最近の楽曲</h2><Link href="/songs">{PAGE_LABELS.songs} <span aria-hidden="true">→</span></Link></div>
    {recent.songs.length?<div className="home-recent-list">{recent.songs.map(song=><Link className="home-recent-item home-recent-song" href={'/songs/'+song.entryId} key={song.entryId}>
     <RecordArtwork url={song.thumbnailUrl} urls={song.thumbnailUrls}/>
     <span className="home-recent-copy"><strong className="home-recent-title">{song.title}</strong><span className="home-recent-credit">{song.displayCredit||'名義：'+INFO_STATES.pending}</span><span className="home-recent-meta"><time dateTime={song.date} aria-label={'初出 '+displayDate(song.date)}>{displayDate(song.date)}</time>{song.sourceLabel&&<span>{song.sourceLabel}</span>}</span></span>
    </Link>)}</div>:<p className="home-recent-empty">{INFO_STATES.pending}</p>}
   </section>
   <section className="home-recent-section" aria-labelledby="home-releases-title">
    <div className="home-recent-heading"><h2 id="home-releases-title">最近のリリース</h2><Link href="/releases">{PAGE_LABELS.releases} <span aria-hidden="true">→</span></Link></div>
    {recent.releases.length?<div className="home-recent-list">{recent.releases.map(release=><Link className="home-recent-item home-recent-release" href={release.href} key={release.familyId}>
     <RecordArtwork url={release.thumbnailUrl} urls={release.thumbnailUrls} fit="contain"/>
     <ReleaseCardText {...release} home/>
    </Link>)}</div>:<p className="home-recent-empty">{INFO_STATES.pending}</p>}
   </section>
  </div>
 </div>;
}
