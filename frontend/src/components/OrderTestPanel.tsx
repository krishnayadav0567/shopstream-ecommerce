import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface ProductOption {
  _id: string;
  name: string;
  price: number;
  stock: number;
}

interface OrderRow {
  id: number;
  user_id: string;
  items: { productId: string; name?: string; price?: number; quantity: number }[];
  total_amount: string | number;
  status: string;
  created_at: string;
}

const ORDER_API = 'http://localhost:4000/api/orders';
const PRODUCT_API = 'http://localhost:4000/api/products';

export default function OrderTestPanel() {
  const [userId, setUserId] = useState('user-1');
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [orders, setOrders] = useState<OrderRow[]>([]);

  const [responseLog, setResponseLog] = useState('');
  const [errorLog, setErrorLog] = useState('');

  useEffect(() => {
    axios
      .get(PRODUCT_API)
      .then((res) => {
        const list: ProductOption[] = Array.isArray(res.data)
          ? res.data
          : res.data.products || [];
        setProducts(list);
        if (list.length > 0) setSelectedProductId(list[0]._id);
      })
      .catch(() => {
        // product-service may not be running yet
      });
  }, []);

  const handlePlaceOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setResponseLog('');
    setErrorLog('');
    try {
      const res = await axios.post(ORDER_API, {
        userId,
        items: [{ productId: selectedProductId, quantity: Number(quantity) }],
      });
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

  const handleFetchOrders = async () => {
    setResponseLog('');
    setErrorLog('');
    try {
      const res = await axios.get(ORDER_API);
      const list: OrderRow[] = Array.isArray(res.data)
        ? res.data
        : res.data.orders || [];
      setOrders(list);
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
      <form onSubmit={handlePlaceOrder} className="auth-form">
        <h2>Place Order (POST /api/orders)</h2>

        <div className="form-group">
          <label htmlFor="order-user">User ID</label>
          <input
            id="order-user"
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="order-product">Product (from :4002)</label>
          {products.length > 0 ? (
            <select
              id="order-product"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              style={{ padding: '10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
            >
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} — ₹{p.price} (Stock: {p.stock})
                </option>
              ))}
            </select>
          ) : (
            <input
              id="order-product"
              type="text"
              placeholder="Paste Product ID (start :4002 to auto-load)"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              required
            />
          )}
        </div>

        <div className="form-group">
          <label htmlFor="order-qty">Quantity</label>
          <input
            id="order-qty"
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="submit-btn">
          Place Order
        </button>
      </form>

      <div className="action-row">
        <button type="button" className="submit-btn" onClick={handleFetchOrders}>
          Fetch Orders (GET)
        </button>
      </div>

      {orders.length > 0 && (
        <div className="product-list">
          <h3>Orders ({orders.length})</h3>
          {orders.map((o) => (
            <div key={o.id} className="product-item">
              <strong>Order #{o.id}</strong> — ₹{o.total_amount} ({o.status})
              <div className="muted">User: {o.user_id}</div>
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
