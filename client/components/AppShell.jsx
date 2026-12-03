import React, { useState, useEffect } from 'react';
import TopBar from './TopBar';
import Sidebar from './Sidebar';
import { ShellProvider } from '../shellContext';

export function AppShell({ shell, pageName, children }) {
  const [mini, setMini] = useState(false);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth <= 1312) setMini(true);
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const toggleMini = () => setMini(m => !m);

  return (
    <ShellProvider value={shell}>
      <div className="yt-app">
        <TopBar shell={shell} onMenuClick={toggleMini} />
        <div className="yt-body">
          <Sidebar shell={shell} mini={mini} pageName={pageName} />
          <main className={`yt-content${mini ? ' yt-content--mini' : ' yt-content--full'}`}>
            {children}
          </main>
        </div>
        <FlashMessages messages={shell.messages} />
        <footer className="yt-footer">
          <div>{shell.brandName || 'NodeTube'} — open source video hosting</div>
        </footer>
      </div>
    </ShellProvider>
  );
}

function FlashMessages({ messages }) {
  if (!messages) return null;
  const groups = [
    ['errors', 'yt-alert--error'],
    ['success', 'yt-alert--success'],
    ['info', 'yt-alert--info'],
  ];
  return (
    <div style={{ position: 'fixed', top: 64, left: '50%', transform: 'translateX(-50%)', zIndex: 200, width: '90%', maxWidth: 600 }}>
      {groups.map(([key, cls]) => (messages[key] || []).map((m, i) => (
        <div key={`${key}-${i}`} className={`yt-alert ${cls}`} style={{ boxShadow: 'var(--shadow)' }}>
          {m.msg || m}
        </div>
      )))}
    </div>
  );
}
