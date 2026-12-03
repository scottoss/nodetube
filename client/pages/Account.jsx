import React, { useState } from 'react';
import VideoCard from '../components/VideoCard';
import { Avatar, Panel, PageTitle, Alert, EmptyState } from '../components/ui';
import { useShell } from '../shellContext';
import { apiPost, abbreviateNumber, numberWithCommas } from '../utils';
import { IconUpload, IconSubscriptions, IconHistory, IconBell, IconThumbsUpList, IconUser, IconVideoLibrary } from '../components/icons';

/* ---------------- Account settings ---------------- */

export function Account({ uploadServer, plusEnabled }) {
  const shell = useShell();
  const user = shell.user || {};

  const links = [
    { icon: <IconVideoLibrary />, label: 'Your channel', href: user.channelUrl ? `/user/${user.channelUrl}` : '/account', desc: 'Manage your public channel page' },
    { icon: <IconSubscriptions />, label: 'Subscriptions', href: '/media/subscribed', desc: 'Videos from channels you subscribe to' },
    { icon: <IconHistory />, label: 'History', href: '/account/viewHistory', desc: 'Videos you have watched' },
    { icon: <IconBell />, label: 'Notifications', href: '/notifications', desc: 'Activity on your channel' },
    { icon: <IconThumbsUpList />, label: 'React history', href: '/account/reactHistory', desc: 'Your past reactions' },
    { icon: <IconUpload />, label: 'Import video', href: '/importer', desc: 'Import from a URL' },
  ];

  return (
    <div>
      <PageTitle>Account</PageTitle>
      <div className="yt-flex" style={{ gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <Panel title="Profile" style={{ flex: '1 1 320px' }}>
          <div className="yt-flex" style={{ gap: 16, alignItems: 'center', marginBottom: 16 }}>
            <Avatar src={user.thumbnailUrl} name={user.channelName || user.channelUrl} size={64} />
            <div>
              <div className="yt-bold yt-text-lg">{user.channelName || user.channelUrl}</div>
              <div className="yt-muted yt-text-sm">@{user.channelUrl}</div>
              {user.email && <div className="yt-muted yt-text-sm">{user.email}</div>}
            </div>
          </div>
          <div className="yt-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div className="yt-muted yt-text-sm">Role</div><div>{user.role || 'user'}</div>
            <div className="yt-muted yt-text-sm">Email confirmed</div><div>{user.emailConfirmed ? 'Yes' : 'No'}</div>
            <div className="yt-muted yt-text-sm">Member since</div>
            <div>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</div>
          </div>
          <div className="yt-mt-16">
            <a className="yt-btn yt-btn--outline yt-btn--sm" href="/logout">Sign out</a>
          </div>
        </Panel>

        <div style={{ flex: '2 1 400px' }} className="yt-flex-col" >
          {links.map(l => (
            <a key={l.href} href={l.href} className="yt-panel" style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 12, color: 'inherit' }}>
              <div style={{ fontSize: 28, color: 'var(--yt-red)' }}>{l.icon}</div>
              <div>
                <div className="yt-bold">{l.label}</div>
                <div className="yt-muted yt-text-sm">{l.desc}</div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Channel page ---------------- */

function Pagination({ numbersArray, highlightedNumber, previousNumber, nextNumber, basePath, usePath }) {
  if (!numbersArray || !numbersArray.length) return null;
  const hrefFor = n => usePath ? `${basePath}/${n}` : `${basePath}?page=${n}`;
  const btn = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    minWidth: 36, height: 36, padding: '0 10px', borderRadius: 8,
    background: 'var(--chip-bg)', color: 'var(--text)', fontSize: 14, fontWeight: 500,
    border: 'none', textDecoration: 'none'
  };
  const active = { ...btn, background: 'var(--yt-red)', color: '#fff' };
  return (
    <div className="yt-flex" style={{ justifyContent: 'center', gap: 8, marginTop: 24 }}>
      {previousNumber != null && <a style={btn} href={hrefFor(previousNumber)}>‹</a>}
      {numbersArray.map(n => <a key={n} style={n === highlightedNumber ? active : btn} href={hrefFor(n)}>{n}</a>)}
      {nextNumber != null && <a style={btn} href={hrefFor(nextNumber)}>›</a>}
    </div>
  );
}

export function Channel({ channel, uploads, uploadServer, subscriberAmount, alreadySubbed, isUser, isAdmin, numbersArray, highlightedNumber, previousNumber, nextNumber, totalViews }) {
  const shell = useShell();
  const user = shell.user;
  const c = channel || {};
  const [subbed, setSubbed] = useState(!!alreadySubbed);
  const server = uploadServer || shell.uploadServer;

  const subscribe = async () => {
    if (!user) { window.location.href = '/login'; return; }
    const res = await apiPost('/api/subscribe', { channelUrl: c.channelUrl });
    if (['subscribed', 'unsubscribed', 'resubscribed'].includes(res)) setSubbed(s => !s);
  };

  return (
    <div>
      {/* banner */}
      <div style={{
        height: 120, borderRadius: 16, marginBottom: 16,
        background: 'linear-gradient(135deg, var(--chip-bg), var(--hover-strong))'
      }} />

      <div className="yt-flex" style={{ gap: 20, alignItems: 'center', marginBottom: 24, flexWrap: 'wrap' }}>
        <Avatar src={c.thumbnailUrl} name={c.channelName || c.channelUrl} size={96} />
        <div style={{ flex: 1, minWidth: 200 }}>
          <h1 className="yt-page-title" style={{ margin: 0 }}>{c.channelName || c.channelUrl}</h1>
          <div className="yt-muted">
            @{c.channelUrl}
            {subscriberAmount != null && ` · ${abbreviateNumber(subscriberAmount)} subscribers`}
            {totalViews != null && ` · ${numberWithCommas(totalViews)} total views`}
          </div>
          {c.channelDescription && <div className="yt-muted yt-text-sm yt-mt-8" style={{ maxWidth: 600 }}>{c.channelDescription}</div>}
        </div>
        {!isUser && (
          <button className={`yt-btn${subbed ? ' yt-btn--dark' : ' yt-btn--primary'}`} onClick={subscribe}>
            {subbed ? 'Subscribed' : 'Subscribe'}
          </button>
        )}
        {isUser && (
          <a className="yt-btn yt-btn--outline" href="/account">Channel settings</a>
        )}
      </div>

      <h2 className="yt-text-lg yt-bold yt-mb-16">Videos</h2>
      <div className="yt-grid">
        {(uploads || []).map(u => <VideoCard key={u._id || u.uniqueTag} upload={u} uploadServer={server} />)}
      </div>
      {(!uploads || !uploads.length) && (
        <EmptyState icon="📹" title="No videos yet" subtitle={isUser ? 'Upload your first video to get started.' : undefined} />
      )}
      <Pagination numbersArray={numbersArray} highlightedNumber={highlightedNumber}
        previousNumber={previousNumber} nextNumber={nextNumber} basePath={`/user/${c.channelUrl}`} />
    </div>
  );
}

/* ---------------- Subscriptions ---------------- */

export function Subscriptions({ uploads, uploadServer, numbersArray, highlightedNumber, previousNumber, nextNumber }) {
  const shell = useShell();
  const server = uploadServer || shell.uploadServer;
  return (
    <div>
      <PageTitle>Subscriptions</PageTitle>
      <div className="yt-grid">
        {(uploads || []).map(u => <VideoCard key={u._id || u.uniqueTag} upload={u} uploadServer={server} />)}
      </div>
      {(!uploads || !uploads.length) && (
        <EmptyState icon="📺" title="No subscription videos"
          subtitle="Subscribe to channels to see their latest uploads here."
          action={<a className="yt-btn yt-btn--primary" href="/channels">Browse channels</a>} />
      )}
      <Pagination numbersArray={numbersArray} highlightedNumber={highlightedNumber}
        previousNumber={previousNumber} nextNumber={nextNumber} basePath="/media/subscribed" usePath />
    </div>
  );
}

export function SubscriptionsByViews({ uploads, uploadServer }) {
  const shell = useShell();
  const server = uploadServer || shell.uploadServer;
  return (
    <div>
      <PageTitle>Subscriptions by views</PageTitle>
      <div className="yt-grid">
        {(uploads || []).map(u => <VideoCard key={u._id || u.uniqueTag} upload={u} uploadServer={server} />)}
      </div>
    </div>
  );
}

/* ---------------- Notifications ---------------- */

function notificationText(n) {
  const sender = n.sender && (n.sender.channelName || n.sender.channelUrl) || 'Someone';
  const uploadTitle = n.upload && n.upload.title ? ` on “${n.upload.title}”` : '';
  switch (n.type) {
    case 'comment': return `${sender} commented${uploadTitle}`;
    case 'react': return `${sender} reacted${uploadTitle}`;
    case 'subscription': return `${sender} subscribed to you`;
    case 'message': return `${sender} sent you a message`;
    default: return `${sender} interacted with you`;
  }
}

export function Notifications({ notifications }) {
  const list = notifications || [];
  return (
    <div>
      <PageTitle>Notifications</PageTitle>
      <div className="yt-panel" style={{ padding: 0 }}>
        {list.map(n => (
          <a key={n._id} href={n.upload ? `/user/${n.upload.uploader && n.upload.uploader.channelUrl}/${n.upload.uniqueTag}` : '#'}
            className="yt-flex" style={{
              gap: 16, padding: '14px 20px', borderBottom: '1px solid var(--border)',
              alignItems: 'center', color: 'inherit', textDecoration: 'none'
            }}>
            <Avatar src={n.sender && n.sender.thumbnailUrl} name={n.sender && (n.sender.channelName || n.sender.channelUrl)} size={40} />
            <div style={{ flex: 1 }}>
              <div>{notificationText(n)}</div>
              <div className="yt-muted yt-text-sm">{n.timeAgo}</div>
            </div>
            {!n.read && <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--yt-red)' }} />}
          </a>
        ))}
        {!list.length && <div className="yt-empty"><div className="yt-muted">No notifications</div></div>}
      </div>
    </div>
  );
}

/* ---------------- History ---------------- */

export function ViewHistory({ views }) {
  const shell = useShell();
  const server = shell.uploadServer;
  const uploads = (views || []).map(v => v.upload).filter(Boolean);
  return (
    <div>
      <PageTitle>History</PageTitle>
      <div className="yt-grid">
        {uploads.map(u => <VideoCard key={u._id || u.uniqueTag} upload={u} uploadServer={server} />)}
      </div>
      {!uploads.length && <EmptyState icon="🕘" title="No history yet" subtitle="Videos you watch will show up here." />}
    </div>
  );
}

export function ReactHistory({ reacts }) {
  const shell = useShell();
  const server = shell.uploadServer;
  const list = reacts || [];
  return (
    <div>
      <PageTitle>React history</PageTitle>
      <div className="yt-panel">
        {list.map(r => (
          <div key={r._id} className="yt-flex" style={{ gap: 16, padding: '10px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
            <img src={`/emojis/${r.react || 'like'}.jpg`} alt={r.react} style={{ width: 32, height: 32, borderRadius: '50%' }} />
            <div style={{ flex: 1 }}>
              You reacted <b>{r.react}</b> to
              {r.upload && <> <a href={`/user/${r.upload.uploader && r.upload.uploader.channelUrl}/${r.upload.uniqueTag}`}>{r.upload.title}</a></>}
            </div>
            <span className="yt-muted yt-text-sm">{r.timeAgo}</span>
          </div>
        ))}
        {!list.length && <div className="yt-empty"><div className="yt-muted">No reactions yet</div></div>}
      </div>
    </div>
  );
}

/* ---------------- Edit upload ---------------- */

export function EditUpload({ upload, uploadServer, categories, isAdminOrModerator }) {
  const shell = useShell();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  if (!upload) return <Alert type="error">Upload not found.</Alert>;

  const submit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = Object.fromEntries(fd.entries());
    const res = await apiPost(`/api/upload/${upload.uniqueTag}/edit`, body);
    if (res === 'success') setSaved(true);
    else setError(typeof res === 'string' ? res : 'Save failed');
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <PageTitle>Edit upload</PageTitle>
      {saved && <Alert type="success">Changes saved.</Alert>}
      {error && <Alert type="error">{error}</Alert>}
      <Panel>
        <form onSubmit={submit}>
          <input type="hidden" name="_csrf" value={shell.csrfToken || ''} />
          <div className="yt-field">
            <label>Title</label>
            <input name="title" defaultValue={upload.title} required />
          </div>
          <div className="yt-field">
            <label>Description</label>
            <textarea name="description" rows={6} defaultValue={upload.description || ''} />
          </div>
          <div className="yt-flex" style={{ gap: 16 }}>
            <div className="yt-field" style={{ flex: 1 }}>
              <label>Category</label>
              <select name="category" defaultValue={upload.category || ''}>
                <option value="">— Select —</option>
                {(categories || []).filter(c => c.name !== 'all' && c.name !== 'overview')
                  .map(c => <option key={c.name} value={c.name}>{c.displayName}</option>)}
              </select>
            </div>
            {isAdminOrModerator ? (
              <div className="yt-field" style={{ flex: 1 }}>
                <label>Sensitivity</label>
                <select name="rating" defaultValue={upload.rating || 'allAges'}>
                  <option value="allAges">All ages</option>
                  <option value="mature">Mature</option>
                  <option value="sensitive">Sensitive</option>
                </select>
              </div>
            ) : (
              <input type="hidden" name="rating" value={upload.rating || 'allAges'} />
            )}
          </div>
          {upload.uploader && upload.uploader.plan === 'plus' && (
            <div className="yt-field">
              <label>Visibility</label>
              <select name="visibility" defaultValue={upload.visibility || 'public'}>
                <option value="public">Public</option>
                <option value="unlisted">Unlisted</option>
                <option value="private">Private</option>
              </select>
            </div>
          )}
          <button className="yt-btn yt-btn--primary" type="submit">Save changes</button>
        </form>
      </Panel>
    </div>
  );
}

/* ---------------- Importer ---------------- */

export function Importer() {
  const shell = useShell();
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const submit = async e => {
    e.preventDefault();
    if (!url.trim()) return;
    setBusy(true);
    setMessage('');
    try {
      const body = new URLSearchParams({
        _csrf: shell.csrfToken || '',
        youtubeLink: url.trim(),
        sendPushNotifications: 'false',
        sendEmailNotifications: 'false'
      });
      const res = await fetch('/importer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        credentials: 'same-origin',
        body
      });
      const data = await res.json().catch(() => ({}));
      const tag = data.uniqueTag && data.uniqueTag.uniqueTag ? data.uniqueTag.uniqueTag : data.uniqueTag;
      if (tag === 'alreadyUploaded') setMessage('You have already uploaded that.');
      else if (tag === 'error' || tag === 'playlist') setMessage('That URL could not be imported.');
      else if (data.channelUrl && tag) window.location.href = `/user/${data.channelUrl}/${tag}`;
      else setMessage('Import started.');
    } catch (err) {
      setMessage('Import failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <PageTitle>Import video</PageTitle>
      <Panel>
        <p className="yt-muted">Paste a video URL (e.g. YouTube) to import it to your channel.</p>
        <form onSubmit={submit} className="yt-flex" style={{ gap: 8 }}>
          <input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://…" required
            style={{ flex: 1, height: 44, padding: '0 16px', border: '1px solid var(--border)', borderRadius: 22, background: 'var(--input-bg)', color: 'var(--text)', fontSize: 15 }} />
          <button className="yt-btn yt-btn--primary yt-btn--lg" type="submit" disabled={busy}>
            {busy ? 'Importing…' : 'Import'}
          </button>
        </form>
        {message && <div className="yt-mt-16 yt-muted">{message}</div>}
      </Panel>
    </div>
  );
}

export function Extra() {
  return (
    <div>
      <PageTitle>Extra</PageTitle>
      <Panel><div className="yt-muted">Nothing here yet.</div></Panel>
    </div>
  );
}
