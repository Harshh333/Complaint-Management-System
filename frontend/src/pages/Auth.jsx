import { useState } from 'react';
import { api } from '../api';

export default function Auth({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [f, setF] = useState({});
  const [msg, setMsg] = useState('');

  const field = (name, label, type = 'text', required = true) => (
    <label>{label}
      <input type={type} required={required} value={f[name] || ''}
        minLength={name === 'password' ? 6 : undefined}
        onChange={e => setF({ ...f, [name]: e.target.value })} />
    </label>
  );

  const submit = async e => {
  e.preventDefault();
  setMsg('');

  try {
    if (isNew) {
      await api('/auth/register', 'POST', f);
    }

    const result = await api('/auth/login', 'POST', f);

    onLogin(result.user);

  } catch (err) {
    setMsg(err.message);
  }
};

  return (
    <div className="auth">
      <div>
        <h1>Something broken on campus? Put it on record.</h1>
        <p>File a complaint, then check back to see who is working on it.</p>
      </div>
      <form className="sheet" onSubmit={submit}>
        <h2>{isNew ? 'Create your account' : 'Log in'}</h2>
        {isNew && field('name', 'Full name')}
        {isNew && field('rollNo', 'Roll number')}
        {isNew && field('branch', 'Branch')}
        {field('email', 'Email', 'email')}
        {field('password', 'Password', 'password')}
        {msg && <p className="error">{msg}</p>}
        <button>{isNew ? 'Create account' : 'Log in'}</button>
        <button type="button" className="link" onClick={() => { setIsNew(!isNew); setMsg(''); }}>
          {isNew ? 'I already have an account' : 'New student? Register'}
        </button>
      </form>
    </div>
  );
}
