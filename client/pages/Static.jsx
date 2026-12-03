import React from 'react';
import { PageTitle, Panel } from '../components/ui';

function StaticPage({ title, children }) {
  return (
    <div style={{ maxWidth: 800 }}>
      <PageTitle>{title}</PageTitle>
      <Panel>
        <div style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--text)' }}>{children}</div>
      </Panel>
    </div>
  );
}

export function About({ brandName }) {
  return (
    <StaticPage title={`About ${brandName || 'NodeTube'}`}>
      <p>{brandName || 'NodeTube'} is an open source video, audio and image hosting platform built on Node.js.</p>
      <p>Upload your content, build an audience, and share it with the world — or just watch what others have posted.</p>
      <p><a className="yt-btn yt-btn--primary yt-btn--sm" href="/media/recent">Start browsing</a></p>
    </StaticPage>
  );
}

export function Tos() {
  return (
    <StaticPage title="Terms of Service">
      <p>By using this service you agree to abide by the community guidelines of this instance.</p>
      <p>Content you upload remains your responsibility. Please don't upload anything illegal, harmful, or that you don't have rights to.</p>
    </StaticPage>
  );
}

export function Privacy() {
  return (
    <StaticPage title="Privacy Policy">
      <p>We collect the minimum data needed to run the service: account details you provide, upload metadata, and basic usage statistics.</p>
      <p>We do not sell your data. Cookies are used for sessions and preferences only.</p>
    </StaticPage>
  );
}

export function Help() {
  return (
    <StaticPage title="Help">
      <p><b>Uploading:</b> click "Create" in the top bar to upload a video, audio file or image.</p>
      <p><b>Finding content:</b> use the search bar, or browse Recent and Trending from the sidebar.</p>
      <p><b>Channels:</b> every user has a channel page at /user/&lt;username&gt;.</p>
      <p><b>Subscriptions:</b> subscribe to channels to see their new uploads in your Subscriptions feed.</p>
    </StaticPage>
  );
}

export function Docs() {
  return (
    <StaticPage title="Documentation">
      <p>NodeTube is free and open source. Check the project README for self-hosting instructions and API documentation.</p>
      <p><a href="https://github.com/mayeuax/nodetube" target="_blank" rel="noopener">GitHub repository</a></p>
    </StaticPage>
  );
}

export function Donate() {
  return (
    <StaticPage title="Donate">
      <p>Enjoying this instance? Consider supporting the host.</p>
      <p><a className="yt-btn yt-btn--primary" href="/donate">Donate</a></p>
    </StaticPage>
  );
}

export function Plus({ plusEnabled }) {
  return (
    <StaticPage title="NodeTube Plus">
      {plusEnabled === false
        ? <p>Plus features are not enabled on this instance.</p>
        : <p>Unlock extra features like video visibility controls and priority support.</p>}
    </StaticPage>
  );
}

export function Mobile() {
  return (
    <StaticPage title="Mobile">
      <p>NodeTube works great on mobile browsers. Add this site to your home screen for an app-like experience.</p>
    </StaticPage>
  );
}

export function Contact() {
  return (
    <StaticPage title="Contact">
      <p>Questions or issues? Reach out through the instance's official channels.</p>
    </StaticPage>
  );
}

export function Random() {
  return (
    <StaticPage title="Random">
      <p>Taking you to a random upload…</p>
    </StaticPage>
  );
}
