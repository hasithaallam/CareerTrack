
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check logged-in user
  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      try {
        const response = await api.get('/auth/me');

        if (isMounted) {
          setUser(response.data.data);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    checkAuth();

    // Handle unauthorized responses
    const handleUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);

    return () => {
      isMounted = false;
      window.removeEventListener(
        'auth:unauthorized',
        handleUnauthorized
      );
    };
  }, []);

  // Register
  const register = async (userData) => {
    const response = await api.post('/auth/register', userData);
    setUser(response.data.data);
    return response.data;
  };

  // Login
  const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    setUser(response.data.data);
    return response.data;
  };

  // Update Profile
  const updateProfile = async (profileData) => {
    const response = await api.put('/auth/me', profileData);
    setUser(response.data.data);
    return response.data;
  };

  // Logout
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
