import { useEffect, useState } from 'react';
import axios from 'axios';
import { Provider } from 'react-redux';
import { store } from './store/store';
import AuthForm, { AuthFormValues } from './components/AuthForm';
import ProductTestPanel from './components/ProductTestPanel';
import OrderTestPanel from './components/OrderTestPanel';
import PaymentTestPanel from './components/PaymentTestPanel';
import NotificationTestPanel from './components/NotificationTestPanel';

// Temporary test UI so you can test microservices while practicing backend.
// We will remove this later when you practice building the Frontend & Redux!
export default function App() {
  const [activeTab, setActiveTab] = useState<'auth' | 'product' | 'order' | 'payment' | 'notification'>('notification');
  const [responseLog, setResponseLog] = useState<string>('');
  const [errorLog, setErrorLog] = useState<string>('');

  const handleAuthSubmit = async (values: AuthFormValues) => {
    setResponseLog('');
    setErrorLog('');

    try {
      const endpoint =
        values.mode === 'register'
          ? 'http://localhost:4000/api/auth/register'
          : 'http://localhost:4000/api/auth/login';

      const payload =
        values.mode === 'register'
          ? { name: values.name, email: values.email, password: values.password }
          : { email: values.email, password: values.password };

      const res = await axios.post(endpoint, payload, { withCredentials: true });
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

  const handleLogout = async () => {
    setResponseLog('');
    setErrorLog('');
    try {
      const res = await axios.post(
        'http://localhost:4000/api/auth/logout',
        {},
        { withCredentials: true }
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

  const fetchMe = async () => {
    setResponseLog('');
    setErrorLog('');
    try {
      const res = await axios.get('http://localhost:4000/api/auth/me', {
        withCredentials: true,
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

  useEffect(() => {
    if (activeTab === 'auth') {
      fetchMe();
    }
  }, [activeTab]);

  return (
    <Provider store={store}>
      <div className="app-container">
        <h1>ShopStream — Backend Test UI</h1>

        <div className="mode-tabs">
          <button
            type="button"
            className={activeTab === 'auth' ? 'active' : ''}
            onClick={() => setActiveTab('auth')}
          >
            Auth (:4001)
          </button>
          <button
            type="button"
            className={activeTab === 'product' ? 'active' : ''}
            onClick={() => setActiveTab('product')}
          >
            Product (:4002)
          </button>
          <button
            type="button"
            className={activeTab === 'order' ? 'active' : ''}
            onClick={() => setActiveTab('order')}
          >
            Order (:4003)
          </button>
          <button
            type="button"
            className={activeTab === 'payment' ? 'active' : ''}
            onClick={() => setActiveTab('payment')}
          >
            Payment (:4004)
          </button>
          <button
            type="button"
            className={activeTab === 'notification' ? 'active' : ''}
            onClick={() => setActiveTab('notification')}
          >
            Notif (:4005)
          </button>
        </div>

        {activeTab === 'auth' && (
          <>
            <AuthForm onSubmit={handleAuthSubmit} />

            <button
              type="button"
              className="submit-btn"
              style={{ marginTop: 12 }}
              onClick={fetchMe}
            >
              Check Me (/api/auth/me)
            </button>

            <button type="button" className="logout-btn" onClick={handleLogout}>
              Logout
            </button>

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
          </>
        )}

        {activeTab === 'product' && <ProductTestPanel />}
        {activeTab === 'order' && <OrderTestPanel />}
        {activeTab === 'payment' && <PaymentTestPanel />}
        {activeTab === 'notification' && <NotificationTestPanel />}
      </div>
    </Provider>
  );
}
