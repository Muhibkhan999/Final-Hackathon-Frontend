import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { sendPasswordResetEmail } from 'firebase/auth';
import { firebaseAuth } from '../firebase';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, googleSignIn } = useAuth();
  const navigate = useNavigate();

  const handleForgotPassword = async () => {
    try {
      const emailInput = window.prompt('Enter your email address:');
      if (!emailInput || !emailInput.trim()) return;
      
      setLoading(true);
      setError('');
      
      // DEV MODE: Try backend first to get the actual reset URL for testing
      try {
        const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailInput.trim() })
        });
        
        const data = await response.json();
        console.log('Backend response:', data);
        
        if (data.resetUrl) {
          // DEV MODE: Show the reset URL directly
          const userChoice = window.confirm(
            `✅ Reset link generated!\n\nDEV MODE: Copy this URL to test password reset:\n\n${data.resetUrl}\n\nClick OK to copy URL, or Cancel to skip.`
          );
          
          if (userChoice) {
            // Try to copy to clipboard
            navigator.clipboard.writeText(data.resetUrl).then(() => {
              alert('✅ URL copied to clipboard! Paste it in a new tab to reset your password.');
            }).catch(() => {
              window.prompt('Copy this URL manually:', data.resetUrl);
            });
          }
          return;
        } else {
          alert('✅ If an account exists with this email, a reset link was sent to your email.');
          return;
        }
      } catch (backendError) {
        console.error('Backend error, trying Firebase:', backendError);
        // Fall through to Firebase attempt
      }
      
      // Try Firebase as fallback
      await sendPasswordResetEmail(firebaseAuth, emailInput.trim());
      alert('✅ Password reset email sent via Firebase! Check your inbox (and spam folder).');
      
    } catch (error) {
      console.error('Reset error:', error);
      
      if (error.code === 'auth/invalid-email') {
        alert('❌ Please enter a valid email address.');
      } else if (error.code === 'auth/too-many-requests') {
        alert('⚠️ Too many attempts. Please wait a few minutes and try again.');
      } else if (error.code === 'auth/user-not-found') {
        alert('❌ No account found with this email address.');
      } else {
        alert(`❌ Error: ${error.message || 'Unable to send reset email'}`);
      }
      
      setError(error.message || 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    
    if (result.success) {
      navigate('/health-dashboard');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="auth-container login">
      <motion.div 
        className="auth-card"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h2>Sign in to your account</h2>
          <p>
            Or{' '}
            <Link to="/register">create a new account</Link>
          </p>
        </motion.div>
        
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <motion.div 
              className="error-message"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              {error}
            </motion.div>
          )}
          
          <motion.div 
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="form-input"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </motion.div>
          
          <motion.div 
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="form-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </motion.div>

          <div className="mb-3">
            <button
              type="button"
              onClick={handleForgotPassword}
              className="forgot-btn"
            >
              <span role="img" aria-label="key">🔑</span>
              Forgot password?
            </button>
          </div>

          <motion.button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: '#7c3aed', color: '#fff', padding: '0.5rem 1rem', borderRadius: '0.375rem' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </motion.button>

          <div style={{ margin: '1rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ flex: 1, height: 1, backgroundColor: '#e2e8f0' }}></div>
            <span style={{ color: '#718096', fontSize: 12 }}>OR</span>
            <div style={{ flex: 1, height: 1, backgroundColor: '#e2e8f0' }}></div>
          </div>

          <motion.button
            type="button"
            disabled={loading}
            className="w-full py-2 px-4 text-sm font-medium rounded-md border border-gray-200 bg-white text-gray-900 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{ backgroundColor: '#fff', color: '#1a202c', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: '1px solid #e2e8f0' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            onClick={async () => {
              try {
                setLoading(true);
                const res = await googleSignIn();
                if (res.success) {
                  navigate('/health-dashboard');
                } else {
                  setError(res.error);
                }
              } finally {
                setLoading(false);
              }
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12
              s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24
              s8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
              <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,16.108,18.961,13,24,13c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657
              C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
              <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.196l-6.198-5.238C29.211,35.091,26.715,36,24,36
              c-5.202,0-9.619-3.317-11.283-7.946l-6.561,5.053C9.463,39.556,16.227,44,24,44z"/>
              <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.793,2.238-2.231,4.166-4.092,5.566c0.001-0.001,0.002-0.001,0.003-0.002
              l6.198,5.238C36.955,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
            </svg>
            Continue with Google
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};

export default Login;