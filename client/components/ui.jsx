import React from 'react';
import { IconUser } from './icons';

export function Avatar({ src, name, size = 36 }) {
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  return (
    <div className="yt-card__avatar" style={{ width: size, height: size, fontSize: size * 0.45 }}>
      {src
        ? <img src={src} alt={name || ''} />
        : <span>{initial}</span>}
    </div>
  );
}

export function UserAvatar({ user, size = 32 }) {
  return (
    <div className="yt-avatar-btn" style={{ width: size, height: size }} title={user && (user.channelName || user.channelUrl)}>
      {user && user.thumbnailUrl
        ? <img src={user.thumbnailUrl} alt="" />
        : <IconUser />}
    </div>
  );
}

export function Spinner() {
  return <div className="yt-spinner" />;
}

export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div className="yt-empty">
      {icon && <div className="yt-empty__icon">{icon}</div>}
      <div className="yt-text-lg yt-bold">{title}</div>
      {subtitle && <div className="yt-mt-8">{subtitle}</div>}
      {action && <div className="yt-mt-16">{action}</div>}
    </div>
  );
}

export function Alert({ type = 'info', children }) {
  return <div className={`yt-alert yt-alert--${type}`}>{children}</div>;
}

export function Panel({ title, children, actions }) {
  return (
    <div className="yt-panel">
      {(title || actions) && (
        <div className="yt-flex" style={{ alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          {title && <h3 className="yt-panel__title" style={{ margin: 0 }}>{title}</h3>}
          {actions}
        </div>
      )}
      {children}
    </div>
  );
}

export function PageTitle({ children, actions }) {
  return (
    <div className="yt-flex" style={{ alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
      <h1 className="yt-page-title" style={{ margin: 0 }}>{children}</h1>
      {actions}
    </div>
  );
}

export function Chips({ items, active, onSelect, paramName }) {
  return (
    <div className="yt-chips">
      {items.map(item => {
        const key = typeof item === 'string' ? item : item.value;
        const label = typeof item === 'string' ? item : item.label;
        const isActive = active === key;
        if (onSelect) {
          return (
            <button key={key} className={`yt-chip${isActive ? ' yt-chip--active' : ''}`}
              onClick={() => onSelect(key)}>
              {label}
            </button>
          );
        }
        const href = paramName ? `?${paramName}=${encodeURIComponent(key)}` : '#';
        return (
          <a key={key} href={href} className={`yt-chip${isActive ? ' yt-chip--active' : ''}`}>
            {label}
          </a>
        );
      })}
    </div>
  );
}
