import { useState } from 'react';
import axios from 'axios';

interface NotificationItem {
  _id: string;
  userId: string;
  orderId: string;
  message: string;
  read: boolean;
  createdAt?: string;
}

const NOTIF_API = 'http://localhost:4000/api/notifications';

export default function NotificationTestPanel() {
  const [userId, setUserId] = useState('user-1');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [responseLog, setResponseLog] = useState('');
  const [errorLog, setErrorLog] = useState('');

  const handleFetchNotifications = async () => {
    setResponseLog('');
    setErrorLog('');
    try {
      const url = userId.trim()
        ? `${NOTIF_API}?userId=${encodeURIComponent(userId.trim())}`
        : NOTIF_API;
      const res = await axios.get(url);
      const list: NotificationItem[] = Array.isArray(res.data)
        ? res.data
        : res.data.notifications || [];
      setNotifications(list);
      setResponseLog(JSON.stringify(res.data, null, 2));
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorLog(
          JSON.stringify(err.response?.data || { message: err.message }, null, 2)
        );
      } else {
        setErrorLog('Unexpected error occurred');
      }
    }
  };

  const handleMarkAsRead = async (id: string) => {
    setResponseLog('');
    setErrorLog('');
    try {
      const res = await axios.patch(`${NOTIF_API}/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setResponseLog(JSON.stringify(res.data, null, 2));
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorLog(
          JSON.stringify(err.response?.data || { message: err.message }, null, 2)
        );
      } else {
        setErrorLog('Unexpected error occurred');
      }
    }
  };

  return (
    <div>
      <div className="auth-form">
        <h2>Notifications (Kafka → MongoDB :4005)</h2>
        <p className="muted" style={{ marginBottom: 14 }}>
          Listens to <code>order.created</code> &amp; <code>payment.completed</code>{' '}
          from Kafka.
        </p>

        <div className="form-group">
          <label htmlFor="notif-user">User ID (leave blank for all)</label>
          <input
            id="notif-user"
            type="text"
            placeholder="e.g. user-1"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="submit-btn"
          onClick={handleFetchNotifications}
        >
          Fetch Notifications (GET /api/notifications)
        </button>
      </div>

      {notifications.length > 0 && (
        <div className="product-list">
          <h3>Notifications ({notifications.length})</h3>
          {notifications.map((n) => (
            <div
              key={n._id}
              className="product-item"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div>
                <strong>{n.read ? '✓ ' : '🔔 '}</strong>
                {n.message}
                <div className="muted">
                  Order #{n.orderId} • User: {n.userId}
                </div>
              </div>
              {!n.read && (
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ width: 'auto', padding: '6px 10px', fontSize: '0.8rem' }}
                  onClick={() => handleMarkAsRead(n._id)}
                >
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {responseLog && (
        <pre className="log-box success">
          <strong>Success Response:</strong>
          {'\n'}
          {responseLog}
        </pre>
      )}

      {errorLog && (
        <pre className="log-box error">
          <strong>Error Response:</strong>
          {'\n'}
          {errorLog}
        </pre>
      )}
    </div>
  );
}
