import { createContext, useState, useEffect, useContext } from 'react';
import { firebaseAuth, googleProvider } from '../firebase';
import { 
  signInWithPopup, 
  signInWithRedirect, 
  getRedirectResult,
  setPersistence,
  browserLocalPersistence,
  signOut as fbSignOut, 
  sendPasswordResetEmail 
} from 'firebase/auth';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Centralize post-Firebase-login flow
  const completeGoogleLogin = async (fbUser) => {
    const resp = await fetch('http://localhost:5000/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: fbUser.email,
        name: fbUser.displayName,
        photoURL: fbUser.photoURL,
        uid: fbUser.uid,
      }),
    });
    if (!resp.ok) {
      const data = await resp.json().catch(() => ({}));
      throw new Error(data.message || 'Failed to sign in with Google');
    }
    const data = await resp.json();
    const nextUser = {
      _id: data._id,
      name: data.name,
      email: data.email,
      photoURL: data.avatar || fbUser.photoURL || null,
      createdAt: data.createdAt,
      token: data.token,
    };
    setUser(nextUser);
    localStorage.setItem('auth_user', JSON.stringify(nextUser));
    return { success: true };
  };

  useEffect(() => {
    try {
      const cached = localStorage.getItem('auth_user');
      if (cached) setUser(JSON.parse(cached));
    } finally {
      setLoading(false);
    }
  }, []);

  // Ensure persistent auth and handle Google redirect result
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await setPersistence(firebaseAuth, browserLocalPersistence);
      } catch (_) {}
      try {
        const result = await getRedirectResult(firebaseAuth);
        if (mounted && result && result.user) {
          await completeGoogleLogin(result.user);
        }
      } catch (e) {
        // Ignore if no redirect result or blocked by browser settings
      }
    })();
    return () => { mounted = false; };
  }, []);

  const register = async (name, email, password, avatar = '') => {
    try {
      setError(null);
      setLoading(true);

      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, avatar }),
      });

      const data = await response.json();

      if (!response.ok) {
        const message = data.message || 'Registration failed';
        setError(message);
        return { success: false, error: message };
      }

      const nextUser = {
        _id: data._id,
        name: data.name,
        email: data.email,
        photoURL: data.avatar || null,
        createdAt: data.createdAt,
        token: data.token,
      };

      setUser(nextUser);
      localStorage.setItem('auth_user', JSON.stringify(nextUser));
      return { success: true };
    } catch (err) {
      const message = err.message || 'Registration failed';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      setLoading(true);

      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Display "Wrong Credentials" for invalid login
        const message = response.status === 401 || data.message === 'Invalid credentials' 
          ? 'Wrong Credentials' 
          : data.message || 'Login failed';
        setError(message);
        return { success: false, error: message };
      }

      const nextUser = {
        _id: data._id,
        name: data.name,
        email: data.email,
        photoURL: data.avatar || null,
        createdAt: data.createdAt,
        token: data.token,
      };

      setUser(nextUser);
      localStorage.setItem('auth_user', JSON.stringify(nextUser));
      return { success: true };
    } catch (err) {
      const message = 'Wrong Credentials';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await fbSignOut(firebaseAuth);
    } finally {
      setUser(null);
      localStorage.removeItem('auth_user');
    }
  };

  const googleSignIn = async () => {
    try {
      setError(null);
      const result = await signInWithPopup(firebaseAuth, googleProvider);
      const fbUser = result.user;
      return await completeGoogleLogin(fbUser);
    } catch (err) {
      // Fallback to redirect for popup/cookie issues
      if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/internal-error')) {
        try {
          await signInWithRedirect(firebaseAuth, googleProvider);
          return { success: false, error: 'Redirecting to Google...' };
        } catch (e) {
          const message = e.message || 'Google sign-in failed (redirect)';
          setError(message);
          return { success: false, error: message };
        }
      }
      const message = err.message || 'Google sign-in failed';
      setError(message);
      return { success: false, error: message };
    }
  };

  const forgotPassword = async (email) => {
    try {
      setError(null);
      setLoading(true);
      
      // Firebase password reset email
      await sendPasswordResetEmail(firebaseAuth, email, {
        url: window.location.origin + '/login',
        handleCodeInApp: false,
      });
      
      return { 
        success: true, 
        message: 'Password reset email sent! Please check your inbox.' 
      };
    } catch (err) {
      let message = 'Failed to send password reset email';
      
      // Handle specific Firebase errors
      if (err.code === 'auth/user-not-found') {
        message = 'No account found with this email address';
      } else if (err.code === 'auth/invalid-email') {
        message = 'Invalid email address';
      } else if (err.code === 'auth/too-many-requests') {
        message = 'Too many requests. Please try again later';
      } else if (err.message) {
        message = err.message;
      }
      
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    error,
    register,
    login,
    logout,
    googleSignIn,
    forgotPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};