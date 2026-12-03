/**
 * Maps pug view names to React page component names (client/pages/index.js).
 * Views not listed here keep rendering their original pug template.
 */
module.exports = {
  // public
  'public/home': 'Home',
  'public/globe': 'Globe',
  'public/about': 'About',
  'public/tos': 'Tos',
  'public/docs': 'Docs',
  'public/donate': 'Donate',
  'public/help': 'Help',
  'public/plus': 'Plus',
  'public/mobile': 'Mobile',
  'public/privacy': 'Privacy',
  'public/embed': 'Embed',
  'public/channels': 'Channels',
  'public/channelsBySubs': 'ChannelsBySubs',
  'public/channelsByReacts': 'ChannelsByReacts',
  'public/search': 'Search',
  'public/popularByReacts': 'Popular',
  'public/contact': 'Contact',

  // media
  'media': 'Watch',
  'mediaBrowsing/recentUploads': 'Recent',
  'mediaBrowsing/popularUploads': 'Popular',

  // upload
  'uploading': 'Upload',

  // account / auth
  'account/login': 'Login',
  'account/signup': 'Signup',
  'account/forgot': 'Forgot',
  'account/reset': 'Reset',
  'account/account': 'Account',
  'account/channel': 'Channel',
  'account/subscriptions': 'Subscriptions',
  'account/subscriptionsByViews': 'SubscriptionsByViews',
  'account/notifications': 'Notifications',
  'account/reactHistory': 'ReactHistory',
  'account/viewHistory': 'ViewHistory',
  'account/editUpload': 'EditUpload',
  'account/importer': 'Importer',
  'account/extra': 'Extra',

  // admin / moderator
  'admin/users': 'AdminUsers',
  'admin/uploads': 'AdminUploads',
  'admin/comments': 'AdminComments',
  'admin/reacts': 'AdminReacts',
  'admin/subscriptions': 'AdminSubscriptions',
  'admin/siteVisitors': 'AdminSiteVisitors',
  'admin/dailyStats': 'AdminDailyStats',
  'admin/adminAudit': 'AdminAudit',
  'admin/adminOverview': 'AdminOverview',
  'admin/notifications': 'AdminNotifications',
  'moderator/pending': 'ModeratorPending',
  'moderator/reports': 'ModeratorReports',
  'moderator/receivedEmails': 'ModeratorEmails',
  'moderator/receivedEmail': 'ModeratorEmails',

  // livestream
  'livestream/livestreaming': 'LivestreamRtmp',
  'livestream/rtmp': 'LivestreamRtmp',
  'livestream/view': 'LivestreamView',
  'livestream/staging': 'LivestreamStaging',

  // social
  'socialMedia/createSocialPost': 'SocialPost',
  'socialMedia/oneOffSocialPost': 'SocialPost',

  // errors
  'error/403': 'Error403',
  'error/404': 'Error404',
  'error/404noheader': 'Error404NoHeader',
  'error/500': 'Error500',
  'error/debug': 'Debug',
  'error/plus': 'PlusRequired',
};
