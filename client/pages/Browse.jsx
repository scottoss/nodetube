import React from 'react';
import VideoCard from '../components/VideoCard';
import { useShell } from '../shellContext';
import { PageTitle } from '../components/ui';

function Pagination({ addressPrepend, numbersArray, highlightedNumber, previousNumber, nextNumber, query = {} }) {
  if (!numbersArray || !numbersArray.length) return null;
  const qs = new URLSearchParams(query).toString();
  const href = n => `${addressPrepend}/${n}${qs ? `?${qs}` : ''}`;
  const btn = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    minWidth: 36, height: 36, padding: '0 10px', borderRadius: 8,
    background: 'var(--chip-bg)', color: 'var(--text)', fontSize: 14, fontWeight: 500,
    border: 'none', textDecoration: 'none'
  };
  const active = { ...btn, background: 'var(--yt-red)', color: '#fff' };

  return (
    <div className="yt-flex" style={{ justifyContent: 'center', gap: 8, marginTop: 32 }}>
      {previousNumber != null && <a style={btn} href={href(previousNumber)}>‹</a>}
      {numbersArray.map(n => (
        <a key={n} style={n === highlightedNumber ? active : btn} href={href(n)}>{n}</a>
      ))}
      {nextNumber != null && <a style={btn} href={href(nextNumber)}>›</a>}
    </div>
  );
}

function UploadGrid({ uploads, uploadServer, emptyTitle = 'Nothing here yet', emptySubtitle }) {
  const list = Array.isArray(uploads) ? uploads : [];
  if (!list.length) {
    return (
      <div className="yt-empty">
        <div className="yt-empty__icon">🎞️</div>
        <div className="yt-text-lg yt-bold">{emptyTitle}</div>
        {emptySubtitle && <div className="yt-mt-8 yt-muted">{emptySubtitle}</div>}
      </div>
    );
  }
  return (
    <div className="yt-grid">
      {list.map(u => <VideoCard key={u._id || u.uniqueTag} upload={u} uploadServer={uploadServer} />)}
    </div>
  );
}

const MEDIA_TYPES = [['all', 'All'], ['video', 'Videos'], ['audio', 'Audio'], ['image', 'Images']];
const WITHIN_TYPES = [['1hour', 'Last hour'], ['24hour', 'Last 24 hours'], ['1week', 'Last week'], ['1month', 'Last month'], ['alltime', 'All time']];

function FilterBar({ basePath, query, categories, showWithin, within }) {
  const mk = extra => {
    const q = { ...query, ...extra };
    Object.keys(q).forEach(k => { if (q[k] == null || q[k] === '') delete q[k]; });
    const s = new URLSearchParams(q).toString();
    return `${basePath}/1${s ? `?${s}` : ''}`;
  };
  const chip = active => `yt-chip${active ? ' yt-chip--active' : ''}`;
  const cats = (categories || []).filter(c => c.name !== 'all' && c.name !== 'overview');

  return (
    <div style={{ marginBottom: 20 }}>
      <div className="yt-chips" style={{ marginBottom: 8 }}>
        {MEDIA_TYPES.map(([v, l]) => (
          <a key={v} className={chip((query.media || 'all') === v)} href={mk({ media: v })}>{l}</a>
        ))}
      </div>
      {cats.length > 0 && (
        <div className="yt-chips" style={{ marginBottom: 8 }}>
          <a className={chip(!query.category || query.category === 'all' || query.category === 'overview')} href={mk({ category: 'all' })}>All categories</a>
          {cats.map(c => (
            <a key={c.name} className={chip(query.category === c.name)} href={mk({ category: c.name })}>{c.displayName}</a>
          ))}
        </div>
      )}
      {showWithin && (
        <div className="yt-chips">
          {WITHIN_TYPES.map(([v, l]) => (
            <a key={v} className={chip((within || '24hour') === v)} href={mk({ within: v })}>{l}</a>
          ))}
        </div>
      )}
    </div>
  );
}

