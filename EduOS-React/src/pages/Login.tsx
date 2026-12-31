import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Login.module.css';

export default function Login() {
  const { login } = useAuth();
  const {state} = useLocation();

  const [username, setUsername] = useState<string>(state?.registeredUsername || '');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ username: false, password: false });
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const usernameError = !username.trim() ? 'Email or username required' : '';
  const passwordError = !password
    ? 'Password required'
    : password.length < 6
      ? 'Min 6 characters'
      : '';
  const isInvalid = Boolean(usernameError || passwordError);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isInvalid) {
      setTouched({ username: true, password: true });
      return;
    }

    setLoading(true);
    setServerError('');
    try {
      await login({ username, password });
      console.log('Login successful');

    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className={styles.loginForm} noValidate>
      <h2>Sign in</h2>
      {state?.from && <p>Sign in to continue to this feature.</p>}
      <p>New to EduOS? <Link style={{color:'#1857bd'}} to="/signup" state={{from:state?.from}}>Create an account</Link></p>

      <label htmlFor="login-username">Email or username</label>
      <input
        id="login-username" autoComplete="username"
        className={styles.input}
        type="text"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        onBlur={() => setTouched((t) => ({ ...t, username: true }))}
      />
      {touched.username && usernameError && (
        <div className={styles.error}>
          <small>{usernameError}</small>
        </div>
      )}

      <label htmlFor="login-password">Password</label>
      <div className={styles.passwordField}>
        <input
          id="login-password"
          className={styles.input}
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, password: true }))}
        />
        <button
          type="button"
          className={styles.button}
          onClick={() => setShowPassword((prev) => !prev)}
        >
          {showPassword ? 'Hide' : 'Show'}
        </button>
      </div>
      {touched.password && passwordError && (
        <div className={styles.error}>
          <small>{passwordError}</small>
        </div>
      )}

      <button type="submit" className={styles.button} disabled={isInvalid || loading}>
        Login
      </button>

      {serverError && <div className={styles.serverError}>{serverError}</div>}
    </form>
  );
}
