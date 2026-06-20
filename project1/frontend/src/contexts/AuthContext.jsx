import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const load = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => load('pa_user'));
  const [role, setRole] = useState(() => localStorage.getItem('pa_role'));

  const saveUser = (userData, userRole) => {
    setUser(userData);
    setRole(userRole);
    localStorage.setItem('pa_user', JSON.stringify(userData));
    localStorage.setItem('pa_role', userRole);
    if (userData?.token) localStorage.setItem('pa_token', userData.token);
  };

  const loginRecruiter = (data) => saveUser(data, 'recruiter');
  const loginCandidate = (data) => saveUser(data, 'candidate');

  const logout = () => {
    setUser(null);
    setRole(null);
    localStorage.removeItem('pa_user');
    localStorage.removeItem('pa_role');
    localStorage.removeItem('pa_token');
  };

  return (
    <AuthContext.Provider value={{ user, role, loginRecruiter, loginCandidate, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
