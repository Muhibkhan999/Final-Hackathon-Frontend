import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard">
      <motion.nav 
        className="navbar"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <h1>Dashboard</h1>
        <motion.button
          onClick={handleLogout}
          className="py-2 px-4 text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Logout
        </motion.button>
      </motion.nav>

      <div className="dashboard-content">
        <motion.div 
          className="card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {(user?.photoURL || user?.avatar) && (
              <img src={user.photoURL || user.avatar} alt={user?.name || 'User'} width={48} height={48} style={{ borderRadius: '9999px', objectFit: 'cover' }} />
            )}
            <h2>Welcome, {user?.name}! 🎉</h2>
          </div>
          <div className="info-grid">
            <motion.div 
              className="info-item"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            >
              <div className="info-label">Full name</div>
              <div className="info-value">{user?.name}</div>
            </motion.div>
            <motion.div 
              className="info-item"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
            >
              <div className="info-label">Email address</div>
              <div className="info-value">{user?.email}</div>
            </motion.div>
            <motion.div 
              className="info-item"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            >
              <div className="info-label">Account created</div>
              <div className="info-value">
                {new Date(user?.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </motion.div>
            <motion.div 
              className="info-item"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6, duration: 0.4 }}
            >
              <div className="info-label">User ID</div>
              <div className="info-value" style={{ fontFamily: 'monospace' }}>{user?._id}</div>
            </motion.div>
          </div>
        </motion.div>

        <motion.div 
          className="card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5 }}
        >
          <h3>🎊 Congratulations!</h3>
          <p style={{ color: '#4a5568', marginBottom: '1rem' }}>
            Your MERN authentication system is working perfectly! You have successfully:
          </p>
          <ul className="feature-list">
            <motion.li
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8, duration: 0.3 }}
            >
              Built a complete backend with Node.js, Express, and MongoDB
            </motion.li>
            <motion.li
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9, duration: 0.3 }}
            >
              Implemented JWT authentication with secure password hashing
            </motion.li>
            <motion.li
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.0, duration: 0.3 }}
            >
              Created a beautiful React frontend with custom CSS and animations
            </motion.li>
            <motion.li
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.1, duration: 0.3 }}
            >
              Set up protected routes and global state management
            </motion.li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;