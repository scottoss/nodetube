import React, { useState, useRef, useEffect } from 'react';
import VideoCard from '../components/VideoCard';
import { Avatar, Alert } from '../components/ui';
import { useShell } from '../shellContext';
import { apiPost, formatDuration, abbreviateNumber } from '../utils';
import {
  IconThumbUp, IconThumbDown, IconShare, IconDownload, IconFlag, IconMore, IconPlay
} from '../components/icons';

const EMOJIS = ['like', 'love', 'laugh', 'sad', 'dislike', 'disgust'];

function MediaPlayer({ upload, uploadServer, serverToUse }) {
  const channelUrl = upload.uploader && upload.uploader.channelUrl;
  const base = `${serverToUse || uploadServer}/${channelUrl}`;
  const videoRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const shell = useShell();

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => {
      setProgress(v.duration ? (v.currentTime / v.duration) * 100 : 0);
      if (shell.user && upload.uniqueTag && v.currentTime > 5) {
        apiPost('/api/updateLastWatchedTime', {
          secondsWatched: Math.floor(v.currentTime),
          uniqueTag: upload.uniqueTag
        }).catch(() => {});
      }
    };
    v.addEventListener('timeupdate', onTime);
    return () => v.removeEventListener('timeupdate', onTime);
  }, [upload.uniqueTag]);

  if (upload.fileType === 'video') {
    return (
      <div className="yt-player">
        <video
          ref={videoRef}
          controls
          playsInline
          preload="auto"
          poster={`${uploadServer}/${channelUrl}/${(upload.thumbnails && (upload.thumbnails.generated || upload.thumbnails.medium)) || ''}`}
          style={{ width: '100%', height: '100%', background: '#000' }}
        >
          <source src={`${base}/${upload.uniqueTag}.mp4`} type="video/mp4" />
          {upload.webVTTPath && (
            <track kind="captions" label="English" src={`${uploadServer}/${channelUrl}/${upload.webVTTPath}`} srcLang="en" default />
          )}
          <source src={`${base}/${upload.uniqueTag}${upload.fileExtension || '.mp4'}`} />
        </video>
        {progress > 0 && progress < 100 && (
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 4, background: 'rgba(255,255,255,0.3)' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: 'var(--yt-red)' }} />
          </div>
        )}
      </div>
    );
  }

  if (upload.fileType === 'audio') {
    return (
      <div className="yt-player" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: '#fff' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🎵</div>
          <div style={{ marginBottom: 16 }}>{upload.title}</div>
          <audio controls src={`${base}/${upload.uniqueTag}${upload.fileExtension || '.mp3'}`} style={{ width: '80%' }} />
        </div>
      </div>
    );
  }

  if (upload.fileType === 'image') {
    return (
      <div className="yt-player" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-secondary)' }}>
        <img src={`${base}/${upload.uniqueTag}${upload.fileExtension || ''}`} alt={upload.title}
          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
      </div>
    );
  }

  return (
    <div className="yt-player" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
      <div style={{ textAlign: 'center' }}>
        <IconPlay />
        <div className="yt-mt-8">This file is still processing…</div>
      </div>
    </div>
  );
}

