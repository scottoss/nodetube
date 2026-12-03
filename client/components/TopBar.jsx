import React, { useState } from 'react';
import { useTheme } from '../theme';
import {
  IconMenu, IconSearch, IconCreate, IconBell, IconMoon, IconSun, IconUser, IconSettings, IconHelp
} from './icons';
import { UserAvatar } from './ui';

export default function TopBar({ shell, onMenuClick }) {
  const { theme, toggle } = useTheme();
  const user = shell.user;
  const [query, setQuery] = useState('');

  const submitSearch = e => {
    e.preventDefault();
    if (query.trim()) window.location.href = `/search?searchQuery=${encodeURIComponent(query.trim())}`;
  };

  return (
    <header className="yt-topbar">
      <div className="yt-topbar__left">
        <button className="yt-icon-btn" onClick={onMenuClick} aria-label="Menu">
          <IconMenu />
        </button>
        <a className="yt-logo" href="/">
          <span className="yt-logo__mark">▶</span>
          <span>{shell.brandName || 'NodeTube'}</span>
        </a>
      </div>

      <form className="yt-search" onSubmit={submitSearch}>
        <div className="yt-search__form">
          <div className="yt-search__input-wrap">
            <input
              className="yt-search__input"
              type="text"
              placeholder="Search"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
          <button className="yt-search__btn" type="submit" aria-label="Search">
            <IconSearch />
          </button>
        </div>
      </form>

      <div className="yt-topbar__right">
        <button className="yt-icon-btn" onClick={toggle} aria-label="Toggle theme">
          {theme === 'dark' ? <IconSun /> : <IconMoon />}
        </button>
        {user ? (
          <>
            <a className="yt-icon-btn" href="/notifications" aria-label="Notifications">
              <IconBell />
              {shell.unreadNotifAmount > 0 && (
                <span style={{
                  position: 'absolute', top: 6, right: 4, background: 'var(--yt-red)',
                  color: '#fff', fontSize: 10, fontWeight: 700, borderRadius: 8,
                  padding: '1px 5px', minWidth: 16, textAlign: 'center'
                }}>{shell.unreadNotifAmount > 99 ? '99+' : shell.unreadNotifAmount}</span>
              )}
            </a>
            <a className="yt-btn yt-btn--primary yt-btn--sm" href="/upload">
              <IconCreate /> Create
            </a>
            <a href={user.channelUrl ? `/user/${user.channelUrl}` : '/account'} aria-label="Account">
              <UserAvatar user={user} />
            </a>
          </>
        ) : (
          <>
            <a className="yt-btn yt-btn--outline yt-btn--sm" href="/login">Sign in</a>
            <a className="yt-btn yt-btn--primary yt-btn--sm" href="/signup">Sign up</a>
          </>
        )}
      </div>
    </header>
  );
}
