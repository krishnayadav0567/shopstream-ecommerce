import { useState } from 'react';
import axios from 'axios';

interface PaymentRow {
  id: number;
  order_id: number;
  user_id: string;
  amount: string | number;
  status: string;
  created_at: string;
}

const PAYMENT_API = 'http://localhost:4000/api/payments';

export default function PaymentTestPanel() {
  const [orderId, setOrderId] = useState('');
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [responseLog, setResponseLog] = useState('');
  const [errorLog, setErrorLog] = useState('');

  const handleFetchPayments = async () => {
    setResponseLog('');
    setErrorLog('');
    try {
      const res = await axios.get(PAYMENT_API);
      const list: PaymentRow[] = Array.isArray(res.data)
        ? res.data
        : res.data.payments || [];
      setPayments(list);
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

  const handleFetchByOrderId = async (idToFetch?: string) => {
    const targetId = (idToFetch ?? orderId).trim();
    if (!targetId) return;
    setOrderId(targetId);
    setResponseLog('');
    setErrorLog('');
    try {
      const res = await axios.get(`${PAYMENT_API}/${targetId}`);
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
        <h2>Payments (Kafka → PostgreSQL :4004)</h2>
        <p className="muted" style={{ marginBottom: 14 }}>
          Payments are created automatically when Order Service publishes{' '}
          <code>order.created</code> to Kafka.
        </p>

        <button type="button" className="submit-btn" onClick={handleFetchPayments}>
          Fetch All Payments (GET /api/payments)
        </button>

        <div className="action-row">
          <input
            type="text"
            placeholder="Enter Order ID (e.g. 1)..."
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            style={{
              flex: 2,
              padding: '8px 10px',
              borderRadius: 6,
              border: '1px solid #cbd5e1',
            }}
          />
          <button
            type="button"
            className="secondary-btn"
            style={{ flex: 1 }}
            onClick={() => handleFetchByOrderId()}
          >
            Get By Order ID
          </button>
        </div>
      </div>

      {payments.length > 0 && (
        <div className="product-list">
          <h3>Payments ({payments.length})</h3>
          {payments.map((p) => (
            <div
              key={p.id}
              className="product-item"
              style={{ cursor: 'pointer' }}
              onClick={() => handleFetchByOrderId(String(p.order_id))}
            >
              <strong>Payment #{p.id}</strong> — Order #{p.order_id} • ₹{p.amount} (
              {p.status})
              <div className="muted">User: {p.user_id}</div>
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
