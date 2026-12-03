import React, { useState } from 'react';
import { useShell } from '../shellContext';
import { Alert } from '../components/ui';

function AuthCard({ title, children, footer }) {
  const shell = useShell();
  return (
    <div className="yt-auth-page">
      <div className="yt-auth-card">
        <div className="yt-auth-card__logo">
          <span className="yt-logo__mark">▶</span>
          <span className="yt-logo" style={{ fontSize: 22 }}>{shell.brandName || 'NodeTube'}</span>
        </div>
        <h1>{title}</h1>
        {children}
        {footer && <div className="yt-auth-links">{footer}</div>}
      </div>
    </div>
  );
}

const csrfField = shell => <input type="hidden" name="_csrf" value={shell.csrfToken || ''} />;

export function Login({ forgotEmailFunctionalityOn }) {
  const shell = useShell();
  return (
    <AuthCard title="Sign in"
      footer={<>
        New here? <a href="/signup">Create an account</a>
        {forgotEmailFunctionalityOn && <> · <a href="/forgot">Forgot password?</a></>}
      </>}>
      <form method="POST" action="/login">
        {csrfField(shell)}
        <div className="yt-field">
          <label htmlFor="email">Email or username</label>
          <input name="email" id="email" required autoFocus />
        </div>
        <div className="yt-field">
          <label htmlFor="password">Password</label>
          <input type="password" name="password" id="password" required />
        </div>
        <button className="yt-auth-card__submit" type="submit">Sign in</button>
      </form>
    </AuthCard>
  );
}

export function Signup({ recaptchaPublicKey, captchaOn }) {
  const shell = useShell();
  return (
    <AuthCard title="Create account"
      footer={<>Already have an account? <a href="/login">Sign in</a></>}>
      <form method="POST" action="/signup" id="signup-form">
        {csrfField(shell)}
        <div className="yt-field">
          <label htmlFor="channelUrl">Choose your channel username</label>
          <input type="text" name="channelUrl" id="channelUrl" required autoFocus placeholder="username" />
        </div>
        <div className="yt-field">
          <label htmlFor="password">Password</label>
          <input type="password" name="password" id="password" required />
        </div>
        <div className="yt-field">
          <label htmlFor="confirmPassword">Confirm password</label>
          <input type="password" name="confirmPassword" id="confirmPassword" required />
        </div>
        {captchaOn && recaptchaPublicKey && (
          <div className="yt-field" style={{ textAlign: 'center' }}
            dangerouslySetInnerHTML={{ __html: `<div class="g-recaptcha" data-sitekey="${recaptchaPublicKey}"></div>` }} />
        )}
        <button className="yt-auth-card__submit" type="submit">Sign up</button>
      </form>
    </AuthCard>
  );
}

export function Forgot() {
  const shell = useShell();
  return (
    <AuthCard title="Reset password"
      footer={<><a href="/login">Back to sign in</a></>}>
      <form method="POST" action="/forgot">
        {csrfField(shell)}
        <div className="yt-field">
          <label htmlFor="email">Email</label>
          <input type="email" name="email" id="email" required autoFocus />
        </div>
        <button className="yt-auth-card__submit" type="submit">Send reset link</button>
      </form>
    </AuthCard>
  );
}

export function Reset() {
  const shell = useShell();
  return (
    <AuthCard title="Choose a new password">
      <form method="POST" action={typeof window !== 'undefined' ? window.location.pathname : '/reset'}>
        {csrfField(shell)}
        <div className="yt-field">
          <label htmlFor="password">New password</label>
          <input type="password" name="password" id="password" required autoFocus />
        </div>
        <div className="yt-field">
          <label htmlFor="confirm">Confirm password</label>
          <input type="password" name="confirm" id="confirm" required />
        </div>
        <button className="yt-auth-card__submit" type="submit">Reset password</button>
      </form>
    </AuthCard>
  );
}
