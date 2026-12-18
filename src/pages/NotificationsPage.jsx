import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Check,
  CheckCheck,
  ClipboardList,
  PackageSearch,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { formatDateTime, formatRelative } from '../utils/helpers';

const TYPE_STYLES = {
  claim_update: { icon: ClipboardList, tone: 'sky', label: 'Claim update' },
  claim_new: { icon: ShieldCheck, tone: 'orange', label: 'Claim review' },
  claim_submitted: { icon: Send, tone: 'navy', label: 'Claim submitted' },
  new_item: { icon: PackageSearch, tone: 'green', label: 'New listing' },
  welcome: { icon: Sparkles, tone: 'orange', label: 'Welcome' },
  report_update: { icon: Bell, tone: 'sky', label: 'Report update' },
};

export default function NotificationsPage() {
  const { myNotifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useData();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');

  const unreadTotal = myNotifications.filter((notification) => !notification.read).length;
  const visible = myNotifications.filter(
    (notification) => filter === 'all' || !notification.read,
  );

  function handleOpen(notification) {
    if (!notification.read) markNotificationRead(notification.id);
    navigate(notification.link || '/dashboard');
  }

  function handleMarkRead(notification) {
    markNotificationRead(notification.id);
    addToast('Notification marked as read.', 'info');
  }

  function handleMarkAll() {
    if (unreadCount === 0) return;
    markAllNotificationsRead();
    addToast('All notifications marked as read.', 'success');
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Stay in the loop"
        title="Notifications"
        description="Claim decisions, new item listings and report updates appear here so you never miss a reunion."
        actions={
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleMarkAll}
            disabled={unreadCount === 0}
          >
            <CheckCheck size={17} />
            Mark all as read
          </button>
        }
      />

      <div className="notif-toolbar">
        <div className="pill-tabs" role="tablist" aria-label="Filter notifications">
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            className={filter === 'all' ? 'is-active' : ''}
            onClick={() => setFilter('all')}
          >
            All notifications
            <span>{myNotifications.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'unread'}
            className={filter === 'unread' ? 'is-active' : ''}
            onClick={() => setFilter('unread')}
          >
            Unread
            <span>{unreadTotal}</span>
          </button>
        </div>
        <p className="notif-summary" aria-live="polite">
          {unreadTotal > 0
            ? `You have ${unreadTotal} unread notification${unreadTotal === 1 ? '' : 's'}.`
            : 'You are all caught up.'}
        </p>
      </div>

      {myNotifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="Once you report an item or submit a claim, updates about it will appear here."
          action={
            <button type="button" className="btn btn-primary" onClick={() => navigate('/dashboard')}>
              Back to dashboard
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={CheckCheck}
          title="No unread notifications"
          description="You have read every update. Switch to “All notifications” to look back at earlier messages."
          action={
            <button type="button" className="btn btn-outline" onClick={() => setFilter('all')}>
              Show all notifications
            </button>
          }
        />
      ) : (
        <div className="notif-list">
          {visible.map((notification) => {
            const style = TYPE_STYLES[notification.type] || TYPE_STYLES.report_update;
            const Icon = style.icon;
            return (
              <article
                key={notification.id}
                className={`notif-card${notification.read ? '' : ' is-unread'}`}
              >
                <span className={`notif-icon notif-icon-${style.tone}`} aria-hidden="true">
                  <Icon size={20} />
                </span>
                <div className="notif-body">
                  <div className="notif-head">
                    <span className="notif-type">{style.label}</span>
                    <time dateTime={notification.createdAt} title={formatDateTime(notification.createdAt)}>
                      {formatRelative(notification.createdAt)}
                    </time>
                  </div>
                  <h3>
                    {notification.title}
                    {!notification.read && (
                      <span className="unread-pill">
                        <span className="unread-dot" aria-hidden="true" />
                        New
                      </span>
                    )}
                  </h3>
                  <p>{notification.message}</p>
                  <div className="notif-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleOpen(notification)}
                    >
                      Open
                      <ArrowRight size={15} />
                    </button>
                    {notification.read ? (
                      <span className="notif-read-label">
                        <CheckCheck size={15} aria-hidden="true" />
                        Read
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => handleMarkRead(notification)}
                        aria-label={`Mark "${notification.title}" as read`}
                      >
                        <Check size={15} aria-hidden="true" />
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
