import { useCallback, useEffect, useState } from 'react';
import notificationService from '../services/notificationService';
import './NotificationBell.css';

function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const updateNotifications = (data) => {
    setNotifications(data.notifications || []);
    setUnreadCount(data.unreadCount || 0);
    setError('');
  };

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const data = await notificationService.getAll();
      updateNotifications(data);
    } catch {
      setError('Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    const loadInitialNotifications = async () => {
      try {
        const data = await notificationService.getAll();

        if (isActive) {
          updateNotifications(data);
        }
      } catch {
        if (isActive) {
          setError('Unable to load notifications.');
        }
      }
    };

    loadInitialNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 60000);

    return () => {
      isActive = false;
      clearInterval(interval);
    };
  }, [fetchNotifications]);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      await fetchNotifications();
    } catch {
      setError('Unable to update notification.');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      await fetchNotifications();
    } catch {
      setError('Unable to update notifications.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.delete(id);
      await fetchNotifications();
    } catch {
      setError('Unable to delete notification.');
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="notification-wrapper">
      <button
        className="notification-bell"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) fetchNotifications();
        }}
        aria-label="Notifications"
      >
        <span className="bell-icon">🔔</span>

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="notification-backdrop"
            onClick={() => setIsOpen(false)}
          />

          <div className="notification-dropdown">
            <div className="notification-header">
              <div>
                <h3>Notifications</h3>
                <p>{unreadCount} unread messages</p>
              </div>

              {unreadCount > 0 && (
                <button onClick={handleMarkAllAsRead}>
                  Mark all read
                </button>
              )}
            </div>

            {error && <p className="notification-error">{error}</p>}

            <div className="notification-list">
              {loading ? (
                <p className="notification-empty">Loading...</p>
              ) : notifications.length === 0 ? (
                <div className="notification-empty">
                  <span>🔔</span>
                  <strong>No notifications yet</strong>
                  <p>Your interview reminders will appear here.</p>
                </div>
              ) : (
                notifications.map((item) => (
                  <article
                    key={item._id}
                    className={`notification-item ${
                      !item.isRead ? 'unread' : ''
                    }`}
                  >
                    <div className="notification-item-content">
                      <span className="notification-item-icon">📅</span>

                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.message}</p>

                        {item.interview && (
                          <small>
                            {item.interview.company} · {item.interview.role}
                          </small>
                        )}

                        <small>{formatDate(item.scheduledFor)}</small>
                      </div>
                    </div>

                    <div className="notification-item-actions">
                      {!item.isRead && (
                        <button
                          onClick={() => handleMarkAsRead(item._id)}
                        >
                          Mark read
                        </button>
                      )}

                      <button
                        className="notification-delete"
                        onClick={() => handleDelete(item._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default NotificationBell;
