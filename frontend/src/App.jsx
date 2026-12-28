import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Auth from './pages/Auth';
import Student from './pages/Student';
import Admin from './pages/Admin';
import { api } from './api';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore login session after refresh
  useEffect(() => {
    api('/auth/me')
      .then(result => setUser(result.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = userData => {
    setUser(userData);
  };

  const logout = async () => {
    try {
      await api('/auth/logout', 'POST');
    } catch (error) {
      console.log(error.message);
    } finally {
      setUser(null);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <>
      <header>
        <strong>Campus Complaint Register</strong>

        {user && (
          <span>
            {user.name}
            <button className="link" onClick={logout}>
              Log out
            </button>
          </span>
        )}
      </header>

      <main>
        <Routes>
          <Route
            path="/"
            element={
              !user ? (
                <Auth onLogin={login} />
              ) : user.role === 'admin' ? (
                <Admin />
              ) : (
                <Student />
              )
            }
          />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}