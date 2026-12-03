import React from 'react';
import { PageTitle, Panel, EmptyState } from '../components/ui';

// Generic table renderer for admin/moderator lists.
function DataTable({ columns, rows, rowKey }) {
  if (!rows || !rows.length) return <EmptyState title="Nothing to show" />;
  return (
    <Panel>
      <div style={{ overflowX: 'auto' }}>
        <table className="yt-table">
          <thead>
            <tr>{columns.map(c => <th key={c.key}>{c.label}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={rowKey ? r[rowKey] : i}>
                {columns.map(c => <td key={c.key}>{c.render ? c.render(r) : r[c.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

const str = v => (v == null ? '—' : String(v));
const link = (href, text) => <a href={href} className="yt-bold" style={{ color: 'var(--yt-red)' }}>{text}</a>;

export function AdminUsers({ users }) {
  return (
    <div>
      <PageTitle>Users</PageTitle>
      <DataTable
        rows={users}
        columns={[
          { key: 'channelName', label: 'Channel', render: u => link(`/user/${u.channelUrl}`, u.channelName || u.channelUrl) },
          { key: 'channelUrl', label: 'Username' },
          { key: 'email', label: 'Email', render: str },
          { key: 'role', label: 'Role' },
          { key: 'createdAt', label: 'Joined', render: u => u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—' },
        ]}
      />
    </div>
  );
}

export function AdminUploads({ uploads }) {
  return (
    <div>
      <PageTitle>Uploads</PageTitle>
      <DataTable
        rows={uploads}
        columns={[
          { key: 'title', label: 'Title', render: u => link(u.uploader ? `/user/${u.uploader.channelUrl}/${u.uniqueTag}` : '#', u.title) },
          { key: 'fileType', label: 'Type' },
          { key: 'visibility', label: 'Visibility' },
          { key: 'status', label: 'Status' },
          { key: 'createdAt', label: 'Uploaded', render: u => u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—' },
        ]}
      />
    </div>
  );
}

export function AdminComments({ comments }) {
  return (
    <div>
      <PageTitle>Comments</PageTitle>
      <DataTable
        rows={comments}
        columns={[
          { key: 'text', label: 'Comment', render: c => str(c.text).slice(0, 120) },
          { key: 'commenter', label: 'User', render: c => c.commenter ? (c.commenter.channelName || c.commenter.channelUrl) : '—' },
          { key: 'visibility', label: 'Status' },
          { key: 'createdAt', label: 'Date', render: c => c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—' },
        ]}
      />
    </div>
  );
}

export function AdminReacts({ reacts }) {
  return (
    <div>
      <PageTitle>Reacts</PageTitle>
      <DataTable
        rows={reacts}
        columns={[
          { key: 'react', label: 'Reaction' },
          { key: 'user', label: 'User', render: r => r.user ? (r.user.channelName || r.user.channelUrl) : '—' },
          { key: 'upload', label: 'Upload', render: r => r.upload ? (r.upload.title || r.upload.uniqueTag) : '—' },
          { key: 'createdAt', label: 'Date', render: r => r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—' },
        ]}
      />
    </div>
  );
}

export function AdminSubscriptions({ subscriptions }) {
  return (
    <div>
      <PageTitle>Subscriptions</PageTitle>
      <DataTable
        rows={subscriptions}
        columns={[
          { key: 'subscribingUser', label: 'Subscriber', render: s => s.subscribingUser ? (s.subscribingUser.channelName || s.subscribingUser.channelUrl) : '—' },
          { key: 'subscribedToUser', label: 'Channel', render: s => s.subscribedToUser ? (s.subscribedToUser.channelName || s.subscribedToUser.channelUrl) : '—' },
          { key: 'active', label: 'Active', render: s => s.active ? 'Yes' : 'No' },
        ]}
      />
    </div>
  );
}

export function AdminSiteVisitors({ visitors, siteVisitors }) {
  return (
    <div>
      <PageTitle>Site visitors</PageTitle>
      <DataTable
        rows={visitors || siteVisitors}
        columns={[
          { key: 'ip', label: 'IP', render: v => v.ip || '—' },
          { key: 'userAgent', label: 'User agent', render: v => str(v.userAgent).slice(0, 80) },
          { key: 'blocked', label: 'Blocked', render: v => v.blocked ? 'Yes' : 'No' },
          { key: 'createdAt', label: 'First seen', render: v => v.createdAt ? new Date(v.createdAt).toLocaleDateString() : '—' },
        ]}
      />
    </div>
  );
}

export function AdminDailyStats({ array, stats }) {
  return (
    <div>
      <PageTitle>Daily stats</PageTitle>
      <pre className="yt-panel" style={{ overflowX: 'auto' }}>{JSON.stringify(array || stats, null, 2)}</pre>
    </div>
  );
}

export function AdminAudit({ adminActions, actions }) {
  return (
    <div>
      <PageTitle>Admin audit log</PageTitle>
      <DataTable
        rows={adminActions || actions}
        columns={[
          { key: 'action', label: 'Action' },
          { key: 'admin', label: 'Admin', render: a => a.admin ? (a.admin.channelName || a.admin.channelUrl || a.admin.email) : '—' },
          { key: 'createdAt', label: 'Date', render: a => a.createdAt ? new Date(a.createdAt).toLocaleString() : '—' },
        ]}
      />
    </div>
  );
}

export function AdminOverview() {
  return (
    <div>
      <PageTitle>Admin overview</PageTitle>
      <div className="yt-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
        {[
          ['Users', '/admin/users'], ['Uploads', '/admin/uploads'], ['Comments', '/admin/comments'],
          ['Reacts', '/admin/reacts'], ['Subscriptions', '/admin/subscriptions'],
          ['Site visitors', '/admin/siteVisitors'], ['Daily stats', '/admin/dailyStats'], ['Audit log', '/admin/audit'],
        ].map(([label, href]) => (
          <a key={href} href={href} className="yt-panel" style={{ textAlign: 'center', color: 'inherit' }}>
            <div className="yt-text-lg yt-bold">{label}</div>
          </a>
        ))}
      </div>
    </div>
  );
}

export function AdminNotifications() {
  return (
    <div>
      <PageTitle>Admin notifications</PageTitle>
      <Panel><div className="yt-muted">No admin notifications.</div></Panel>
    </div>
  );
}

export function ModeratorPending({ uploads }) {
  return (
    <div>
      <PageTitle>Pending uploads</PageTitle>
      <DataTable
        rows={uploads}
        columns={[
          { key: 'title', label: 'Title' },
          { key: 'uploader', label: 'Uploader', render: u => u.uploader ? (u.uploader.channelName || u.uploader.channelUrl) : '—' },
          { key: 'createdAt', label: 'Submitted', render: u => u.createdAt ? new Date(u.createdAt).toLocaleString() : '—' },
        ]}
      />
    </div>
  );
}

export function ModeratorReports({ reports }) {
  return (
    <div>
      <PageTitle>Reports</PageTitle>
      <DataTable
        rows={reports}
        columns={[
          { key: 'reason', label: 'Reason', render: r => str(r.reason).slice(0, 100) },
          { key: 'upload', label: 'Upload', render: r => r.upload ? r.upload.title : '—' },
          { key: 'createdAt', label: 'Date', render: r => r.createdAt ? new Date(r.createdAt).toLocaleString() : '—' },
        ]}
      />
    </div>
  );
}

export function ModeratorEmails({ receivedEmails, receivedEmail, emails, email }) {
  const list = receivedEmails || emails || (receivedEmail || email ? [receivedEmail || email] : []);
  return (
    <div>
      <PageTitle>Received emails</PageTitle>
      <div className="yt-panel">
        {list.map((e, i) => (
          <div key={e._id || i} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
            <div className="yt-bold">{e.subject || e.from || 'Email'}</div>
            <div className="yt-muted yt-text-sm">{e.from} · {e.createdAt ? new Date(e.createdAt).toLocaleString() : ''}</div>
            <div className="yt-mt-8" style={{ whiteSpace: 'pre-wrap' }}>{(e.text || e.body || e.html || '').slice(0, 500)}</div>
          </div>
        ))}
        {!list.length && <div className="yt-muted">No emails.</div>}
      </div>
    </div>
  );
}
