import React, { useState } from 'react';

export interface AuthFormValues {
  mode: 'register' | 'login';
  name: string;
  email: string;
  password: string;
}

interface AuthFormProps {
  onSubmit?: (values: AuthFormValues) => void;
}

export default function AuthForm({ onSubmit }: AuthFormProps) {
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values: AuthFormValues = { mode, name, email, password };

    if (onSubmit) {
      onSubmit(values);
    } else {
      console.log('Form submitted:', values);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <div className="mode-tabs">
        <button
          type="button"
          className={mode === 'register' ? 'active' : ''}
          onClick={() => setMode('register')}
        >
          Register
        </button>
        <button
          type="button"
          className={mode === 'login' ? 'active' : ''}
          onClick={() => setMode('login')}
        >
          Login
        </button>
      </div>

      <h2>{mode === 'register' ? 'Create Account' : 'Sign In'}</h2>

      {mode === 'register' && (
        <div className="form-group">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
      )}

      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      <button type="submit" className="submit-btn">
        {mode === 'register' ? 'Register' : 'Login'}
      </button>
    </form>
  );
}
