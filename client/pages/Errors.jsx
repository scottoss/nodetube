import React from 'react';
import { IconPlay } from '../components/icons';

function ErrorPage({ code, title, message }) {
  return (
    <div className="yt-empty" style={{ paddingTop: 120 }}>
      <div style={{ fontSize: 80, fontWeight: 800, color: 'var(--yt-red)', lineHeight: 1 }}>{code}</div>
      <div className="yt-text-lg yt-bold yt-mt-16">{title}</div>
      <div className="yt-muted yt-mt-8">{message}</div>
      <div className="yt-mt-24">
        <a className="yt-btn yt-btn--primary" href="/">Back to home</a>
      </div>
    </div>
  );
}

export const Error403 = () => <ErrorPage code="403" title="Access denied" message="You don't have permission to view this page." />;
export const Error404 = () => <ErrorPage code="404" title="Page not found" message="The page you're looking for doesn't exist or has been removed." />;
export const Error404NoHeader = Error404;
export const Error500 = () => <ErrorPage code="500" title="Something went wrong" message="An unexpected error occurred. Please try again later." />;
export const PlusRequired = () => <ErrorPage code="Plus" title="Plus required" message="This feature requires a Plus subscription." />;
export const Debug = () => <ErrorPage code="Debug" title="Debug" message="Debug info page." />;

export function Fallback() {
  return (
    <div className="yt-empty" style={{ paddingTop: 100 }}>
      <div className="yt-empty__icon"><IconPlay /></div>
      <div className="yt-text-lg yt-bold">This page hasn't been migrated to the new UI yet</div>
      <div className="yt-mt-8 yt-muted">Use the sidebar or search to keep browsing.</div>
      <div className="yt-mt-24"><a className="yt-btn yt-btn--primary" href="/">Go home</a></div>
    </div>
  );
}
