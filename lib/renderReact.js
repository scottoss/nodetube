/**
 * Render a React page instead of a pug template.
 * Usage: renderReact(res, 'Watch', { upload, comments, ... })
 * The `page` name must match a component in client/pages/index.js.
 */

const serialize = obj => JSON.stringify(obj == null ? {} : obj).replace(/</g, '\\u003c');

function reactVersion() {
  try {
    return require('fs').readFileSync(
      require('path').join(__dirname, '..', 'public', 'react', 'version.txt'), 'utf8'
    ).trim();
  } catch (e) {
    return '0';
  }
}

function safeUser(user) {
  if (!user) return null;
  const u = user.toObject ? user.toObject() : user;
  return {
    _id: u._id,
    id: u.id || u._id,
    channelUrl: u.channelUrl,
    channelName: u.channelName,
    channelDescription: u.channelDescription,
    thumbnailUrl: u.thumbnailUrl,
    email: u.email,
    emailConfirmed: u.emailConfirmed,
    role: u.role,
    plan: u.plan,
    verified: u.verified,
    createdAt: u.createdAt,
    subscriptions: u.subscriptions,
    uploadToken: u.uploadToken,
    privs: u.privs ? { safeForWorkUpload: u.privs.safeForWorkUpload } : undefined
  };
}

function renderReact(res, page, data) {
  const locals = res.locals || {};

  const shell = {
    user: safeUser(locals.user || (res.req && res.req.user)),
    brandName: locals.brandName,
    instanceDomainName: locals.instanceDomainName,
    uploadServer: (data && data.uploadServer) || locals.uploadServer,
    unreadNotifAmount: locals.unreadNotifAmount || 0,
    messages: locals.messages,
    csrfToken: locals._csrf,
    meta: locals.meta,
    plusEnabled: process.env.PLUS_ENABLED === 'true',
    maxRatingAllowed: process.env.MAX_RATING_ALLOWED
  };

  res.render('reactMount', {
    title: (data && data.title) || page,
    reactPageJson: serialize(page),
    reactDataJson: serialize(data || {}),
    reactShellJson: serialize(shell),
    reactVersion: reactVersion()
  });
}

module.exports = renderReact;
