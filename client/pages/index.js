import React from 'react';
import { Home, Globe } from './Home';
import Watch from './Watch';
import { Recent, Popular, Search } from './Browse';
import { Login, Signup, Forgot, Reset } from './Auth';
import Upload from './Upload';
import {
  Account, Channel, Subscriptions, SubscriptionsByViews, Notifications,
  ViewHistory, ReactHistory, EditUpload, Importer, Extra
} from './Account';
import {
  About, Tos, Privacy, Help, Docs, Donate, Plus, Mobile, Contact, Random
} from './Static';
import {
  Error403, Error404, Error404NoHeader, Error500, PlusRequired, Debug, Fallback
} from './Errors';
import {
  AdminUsers, AdminUploads, AdminComments, AdminReacts, AdminSubscriptions,
  AdminSiteVisitors, AdminDailyStats, AdminAudit, AdminOverview, AdminNotifications,
  ModeratorPending, ModeratorReports, ModeratorEmails
} from './Admin';
import { LivestreamView, LivestreamRtmp, LivestreamStaging } from './Livestream';
import { Embed, Channels, ChannelsBySubs, ChannelsByReacts, SocialPost } from './Misc';

export const PAGES = {
  Home, Globe, Watch, Recent, Popular, Search,
  Login, Signup, Forgot, Reset,
  Upload, Account, Channel, Subscriptions, SubscriptionsByViews, Notifications,
  ViewHistory, ReactHistory, ReactsHistory: ReactHistory, EditUpload, Importer, Extra,
  About, Tos, Privacy, Help, Docs, Donate, Plus, Mobile, Contact, Random,
  Error403, Error404, Error404NoHeader, Error500, PlusRequired, Debug, Fallback,
  AdminUsers, AdminUploads, AdminComments, AdminReacts, AdminSubscriptions,
  AdminSiteVisitors, AdminDailyStats, AdminAudit, AdminOverview, AdminNotifications,
  ModeratorPending, ModeratorReports, ModeratorEmails,
  LivestreamView, LivestreamRtmp, LivestreamStaging,
  Embed, Channels, ChannelsBySubs, ChannelsByReacts, SocialPost,
};