function CommentItem({ comment, uploadId, isUploaderOrAdmin, currentUserId }) {
  const c = comment.commenter || {};
  const canDelete = isUploaderOrAdmin || (currentUserId && c._id === currentUserId);
  const [showReply, setShowReply] = useState(false);
  const [reply, setReply] = useState('');
  const [deleted, setDeleted] = useState(false);

  if (deleted || comment.visibility === 'removed') return null;

  const postReply = async e => {
    e.preventDefault();
    if (!reply.trim()) return;
    await apiPost('/api/comment', { comment: reply, upload: uploadId, commentId: comment.id || comment._id });
    window.location.reload();
  };

  const del = async () => {
    if (!confirm('Delete this comment?')) return;
    await apiPost('/api/comment/delete', { commentId: comment.id || comment._id, upload: uploadId });
    setDeleted(true);
  };

  return (
    <div className="yt-comment">
      <Avatar src={c.thumbnailUrl} name={c.channelName || c.channelUrl} size={40} />
      <div className="yt-comment__body">
        <div>
          <a className="yt-comment__author" href={c.channelUrl ? `/user/${c.channelUrl}` : '#'}>{c.channelName || c.channelUrl || 'Anonymous'}</a>
          <span className="yt-comment__time">{comment.timeAgo}</span>
        </div>
        <div className="yt-comment__text">{comment.text}</div>
        <div className="yt-comment__actions">
          {canDelete && <button className="yt-btn yt-btn--sm yt-btn--outline" onClick={del}>Delete</button>}
          <button className="yt-btn yt-btn--sm yt-btn--outline" onClick={() => setShowReply(s => !s)}>Reply</button>
        </div>
        {showReply && (
          <form onSubmit={postReply} className="yt-comment-form" style={{ marginTop: 8 }}>
            <input value={reply} onChange={e => setReply(e.target.value)} placeholder="Add a reply…" />
            <button className="yt-btn yt-btn--primary yt-btn--sm" type="submit">Reply</button>
          </form>
        )}
        {(comment.responses || []).filter(r => r.visibility !== 'removed').map(r => (
          <div key={r._id} className="yt-comment" style={{ marginTop: 12, marginLeft: 24 }}>
            <Avatar src={r.commenter && r.commenter.thumbnailUrl} name={r.commenter && (r.commenter.channelName || r.commenter.channelUrl)} size={32} />
            <div className="yt-comment__body">
              <div>
                <a className="yt-comment__author" href={r.commenter && r.commenter.channelUrl ? `/user/${r.commenter.channelUrl}` : '#'} style={{ fontSize: 13 }}>
                  {r.commenter ? (r.commenter.channelName || r.commenter.channelUrl) : 'Anonymous'}
                </a>
                <span className="yt-comment__time">{r.timeAgo}</span>
              </div>
              <div className="yt-comment__text" style={{ fontSize: 13 }}>{r.text}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Watch(props) {
  const {
    upload, channel, comments, currentReact, subscriberAmount, alreadySubbed, alreadyReported,
    isUser, isAdmin, isUploader, isUploaderOrAdmin, isUserOrAdmin, uploadServer, serverToUse,
    commentCount, lastWatchedTime, formattedLastWatchedTime, uploadedAtTime,
    viewingUserHasConfirmedEmail, amountOfPushSubscriptions, amountOfEmailSubscriptions,
    domainName, convertedRating, uploadFps
  } = props;

  const shell = useShell();
  const user = shell.user;
  const [subbed, setSubbed] = useState(!!alreadySubbed);
  const [reported, setReported] = useState(!!alreadyReported);
  const [reactEmoji, setReactEmoji] = useState(currentReact || null);
  const [descOpen, setDescOpen] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [showReport, setShowReport] = useState(false);

  if (!upload) return <Alert type="error">Upload not found.</Alert>;

  const channelInfo = channel || upload.uploader || {};
  const channelUrl = channelInfo.channelUrl || (upload.uploader && upload.uploader.channelUrl);
  const channelName = channelInfo.channelName || channelUrl;
  const channelThumb = channelInfo.thumbnailUrl || channelInfo.customThumbnail;

  const subscribe = async () => {
    if (!user) { window.location.href = '/login'; return; }
    const res = await apiPost('/api/subscribe', { channelUrl, uniqueTag: upload.uniqueTag });
    if (['subscribed', 'unsubscribed', 'resubscribed'].includes(res)) setSubbed(s => !s);
  };

  const react = async emoji => {
    if (!user) { window.location.href = '/login'; return; }
    const res = await apiPost(`/api/react/${upload._id}/${user._id || user.id}`, { emoji });
    if (['removed', 'changed', 'new react created'].includes(res)) {
      setReactEmoji(res === 'removed' ? null : emoji);
    }
  };

  const postComment = async e => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const res = await apiPost('/api/comment', { comment: newComment, upload: upload._id });
    if (res !== 'error' && res !== 'Comment failed, please try again.') {
      window.location.reload();
    } else {
      alert(typeof res === 'string' ? res : 'Comment failed');
    }
  };

  const sendReport = async () => {
    const res = await apiPost('/api/report', { uploadId: upload._id, reason: reportReason || 'Inappropriate content' });
    if (res === 'success') setReported(true);
    setShowReport(false);
  };

  const fileUrl = `${serverToUse || uploadServer}/${channelUrl}/${upload.uniqueTag}${upload.fileExtension || (upload.fileType === 'video' ? '.mp4' : '')}`;
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = encodeURIComponent(upload.title);

  const description = [
    upload.description,
    uploadedAtTime ? `Uploaded ${uploadedAtTime}` : null,
    upload.bitrateInKbps ? `${Math.round(upload.bitrateInKbps / 1000 * 10) / 10} Mbps` : null,
    upload.fileSize ? `${(upload.fileSize / 1024 / 1024).toFixed(1)} MB` : null,
  ].filter(Boolean).join('\n\n');

  return (
    <div className="yt-watch">
      <div className="yt-watch__main">
        <MediaPlayer upload={upload} uploadServer={uploadServer} serverToUse={serverToUse} />

        <h1 className="yt-watch__title">{upload.title}</h1>

        <div className="yt-watch__row">
          <div className="yt-watch__channel">
            <a href={`/user/${channelUrl}`} className="yt-watch__channel-avatar">
              {channelThumb ? <img src={channelThumb} alt="" /> : <span>{(channelName || '?').charAt(0).toUpperCase()}</span>}
            </a>
            <div>
              <a href={`/user/${channelUrl}`} className="yt-watch__channel-name" style={{ color: 'var(--text)' }}>{channelName}</a>
              <div className="yt-watch__channel-subs">
                {subscriberAmount != null && `${abbreviateNumber(subscriberAmount)} subscribers`}
              </div>
            </div>
            <button className={`yt-btn yt-btn--sm${subbed ? ' yt-btn--dark' : ' yt-btn--primary'}`} onClick={subscribe} style={{ marginLeft: 12 }}>
              {subbed ? 'Subscribed' : 'Subscribe'}
            </button>
          </div>

          <div className="yt-actions">
            <div className="yt-action-group">
              <button className={reactEmoji === 'like' ? 'is-active' : ''} onClick={() => react('like')} title="Like">
                <IconThumbUp />
              </button>
              <button className={reactEmoji === 'dislike' ? 'is-active' : ''} onClick={() => react('dislike')} title="Dislike">
                <IconThumbDown />
              </button>
            </div>
            <button className="yt-btn yt-btn--sm" onClick={() => {
              if (navigator.share) navigator.share({ title: upload.title, url: shareUrl }).catch(() => {});
              else { navigator.clipboard && navigator.clipboard.writeText(shareUrl); alert('Link copied'); }
            }}>
              <IconShare /> Share
            </button>
            <a className="yt-btn yt-btn--sm" href={fileUrl} download>
              <IconDownload /> Download
            </a>
            <button className="yt-btn yt-btn--sm" onClick={() => setShowReport(s => !s)}>
              <IconFlag /> Report
            </button>
          </div>
        </div>

        {showReport && (
          <div className="yt-panel yt-mt-16">
            <div className="yt-panel__title">Report this {upload.fileType}</div>
            <div className="yt-field">
              <textarea value={reportReason} onChange={e => setReportReason(e.target.value)}
                placeholder="Why are you reporting this?" rows={3} />
            </div>
            <div className="yt-flex" style={{ gap: 8 }}>
              <button className="yt-btn yt-btn--primary yt-btn--sm" onClick={sendReport} disabled={reported}>
                {reported ? 'Reported' : 'Submit report'}
              </button>
              <button className="yt-btn yt-btn--outline yt-btn--sm" onClick={() => setShowReport(false)}>Cancel</button>
            </div>
          </div>
        )}

        {/* emoji reacts */}
        <div className="yt-actions yt-mt-16">
          {EMOJIS.map(e => (
            <button key={e} onClick={() => react(e)} title={e}
              style={{
                width: 40, height: 40, borderRadius: '50%', border: 'none', background: 'transparent',
                cursor: 'pointer', padding: 4, opacity: reactEmoji === e ? 1 : 0.75,
                outline: reactEmoji === e ? '2px solid var(--yt-red)' : 'none'
              }}>
              <img src={`/emojis/${e}.jpg`} alt={e} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
            </button>
          ))}
        </div>

        {/* description */}
        <div className="yt-desc" onClick={() => setDescOpen(o => !o)}>
          <div className="yt-bold" style={{ marginBottom: 4 }}>
            {abbreviateNumber(upload.legitViewAmount != null ? upload.legitViewAmount : (upload.views || 0))} views · {upload.timeAgo}
            {upload.formattedDuration ? ` · ${upload.formattedDuration}` : ''}
          </div>
          <div style={{ whiteSpace: 'pre-wrap' }}>{descOpen || description.length < 200 ? description : description.slice(0, 200) + '…'}</div>
          {description.length > 200 && <div className="yt-bold yt-mt-8">{descOpen ? 'Show less' : '...more'}</div>}
        </div>

        {/* comments */}
        <div className="yt-comments">
          <div className="yt-comments__header">
            {commentCount != null ? `${commentCount} Comments` : 'Comments'}
          </div>

          {user ? (
            <form className="yt-comment-form" onSubmit={postComment}>
              <Avatar src={user.thumbnailUrl} name={user.channelName || user.channelUrl} size={40} />
              <input value={newComment} onChange={e => setNewComment(e.target.value)}
                placeholder="Add a comment…" />
              <button className="yt-btn yt-btn--primary yt-btn--sm" type="submit">Comment</button>
            </form>
          ) : (
            <Alert type="info">
              <a href="/login" className="yt-bold">Sign in</a> to comment.
            </Alert>
          )}

          {(comments || []).map(c => (
            <CommentItem key={c._id} comment={c} uploadId={upload._id}
              isUploaderOrAdmin={isUploaderOrAdmin} currentUserId={user && (user._id || user.id)} />
          ))}

          {(!comments || !comments.length) && (
            <div className="yt-empty" style={{ padding: '40px 20px' }}>
              <div className="yt-muted">No comments yet. Be the first!</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
