import React from 'react';
import { numberWithCommas } from '../utils';
import VideoCard from '../components/VideoCard';
import { IconPlay, IconSubscriptions } from '../components/icons';
import { useShell } from '../shellContext';

export function Home({ mediaAmount, channelAmount, viewAmount, brandName }) {
  const stats = [
    { label: 'Videos', value: mediaAmount },
    { label: 'Channels', value: channelAmount },
    { label: 'Views', value: viewAmount },
  ];

  return (
    <div>
      <div style={{ textAlign: 'center', padding: '48px 0 32px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 72, height: 72, borderRadius: 20, background: 'var(--yt-red)', color: '#fff', marginBottom: 24 }}>
          <IconPlay />
        </div>
        <h1 className="yt-page-title" style={{ fontSize: 36 }}>Welcome to {brandName || 'NodeTube'}</h1>
        <p className="yt-muted yt-text-lg" style={{ maxWidth: 560, margin: '0 auto' }}>
          An open source video, audio and image hosting platform. Upload, share and discover content from creators everywhere.
        </p>
      </div>

      <div className="yt-flex" style={{ justifyContent: 'center', gap: 48, marginBottom: 48, flexWrap: 'wrap' }}>
        {stats.map(s => (
          <div key={s.label} style={{ textAlign: 'center' }}>
            <div className="yt-text-lg yt-bold">{numberWithCommas(s.value || 0)}</div>
            <div className="yt-muted yt-text-sm">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="yt-flex" style={{ justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
        <a className="yt-btn yt-btn--primary yt-btn--lg" href="/media/recent">
          <IconPlay /> Browse videos
        </a>
        <a className="yt-btn yt-btn--outline yt-btn--lg" href="/media/popular">
          Trending
        </a>
        <a className="yt-btn yt-btn--outline yt-btn--lg" href="/channels">
          <IconSubscriptions /> Channels
        </a>
      </div>
    </div>
  );
}

export function Globe({ uploads, uploadServer }) {
  const shell = useShell();
  const list = Array.isArray(uploads)
    ? uploads
    : Object.values(uploads || {}).reduce((acc, v) => acc.concat(Array.isArray(v) ? v : []), []);
  return (
    <div>
      <h1 className="yt-page-title">Trending now</h1>
      <div className="yt-grid">
        {list.map(u => <VideoCard key={u._id || u.uniqueTag} upload={u} uploadServer={uploadServer || shell.uploadServer} />)}
      </div>
      {!list.length && (
        <div className="yt-empty">
          <div className="yt-empty__icon">🎬</div>
          <div className="yt-text-lg yt-bold">No uploads yet</div>
          <div className="yt-mt-8 yt-muted">Be the first to upload something!</div>
        </div>
      )}
    </div>
  );
}
