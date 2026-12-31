import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Signup.module.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9]{10,15}$/;

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const {state} = useLocation();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({
    username: false,
    email: false,
    name: false,
    phone: false,
    password: false,
  });
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const errors = {
    username: !username.trim()
      ? 'Username required'
      : username.length < 3
        ? 'Min 3 characters'
        : '',
    email: !email.trim() ? 'Email required' : !EMAIL_RE.test(email) ? 'Invalid email' : '',
    name: !name.trim() ? 'Name required' : '',
    phone: !phone.trim() ? 'Phone required' : !PHONE_RE.test(phone) ? 'Invalid phone' : '',
    password: !password
      ? 'Password required'
      : password.length < 6
        ? 'Min 6 characters'
        : '',
  };

  const isInvalid = Object.values(errors).some(Boolean);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isInvalid) {
      setTouched({
        username: true,
        email: true,
        name: true,
        phone: true,
        password: true,
      });
      return;
    }

    setLoading(true);
    setServerError('');
    try {
      await register({
        username: username.trim(),
        email,
        name,
        phone,
        password,
        role: 'user',
      });
      navigate('/login', {state: {registeredUsername: username.trim(), from:state?.from}});
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className={styles.registerForm} noValidate>
      <h2>Register</h2>

      <label htmlFor="signup-username">Username</label>
      <input
        id="signup-username"
        className={styles.input}
        type="text"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        onBlur={() => setTouched((t) => ({ ...t, username: true }))}
      />
      {touched.username && errors.username && (
        <div className={styles.error}>
          <small>{errors.username}</small>
        </div>
      )}

      <label htmlFor="signup-email">Email</label>
      <input
        id="signup-email"
        className={styles.input}
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onBlur={() => setTouched((t) => ({ ...t, email: true }))}
      />
      {touched.email && errors.email && (
        <div className={styles.error}>
          <small>{errors.email}</small>
        </div>
      )}

      <label htmlFor="signup-name">Name</label>
      <input
        id="signup-name"
        className={styles.input}
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => setTouched((t) => ({ ...t, name: true }))}
      />
      {touched.name && errors.name && (
        <div className={styles.error}>
          <small>{errors.name}</small>
        </div>
      )}

      <label htmlFor="signup-phone">Phone</label>
      <input
        id="signup-phone"
        className={styles.input}
        type="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
      />
      {touched.phone && errors.phone && (
        <div className={styles.error}>
          <small>{errors.phone}</small>
        </div>
      )}

      <label htmlFor="signup-password">Password</label>
      <div className={styles.passwordField}>
        <input
          id="signup-password"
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
      {touched.password && errors.password && (
        <div className={styles.error}>
          <small>{errors.password}</small>
        </div>
      )}

      <button type="submit" className={styles.button} disabled={isInvalid || loading}>
        Register
      </button>

      {serverError && <div className={styles.serverError}>{serverError}</div>}
    </form>
  );
}
