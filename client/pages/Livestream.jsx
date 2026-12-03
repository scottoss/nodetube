import React from 'react';
import { PageTitle, Panel } from '../components/ui';

export function LivestreamView({ upload, channel, uploadServer, env }) {
  if (!upload) {
    return (
      <div style={{ maxWidth: 720 }}>
        <PageTitle>Livestream</PageTitle>
        <Panel><div className="yt-muted">No active livestream.</div></Panel>
      </div>
    );
  }
  const channelUrl = (channel && channel.channelUrl) || (upload.uploader && upload.uploader.channelUrl);
  const src = `${uploadServer}/${channelUrl}/${upload.uniqueTag}.mp4`;
  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <PageTitle>{upload.title}</PageTitle>
      <div className="yt-player">
        <video src={src} controls autoPlay style={{ width: '100%', height: '100%', background: '#000' }} />
      </div>
      <Panel>
        <div className="yt-muted">Livestream recording by {channel.channelName || channelUrl}</div>
      </Panel>
    </div>
  );
}

export function LivestreamRtmp({ streamKey, obsServer, obsStreamKey, livestreamRtmpDomain, channelUrl, allowedToDoLivestreaming }) {
  const server = obsServer || livestreamRtmpDomain || 'rtmp://localhost/live';
  const key = streamKey || obsStreamKey || '';
  if (allowedToDoLivestreaming === false) {
    return (
      <div style={{ maxWidth: 720 }}>
        <PageTitle>Go live</PageTitle>
        <Panel><div className="yt-muted">You are not allowed to livestream on this instance.</div></Panel>
      </div>
    );
  }
  return (
    <div style={{ maxWidth: 720 }}>
      <PageTitle>Go live</PageTitle>
      <Panel>
        <p className="yt-muted">Stream to this RTMP endpoint with your broadcasting software:</p>
        <div className="yt-field"><label>Server</label><input readOnly value={server} onFocus={e => e.target.select()} /></div>
        <div className="yt-field"><label>Stream key</label><input readOnly value={key} onFocus={e => e.target.select()} /></div>
      </Panel>
    </div>
  );
}

export function LivestreamStaging() {
  return (
    <div style={{ maxWidth: 720 }}>
      <PageTitle>Staging</PageTitle>
      <Panel><div className="yt-muted">Livestream staging area.</div></Panel>
    </div>
  );
}
