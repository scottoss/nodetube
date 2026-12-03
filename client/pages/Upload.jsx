import React, { useState, useRef, useEffect } from 'react';
import { useShell } from '../shellContext';
import { PageTitle, Panel, Alert } from '../components/ui';

export default function Upload({ uploadUrl, categories, maxRatingAllowed, plusEnabled, maxSize }) {
  const shell = useShell();
  const user = shell.user || {};
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [rating, setRating] = useState(maxRatingAllowed === 'SFW' ? 'allAges' : '');
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [thumbnail, setThumbnail] = useState(null);
  const [progress, setProgress] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const resumableRef = useRef(null);
  const fileInputRef = useRef(null);
  const thumbInputRef = useRef(null);

  useEffect(() => {
    const s = document.createElement('script');
    s.src = '/js/lib/resumable.js';
    document.body.appendChild(s);
    return () => s.remove();
  }, []);

  const catList = categories || [];
  const selectedCat = catList.find(c => c.name === category);
  const subcats = (selectedCat && selectedCat.subcategories) || [];

  const startUpload = () => {
    setError('');
    setStatus('');
    if (!file) { setError('Please choose a file first.'); return; }
    if (!title.trim()) { setError('Please enter a title.'); return; }
    if (!rating) { setError('Please select a rating.'); return; }
    if (typeof Resumable === 'undefined') { setError('Upload library not loaded yet, try again.'); return; }

    const r = new Resumable({
      target: uploadUrl || '/upload',
      chunkSize: 25 * 1000 * 1000,
      simultaneousUploads: 1,
      testChunks: false,
      throttleProgressCallbacks: 100,
      maxFiles: 1,
      maxFileSize: (maxSize || 500) * 1024 * 1024,
      maxFileSizeErrorCallback: () => setError(`Please upload a file smaller than ${maxSize || 500} MB`)
    });

    if (!r.support) {
      setError("Sorry, your browser isn't supported currently, please update your browser");
      return;
    }

    resumableRef.current = r;
    setProgress(0);
    setStatus('Uploading…');

    r.on('fileProgress', f => setProgress(Math.round(f.progress() * 100)));

    r.on('fileSuccess', async (f, response) => {
      try {
        const data = JSON.parse(response);
        if (data.message === 'ALREADY-UPLOADED') {
          setError('Sorry, this file has already been uploaded.');
          setStatus('');
          setProgress(null);
          return;
        }
        const redirectUrl = data.url;
        if (thumbnail && redirectUrl) {
          const fd = new FormData();
          fd.append('thumbnailFile', thumbnail);
          fd.append('uploadUniqueTag', data.uniqueTag);
          await fetch('/api/uploadFileThumbnail', { method: 'POST', body: fd, credentials: 'same-origin' }).catch(() => {});
        }
        if (redirectUrl) window.location.href = redirectUrl;
      } catch (e) {
        setError('Upload finished but response could not be parsed.');
        setStatus('');
      }
    });

    r.on('fileRetry', () => setStatus('Connection issue — retrying…'));

    r.on('fileError', (f, response) => {
      let msg = 'Upload failed.';
      try {
        const data = JSON.parse(response);
        if (data.message === 'UNKNOWN-FILETYPE') msg = 'Sorry, this file type is not supported.';
        else if (data.message) msg = data.message;
      } catch (e) {}
      setError(msg);
      setStatus('');
      setProgress(null);
    });

    r.opts.query = {
      title: title.trim(),
      description,
      uploadToken: user.uploadToken || '',
      visibility: visibility || 'public',
      rating,
      category: category || 'uncategorized',
      subcategory: subcategory || 'uncategorized'
    };

    r.addFile(file);
    r.upload();
  };

  const canShowThumb = file && file.type && file.type.startsWith('video');
  const ratingOptions = [];
  if (user.privs && user.privs.safeForWorkUpload !== false) ratingOptions.push({ value: 'allAges', label: 'Safe for work' });
  if (maxRatingAllowed === 'NSFW' || maxRatingAllowed === 'SENS') ratingOptions.push({ value: 'mature', label: 'Not safe for work (18+)' });
  if (maxRatingAllowed === 'SENS') ratingOptions.push({ value: 'sensitive', label: 'Sensitive / shocking (18+)' });
  if (!ratingOptions.length) ratingOptions.push({ value: 'allAges', label: 'Safe for work' });

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <PageTitle>Upload</PageTitle>
      {error && <Alert type="error">{error}</Alert>}
      {status && <Alert type="info">{status} {progress != null && `${progress}%`}</Alert>}

      <Panel>
        <div
          onClick={() => fileInputRef.current && fileInputRef.current.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files && e.dataTransfer.files[0]; if (f) setFile(f); }}
          style={{
            border: '2px dashed var(--border)', borderRadius: 16, padding: '48px 24px',
            textAlign: 'center', cursor: 'pointer', background: 'var(--surface-2)', marginBottom: 24
          }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📹</div>
          <div className="yt-bold yt-text-lg">{file ? file.name : 'Select or drop a file to upload'}</div>
          <div className="yt-muted yt-text-sm yt-mt-8">Video, audio or image · up to {maxSize || 500} MB</div>
          <input ref={fileInputRef} type="file" style={{ display: 'none' }}
            onChange={e => setFile(e.target.files && e.target.files[0])} />
        </div>

        <div className="yt-field">
          <label>Title *</label>
          <input value={title} onChange={e => setTitle(e.target.value)} maxLength={100} required />
        </div>

        {plusEnabled !== false && user.plan === 'plus' && (
          <div className="yt-field">
            <label>Visibility</label>
            <div className="yt-flex" style={{ gap: 16 }}>
              {[['public', 'Public'], ['unlisted', 'Unlisted'], ['private', 'Private']].map(([v, l]) => (
                <label key={v} className="yt-flex" style={{ gap: 6, alignItems: 'center' }}>
                  <input type="radio" name="visibility" checked={visibility === v} onChange={() => setVisibility(v)} /> {l}
                </label>
              ))}
            </div>
          </div>
        )}

        {canShowThumb && (
          <div className="yt-field">
            <label>Custom thumbnail (optional)</label>
            <input ref={thumbInputRef} type="file" accept="image/*" onChange={e => setThumbnail(e.target.files && e.target.files[0])} />
          </div>
        )}

        <div className="yt-field">
          <label>Category</label>
          <select value={category} onChange={e => { setCategory(e.target.value); setSubcategory(''); }}>
            <option value="">— Select —</option>
            {catList.filter(c => c.displayName !== 'All Uploads' && c.displayName !== 'Category Overview')
              .map(c => <option key={c.name} value={c.name}>{c.displayName}</option>)}
          </select>
        </div>

        {subcats.length > 0 && (
          <div className="yt-field">
            <label>Subcategory (optional)</label>
            <div className="yt-flex" style={{ gap: 16, flexWrap: 'wrap' }}>
              {subcats.map(s => (
                <label key={s.name} className="yt-flex" style={{ gap: 6, alignItems: 'center' }}>
                  <input type="radio" name="subcategory" checked={subcategory === s.name} onChange={() => setSubcategory(s.name)} /> {s.displayName}
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="yt-field">
          <label>Rating *</label>
          <div className="yt-flex" style={{ gap: 16, flexWrap: 'wrap' }}>
            {ratingOptions.map(r => (
              <label key={r.value} className="yt-flex" style={{ gap: 6, alignItems: 'center' }}>
                <input type="radio" name="rating" checked={rating === r.value} onChange={() => setRating(r.value)} /> {r.label}
              </label>
            ))}
          </div>
          {maxRatingAllowed === 'SFW' && (
            <div className="yt-muted yt-text-sm yt-mt-8">This instance is Safe For Work only.</div>
          )}
        </div>

        <div className="yt-field">
          <label>Description</label>
          <textarea rows={6} maxLength={2000} value={description} onChange={e => setDescription(e.target.value)} />
        </div>

        {progress != null && (
          <div style={{ height: 8, borderRadius: 4, background: 'var(--progress-track)', marginBottom: 16, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: 'var(--yt-red)', transition: 'width .2s' }} />
          </div>
        )}

        <button className="yt-btn yt-btn--primary yt-btn--lg" onClick={startUpload} disabled={!!status}>
          {status ? 'Uploading…' : 'Upload'}
        </button>
      </Panel>
    </div>
  );
}
