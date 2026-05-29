import { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [etudiant, setEtudiant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('etudiant');
    if (token && user) {
      setEtudiant(JSON.parse(user));
    }
    setLoading(false);
  }, []);

  const login = (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('etudiant', JSON.stringify(user));
    setEtudiant(user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('etudiant');
    setEtudiant(null);
  };

  return (
    <AuthContext.Provider value={{ etudiant, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
