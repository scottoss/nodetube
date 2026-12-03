import React from 'react';
import { abbreviateNumber, formatDuration } from '../utils';

export function getUploadHref(upload) {
  const channelUrl = upload.uploader && upload.uploader.channelUrl;
  const base = upload.pathToUploader || (channelUrl ? `/user/${channelUrl}` : '/');
  return `${base}/${upload.uniqueTag}`;
}

export function getThumbnailSrc(upload, uploadServer) {
  const server = uploadServer || '/uploads';
  const channelUrl = upload.uploader && upload.uploader.channelUrl;
  const dir = `${server}/${channelUrl || ''}`.replace(/\/$/, '');

  const t = upload.thumbnails || {};
  const thumb = t.custom || t.generated || t.medium;

  if (thumb) return `${dir}/${thumb}`;

  switch (upload.fileType) {
    case 'video':
      return upload.thumbnailUrl ? upload.thumbnailUrl : '/images/no_img.png';
    case 'image':
      return `${dir}/${upload.uniqueTag}${upload.fileExtension || ''}`;
    case 'audio':
      return '/images/headphone.png';
    default:
      return '/images/no_img.png';
  }
}

export default function VideoCard({ upload, uploadServer, compact = false, showChannel = true }) {
  if (!upload) return null;

  const channel = upload.uploader || {};
  const thumbSrc = getThumbnailSrc(upload, uploadServer);
  const duration = upload.formattedDuration || formatDuration(upload.durationInSeconds);
  const views = upload.legitViewAmount != null ? upload.legitViewAmount : (upload.views || 0);
  const progress = upload.durationInSeconds && upload.lastWatchedTime
    ? Math.min(100, (upload.lastWatchedTime / upload.durationInSeconds) * 100)
    : 0;

  return (
    <a className={`yt-card${compact ? ' yt-card--compact' : ''}`} href={getUploadHref(upload)}>
      <div className="yt-card__thumb-wrap">
        <img src={thumbSrc} alt={upload.title || ''} loading="lazy" />
        {duration && <span className="yt-card__duration">{duration}</span>}
        {progress > 0 && (
          <div className="yt-card__progress"><div style={{ width: `${progress}%` }} /></div>
        )}
      </div>
      <div className="yt-card__meta">
        {showChannel && (
          <div className="yt-card__avatar">
            {channel.thumbnailUrl
              ? <img src={channel.thumbnailUrl} alt="" />
              : <span>{(channel.channelName || channel.channelUrl || '?').charAt(0).toUpperCase()}</span>}
          </div>
        )}
        <div className="yt-card__text">
          <div className="yt-card__title">{upload.title}</div>
          {showChannel && (
            <div className="yt-card__channel">
              <a href={`/user/${channel.channelUrl}`} onClick={e => e.stopPropagation()}>
                {channel.channelName || channel.channelUrl}
              </a>
            </div>
          )}
          <div className="yt-card__stats">
            {abbreviateNumber(views)} views{upload.timeAgo ? ` · ${upload.timeAgo}` : ''}
          </div>
        </div>
      </div>
    </a>
  );
}
