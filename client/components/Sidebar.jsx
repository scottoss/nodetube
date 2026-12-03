import React from 'react';
import {
  IconHome, IconFlame, IconSubscriptions, IconHistory, IconThumbsUpList,
  IconVideoLibrary, IconUser, IconSettings, IconHelp
} from './icons';

function Item({ icon, label, href, active }) {
  return (
    <a className={`yt-sidebar__item${active ? ' yt-sidebar__item--active' : ''}`} href={href}>
      {icon}
      <span>{label}</span>
    </a>
  );
}

export default function Sidebar({ shell, mini, pageName }) {
  const user = shell.user;

  const mainItems = [
    { icon: <IconHome />, label: 'Home', href: '/', active: pageName === 'Home' || pageName === 'Globe' },
    { icon: <IconFlame />, label: 'Trending', href: '/media/popular', active: pageName === 'Popular' },
    { icon: <IconSubscriptions />, label: 'Subscriptions', href: '/media/subscribed', active: pageName === 'Subscriptions' },
  ];

  const libraryItems = user ? [
    { icon: <IconHistory />, label: 'History', href: '/account/viewHistory', active: pageName === 'ViewHistory' },
    { icon: <IconVideoLibrary />, label: 'Your channel', href: user.channelUrl ? `/user/${user.channelUrl}` : '/account', active: pageName === 'Channel' },
    { icon: <IconThumbsUpList />, label: 'React history', href: '/account/reactHistory', active: pageName === 'ReactHistory' },
    { icon: <IconSubscriptions />, label: 'Subscriptions', href: '/media/subscribed', active: pageName === 'Subscriptions' },
  ] : [];

  const subs = (user && user.subscriptions) || [];
  const subChannels = subs.map(s => s.channel || s.uploader || s).filter(Boolean);

  return (
    <nav className={`yt-sidebar${mini ? ' yt-sidebar--mini' : ''}`}>
      <div className="yt-sidebar__section yt-flex-col" style={{ gap: 2 }}>
        {mainItems.map(i => <Item key={i.label} {...i} />)}
      </div>

      {user && (
        <>
          <div className="yt-sidebar__divider" />
          <div className="yt-sidebar__section yt-flex-col" style={{ gap: 2 }}>
            <div className="yt-sidebar__title">You</div>
            {libraryItems.map(i => <Item key={i.label} {...i} />)}
          </div>
        </>
      )}

      {subChannels.length > 0 && (
        <>
          <div className="yt-sidebar__divider" />
          <div className="yt-sidebar__section">
            <div className="yt-sidebar__title">Subscriptions</div>
            <div className="yt-sub-list">
              {subChannels.map((c, idx) => {
                const channelUrl = c.channelUrl || c;
                const name = c.channelName || channelUrl;
                return (
                  <a key={idx} className="yt-sub-item" href={channelUrl && channelUrl.startsWith('/') ? channelUrl : `/user/${channelUrl}`}>
                    <img src={c.thumbnailUrl} alt="" onError={e => { e.target.style.display = 'none'; }} />
                    <span className="yt-sub-item__name">{name}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </>
      )}

      <div className="yt-sidebar__divider" />
      <div className="yt-sidebar__section yt-flex-col" style={{ gap: 2 }}>
        {user ? (
          <>
            <Item icon={<IconSettings />} label="Settings" href="/account" active={pageName === 'Account'} />
            <Item icon={<IconUser />} label="Switch account" href="/logout" />
          </>
        ) : (
          <Item icon={<IconUser />} label="Sign in" href="/login" />
        )}
        <Item icon={<IconHelp />} label="Help" href="/help" />
      </div>

      <div className="yt-sidebar__section yt-text-sm yt-muted" style={{ padding: '12px 24px' }}>
        <div>{shell.brandName || 'NodeTube'}</div>
        <div style={{ marginTop: 8 }}>© {new Date().getFullYear()}</div>
      </div>
    </nav>
  );
}