function SectionedUploads({ uploads, categories, uploadServer, basePath, query }) {
  // uploads is { categoryName: [uploads] } — render a section per category
  const shell = useShell();
  const server = uploadServer || shell.uploadServer;
  const catByName = {};
  (categories || []).forEach(c => { catByName[c.name] = c; });

  const sections = Object.keys(uploads || {}).filter(k => uploads[k] && uploads[k].length);
  if (!sections.length) {
    return <UploadGrid uploads={[]} uploadServer={server} />;
  }

  return (
    <div>
      {sections.map(catName => {
        const cat = catByName[catName] || { name: catName, displayName: catName };
        const href = `${basePath}/1?${new URLSearchParams({ ...query, category: catName }).toString()}`;
        return (
          <div key={catName} style={{ marginBottom: 32 }}>
            <a href={href} className="yt-text-xl yt-bold" style={{ display: 'block', marginBottom: 12, color: 'var(--text)', textDecoration: 'none' }}>
              {cat.displayName}
            </a>
            <div className="yt-grid">
              {uploads[catName].map(u => u.uploader ? <VideoCard key={u._id || u.uniqueTag} upload={u} uploadServer={server} /> : null)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Recent({
  uploads, uploadServer, numbersArray, highlightedNumber, previousNumber, nextNumber,
  addressPrepend, media, mediaType, categories, category, isACategory, within
}) {
  const shell = useShell();
  const server = uploadServer || shell.uploadServer;
  const basePath = addressPrepend || '/media/recent';
  const query = { media: mediaType || media || 'all', category: category || '', within: within || '' };
  const showSections = !isACategory || !category || category === 'overview' || category === 'all';

  return (
    <div>
      <PageTitle>Recent uploads</PageTitle>
      <FilterBar basePath={basePath} query={query} categories={categories} />
      {showSections && !Array.isArray(uploads)
        ? <SectionedUploads uploads={uploads} categories={categories} uploadServer={server} basePath={basePath} query={query} />
        : <UploadGrid uploads={uploads} uploadServer={server} />}
      <Pagination addressPrepend={basePath} numbersArray={numbersArray}
        highlightedNumber={highlightedNumber} previousNumber={previousNumber} nextNumber={nextNumber}
        query={query} />
    </div>
  );
}

export function Popular({
  uploads, uploadServer, numbersArray, highlightedNumber, previousNumber, nextNumber,
  addressPrepend, title, categories, category, isACategory, media, mediaType, within, withinString
}) {
  const shell = useShell();
  const server = uploadServer || shell.uploadServer;
  const basePath = addressPrepend || '/media/popular';
  const query = { media: mediaType || media || 'all', category: category || '', within: within || '24hour' };
  const showSections = !isACategory || !category || category === 'overview' || category === 'all';

  return (
    <div>
      <PageTitle>
        {title || 'Popular uploads'}
        {withinString && <span className="yt-muted yt-text-sm" style={{ fontWeight: 400, marginLeft: 12 }}>{withinString}</span>}
      </PageTitle>
      <FilterBar basePath={basePath} query={query} categories={categories} showWithin within={within} />
      {showSections && !Array.isArray(uploads)
        ? <SectionedUploads uploads={uploads} categories={categories} uploadServer={server} basePath={basePath} query={query} />
        : <UploadGrid uploads={uploads} uploadServer={server} />}
      <Pagination addressPrepend={basePath} numbersArray={numbersArray}
        highlightedNumber={highlightedNumber} previousNumber={previousNumber} nextNumber={nextNumber}
        query={query} />
    </div>
  );
}

export function Search({ uploads, channels, searchQuery, orderBy, orderByEnglishString, media, searchType, mediaType, totalUploadsAmount, uploadServer }) {
  const shell = useShell();
  const server = uploadServer || shell.uploadServer;

  const tabs = [
    { label: 'Uploads', value: 'upload' },
    { label: 'Channels', value: 'user' },
  ];
  const activeTab = searchType === 'user' ? 'user' : 'upload';
  const tabQs = `searchQuery=${encodeURIComponent(searchQuery || '')}&searchType=`;

  return (
    <div>
      <PageTitle>
        {searchQuery ? <>Results for "{searchQuery}"</> : 'Search'}
        {orderByEnglishString && <span className="yt-muted yt-text-sm" style={{ fontWeight: 400, marginLeft: 12 }}>{orderByEnglishString}</span>}
      </PageTitle>

      {searchQuery && (
        <div className="yt-chips" style={{ marginBottom: 8 }}>
          <a className={`yt-chip${activeTab === 'upload' ? ' yt-chip--active' : ''}`}
            href={`/search?${tabQs}upload&orderBy=${orderBy || 'newToOld'}`}>Uploads</a>
          <a className={`yt-chip${activeTab === 'user' ? ' yt-chip--active' : ''}`}
            href={`/search?${tabQs}user&orderBy=${orderBy || 'newToOld'}`}>Channels</a>
        </div>
      )}

      {activeTab === 'user' ? (
        <div className="yt-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
          {(channels || []).map(c => (
            <a key={c._id} href={`/user/${c.channelUrl}`} className="yt-panel" style={{ display: 'flex', gap: 16, alignItems: 'center', textDecoration: 'none', color: 'inherit' }}>
              <div className="yt-card__avatar" style={{ width: 64, height: 64, fontSize: 28 }}>
                {c.thumbnailUrl ? <img src={c.thumbnailUrl} alt="" /> : <span>{(c.channelName || c.channelUrl || '?').charAt(0).toUpperCase()}</span>}
              </div>
              <div>
                <div className="yt-bold yt-text-lg">{c.channelName || c.channelUrl}</div>
                <div className="yt-muted yt-text-sm">@{c.channelUrl}</div>
                {c.channelDescription && <div className="yt-muted yt-text-sm yt-truncate" style={{ maxWidth: 300 }}>{c.channelDescription}</div>}
              </div>
            </a>
          ))}
          {(!channels || !channels.length) && (
            <div className="yt-empty" style={{ gridColumn: '1 / -1' }}>
              <div className="yt-empty__icon">🔍</div>
              <div className="yt-text-lg yt-bold">No channels found</div>
            </div>
          )}
        </div>
      ) : (
        <UploadGrid uploads={uploads} uploadServer={server} emptyTitle="No results found" />
      )}

      {totalUploadsAmount != null && totalUploadsAmount > 0 && (
        <div className="yt-muted yt-text-sm yt-mt-16">{totalUploadsAmount} result{totalUploadsAmount === 1 ? '' : 's'}</div>
      )}
    </div>
  );
}
