import React, { useState } from 'react';
import axios from 'axios';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  imageUrl?: string;
}

const PRODUCT_API = 'http://localhost:4000/api/products';

export default function ProductTestPanel() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const [products, setProducts] = useState<Product[]>([]);
  const [searchId, setSearchId] = useState('');
  const [responseLog, setResponseLog] = useState('');
  const [errorLog, setErrorLog] = useState('');

  const handleFetchProducts = async () => {
    setResponseLog('');
    setErrorLog('');
    const start = performance.now();
    try {
      const res = await axios.get(PRODUCT_API);
      const ms = Math.round(performance.now() - start);
      const list = Array.isArray(res.data) ? res.data : res.data.products || [];
      setProducts(list);
      setResponseLog(`Fetched in ${ms}ms:\n` + JSON.stringify(res.data, null, 2));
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

  const handleCreateProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setResponseLog('');
    setErrorLog('');
    try {
      const res = await axios.post(PRODUCT_API, {
        name,
        description,
        price: Number(price),
        stock: Number(stock),
        category,
        imageUrl,
      });
      setResponseLog(JSON.stringify(res.data, null, 2));
      setName('');
      setDescription('');
      setPrice('');
      setStock('');
      setCategory('');
      setImageUrl('');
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

  const handleSeedProducts = async () => {
    setResponseLog('');
    setErrorLog('');
    try {
      const res = await axios.post(`${PRODUCT_API}/seed`);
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

  const handleFetchById = async (idToFetch?: string) => {
    const targetId = (idToFetch ?? searchId).trim();
    if (!targetId) return;
    setSearchId(targetId);
    setResponseLog('');
    setErrorLog('');
    try {
      const res = await axios.get(`${PRODUCT_API}/${targetId}`);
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
      <form onSubmit={handleCreateProduct} className="auth-form">
        <h2>Add Product (POST /api/products)</h2>

        <div className="form-group">
          <label htmlFor="prod-name">Name</label>
          <input
            id="prod-name"
            type="text"
            placeholder="e.g. Wireless Headphones"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="prod-desc">Description</label>
          <input
            id="prod-desc"
            type="text"
            placeholder="Short description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="prod-price">Price</label>
            <input
              id="prod-price"
              type="number"
              placeholder="999"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="prod-stock">Stock</label>
            <input
              id="prod-stock"
              type="number"
              placeholder="10"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="prod-cat">Category</label>
          <input
            id="prod-cat"
            type="text"
            placeholder="Electronics"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="prod-img">Image URL (optional)</label>
          <input
            id="prod-img"
            type="text"
            placeholder="https://..."
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>

        <button type="submit" className="submit-btn">
          Create Product
        </button>
      </form>

      <div className="action-row">
        <button type="button" className="submit-btn" onClick={handleFetchProducts}>
          Fetch Products (GET)
        </button>
        <button type="button" className="secondary-btn" onClick={handleSeedProducts}>
          Seed Sample Products
        </button>
      </div>

      <div className="action-row">
        <input
          type="text"
          placeholder="Paste Product ID..."
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          style={{ flex: 2, padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
        />
        <button
          type="button"
          className="submit-btn"
          style={{ flex: 1 }}
          onClick={() => handleFetchById()}
        >
          Get By ID
        </button>
      </div>

      {products.length > 0 && (
        <div className="product-list">
          <h3>Products ({products.length}) — Click to test GET /:id</h3>
          {products.map((p) => (
            <div
              key={p._id}
              className="product-item"
              style={{ cursor: 'pointer' }}
              onClick={() => handleFetchById(p._id)}
            >
              <strong>{p.name}</strong> — ₹{p.price} (Stock: {p.stock})
              <div className="muted">
                {p.category} • ID: {p._id}
              </div>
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
