import React from 'react';
import VideoCard from '../components/VideoCard';
import { PageTitle } from '../components/ui';
import { useShell } from '../shellContext';

export function Embed({ upload, uploadServer }) {
  const shell = useShell();
  const server = uploadServer || shell.uploadServer;
  const channelUrl = upload.uploader && upload.uploader.channelUrl;
  const src = `${server}/${channelUrl}/${upload.uniqueTag}.mp4`;
  return (
    <div style={{ background: '#000', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 960 }}>
        {upload.fileType === 'video' ? (
          <video src={src} controls autoPlay style={{ width: '100%' }} />
        ) : upload.fileType === 'audio' ? (
          <audio src={src} controls autoPlay style={{ width: '100%' }} />
        ) : (
          <img src={src} alt={upload.title} style={{ width: '100%' }} />
        )}
        <div style={{ color: '#aaa', padding: 12, fontSize: 13 }}>
          {upload.title} — <a href={`/user/${channelUrl}/${upload.uniqueTag}`} style={{ color: '#fff' }}>{channelUrl}</a>
        </div>
      </div>
    </div>
  );
}

export function Channels({ channels, numbersArray, highlightedNumber, previousNumber, nextNumber, page }) {
  return (
    <div>
      <PageTitle>Channels</PageTitle>
      <div className="yt-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
        {(channels || []).map(c => (
          <a key={c._id || c.channelUrl} href={`/user/${c.channelUrl}`} className="yt-panel" style={{ display: 'flex', gap: 14, alignItems: 'center', color: 'inherit' }}>
            <div className="yt-card__avatar" style={{ width: 56, height: 56, fontSize: 24 }}>
              {c.thumbnailUrl ? <img src={c.thumbnailUrl} alt="" /> : <span>{(c.channelName || c.channelUrl || '?').charAt(0).toUpperCase()}</span>}
            </div>
            <div>
              <div className="yt-bold">{c.channelName || c.channelUrl}</div>
              <div className="yt-muted yt-text-sm">@{c.channelUrl}</div>
            </div>
          </a>
        ))}
      </div>
      {(!channels || !channels.length) && <div className="yt-empty"><div className="yt-muted">No channels found.</div></div>}
    </div>
  );
}

export function ChannelsBySubs({ channels }) {
  return <Channels channels={channels} />;
}

export function ChannelsByReacts({ channels }) {
  return <Channels channels={channels} />;
}

export function SocialPost() {
  return (
    <div style={{ maxWidth: 720 }}>
      <PageTitle>Create social post</PageTitle>
      <Panel><div className="yt-muted">Social posting tool.</div></Panel>
    </div>
  );
}
