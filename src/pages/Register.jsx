import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [avatar, setAvatar] = useState('');
  const { register, googleSignIn } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const result = await register(name, email, password, avatar);
    
    if (result.success) {
      navigate('/health-dashboard');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="auth-container register">
      <motion.div 
        className="auth-card"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h2>Create your account</h2>
          <p>
            Or{' '}
            <Link to="/login">sign in to existing account</Link>
          </p>
        </motion.div>
        
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <motion.div 
              className="error-message"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              {error}
            </motion.div>
          )}
          
          <motion.div 
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <input
              id="name"
              name="name"
              type="text"
              required
              className="form-input"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </motion.div>
          
          <motion.div 
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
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
            transition={{ delay: 0.5, duration: 0.4 }}
          >
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              className="form-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </motion.div>
          
          <motion.div 
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6, duration: 0.4 }}
          >
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              className="form-input"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </motion.div>

          <div className="mb-4">
            {avatar && (
              <div className="flex items-center gap-3 mb-3">
                <img
                  src={avatar}
                  alt="avatar"
                  width={64}
                  height={64}
                  style={{ width: 64, height: 64, borderRadius: '9999px', objectFit: 'cover' }}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <span className="text-sm text-gray-600">Selected avatar</span>
              </div>
            )}
            <button
              type="button"
              disabled={loading}
              className="w-full py-2 px-4 text-sm font-medium rounded-md border border-gray-200 bg-white text-gray-900 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#fff', color: '#1a202c', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: '1px solid #e2e8f0' }}
              onClick={() => {
                if (!window.cloudinary) {
                  alert('⚠️ Cloudinary widget is not loaded. Please refresh the page.');
                  return;
                }
                const widget = window.cloudinary.createUploadWidget({
                  cloudName: 'dpsxuozvq',
                  uploadPreset: 'MERN Stack Login Signup', // Change this to your actual Cloudinary upload preset
                  sources: ['local', 'url', 'camera'],
                  multiple: false,
                  cropping: true,
                  croppingAspectRatio: 1,
                  croppingShowDimensions: true,
                  folder: 'mern_avatars',
                  clientAllowedFormats: ['png', 'jpg', 'jpeg', 'gif', 'webp'],
                  maxFileSize: 5000000, // 5MB
                }, (error, result) => {
                  if (error) {
                    console.error('Cloudinary upload error:', error);
                    alert('❌ Upload failed: ' + (error.message || 'Unknown error'));
                    return;
                  }
                  if (result && result.event === 'success') {
                    console.log('✅ Avatar uploaded:', result.info.secure_url);
                    setAvatar(result.info.secure_url);
                  }
                });
                widget.open();
              }}
            >
              {avatar ? '✅ Change Avatar' : '📷 Upload Avatar'}
            </button>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#7c3aed', color: '#fff', padding: '0.5rem 1rem', borderRadius: '0.375rem' }}
            >
              {loading ? 'Creating account...' : 'Sign up'}
            </button>
          </div>

          <div className="flex items-center my-4">
            <div className="flex-1 h-px bg-gray-200"></div>
            <span className="px-3 text-xs text-gray-500">OR</span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>

          <button
            type="button"
            disabled={loading}
            className="w-full py-2 px-4 text-sm font-medium rounded-md border border-gray-200 bg-white text-gray-900 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{ backgroundColor: '#fff', color: '#1a202c', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: '1px solid #e2e8f0' }}
            onClick={async () => {
              const res = await googleSignIn();
              if (res.success) {
                navigate('/health-dashboard');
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
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default Register;