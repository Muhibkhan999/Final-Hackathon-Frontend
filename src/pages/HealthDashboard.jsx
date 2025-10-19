import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getFiles, getVitals, getVitalsStats } from '../services/api';

const HealthDashboard = () => {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t, isUrdu } = useLanguage();
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [vitals, setVitals] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [filesData, vitalsData, statsData] = await Promise.all([
        getFiles(),
        getVitals({ limit: 5 }),
        getVitalsStats(30),
      ]);
      
      setFiles(filesData.files || []);
      setVitals(vitalsData.vitals || []);
      setStats(statsData.stats || null);
    } catch (error) {
      console.error('Dashboard data fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px' }}>
      {/* Navbar */}
      <motion.nav
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          padding: '16px 24px',
          borderRadius: '16px',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        }}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            🏥 HealthMate
          </h1>
          {user?.photoURL && (
            <img src={user.photoURL} alt={user.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
          )}
          <span style={{ fontWeight: '500' }}>{user?.name}</span>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={toggleLanguage}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: '2px solid #667eea',
              background: 'white',
              color: '#667eea',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
            }}
          >
            {isUrdu ? '🇬🇧 English' : '🇵🇰 اردو'}
          </button>
          <button
            onClick={handleLogout}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            {t({ english: 'Logout', urdu: 'Logout' })}
          </button>
        </div>
      </motion.nav>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <motion.div
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '24px',
            borderRadius: '16px',
            color: 'white',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>
            {t({ english: 'Total Reports', urdu: 'Total Reports' })}
          </div>
          <div style={{ fontSize: '36px', fontWeight: 'bold' }}>{files.length}</div>
          <div style={{ fontSize: '12px', opacity: 0.8 }}>
            {t({ english: 'Medical documents', urdu: 'Medical documents' })}
          </div>
        </motion.div>

        <motion.div
          style={{
            background: 'white',
            padding: '24px',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>
            {t({ english: 'Vitals Entries', urdu: 'Vitals Entries' })}
          </div>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#667eea' }}>{vitals.length}</div>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>
            {t({ english: 'Last 30 days', urdu: 'Pichle 30 din' })}
          </div>
        </motion.div>

        {stats?.latest?.bloodPressure && (
          <motion.div
            style={{
              background: 'white',
              padding: '24px',
              borderRadius: '16px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>
              {t({ english: 'Latest BP', urdu: 'Latest BP' })}
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>
              {stats.latest.bloodPressure}
            </div>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>mmHg</div>
          </motion.div>
        )}

        {stats?.latest?.bloodSugar && (
          <motion.div
            style={{
              background: 'white',
              padding: '24px',
              borderRadius: '16px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>
              {t({ english: 'Latest Sugar', urdu: 'Latest Sugar' })}
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f59e0b' }}>
              {stats.latest.bloodSugar}
            </div>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>mg/dL</div>
          </motion.div>
        )}
      </div>

      {/* Quick Actions */}
      <motion.div
        style={{
          background: 'white',
          padding: '24px',
          borderRadius: '16px',
          marginBottom: '24px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b' }}>
          {t({ english: '⚡ Quick Actions', urdu: '⚡ Quick Actions' })}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          <Link to="/upload-report" style={{ textDecoration: 'none' }}>
            <motion.button
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                fontWeight: '600',
                cursor: 'pointer',
                textAlign: 'left',
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              📄 {t({ english: 'Upload Report', urdu: 'Report Upload Karein' })}
            </motion.button>
          </Link>

          <Link to="/add-vitals" style={{ textDecoration: 'none' }}>
            <motion.button
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                border: 'none',
                fontWeight: '600',
                cursor: 'pointer',
                textAlign: 'left',
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              ❤️ {t({ english: 'Add Vitals', urdu: 'Vitals Add Karein' })}
            </motion.button>
          </Link>

          <Link to="/timeline" style={{ textDecoration: 'none' }}>
            <motion.button
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                color: 'white',
                border: 'none',
                fontWeight: '600',
                cursor: 'pointer',
                textAlign: 'left',
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              📊 {t({ english: 'View Timeline', urdu: 'Timeline Dekhein' })}
            </motion.button>
          </Link>

          <Link to="/ai-vitals-analysis" style={{ textDecoration: 'none' }}>
            <motion.button
              style={{
                width: '100%',
                padding: '18px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #ff6b6b 0%, #ff9ff3 50%, #54a0ff 100%)',
                backgroundSize: '400% 400%',
                color: 'white',
                border: '2px solid rgba(255, 255, 255, 0.3)',
                fontWeight: '700',
                cursor: 'pointer',
                textAlign: 'left',
                boxShadow: '0 8px 25px rgba(255, 107, 107, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.2)',
                position: 'relative',
                overflow: 'hidden',
                fontSize: '16px'
              }}
              animate={{ 
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
              }}
              transition={{ 
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              whileHover={{ 
                scale: 1.05,
                boxShadow: '0 12px 35px rgba(255, 107, 107, 0.6), 0 0 0 3px rgba(255, 255, 255, 0.4)'
              }}
              whileTap={{ scale: 0.95 }}
            >
              <span style={{ 
                fontSize: '20px',
                filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.8))',
                textShadow: '0 0 10px rgba(255,255,255,0.8)'
              }}>
                🧠 {t({ english: 'AI Vitals Analysis', urdu: 'AI Vitals Analysis' })}
              </span>
            </motion.button>
          </Link>
        </div>
      </motion.div>

      {/* Recent Reports & Vitals Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        {/* Recent Reports */}
        <motion.div
          style={{
            background: 'white',
            padding: '24px',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          }}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b' }}>
            {t({ english: '📋 Recent Reports', urdu: '📋 Recent Reports' })}
          </h3>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
              {t({ english: 'Loading...', urdu: 'Load ho raha hai...' })}
            </div>
          ) : files.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
              <p>{t({ english: 'No reports yet', urdu: 'Abhi koi report nahi hai' })}</p>
              <Link to="/upload-report" style={{ color: '#667eea', textDecoration: 'underline' }}>
                {t({ english: 'Upload your first report', urdu: 'Apni pehli report upload karein' })}
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {files.slice(0, 5).map((file, index) => (
                <motion.div
                  key={file._id}
                  style={{
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    transition: 'all 0.3s',
                  }}
                  whileHover={{ backgroundColor: '#f8fafc', scale: 1.02 }}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                >
                  <Link to={`/view-report/${file._id}`} style={{ textDecoration: 'none' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <div>
                        <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '4px' }}>
                          {file.fileName}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          {formatDate(file.reportDate || file.uploadDate)}
                        </div>
                      </div>
                      {file.analyzed && (
                        <span style={{ fontSize: '12px', padding: '4px 8px', borderRadius: '4px', background: '#dcfce7', color: '#166534' }}>
                          ✓ {t({ english: 'Analyzed', urdu: 'Analyzed' })}
                        </span>
                      )}
                    </div>
                  </Link>
                  <Link to={`/ai-overview/report/${file._id}`} style={{ textDecoration: 'none' }}>
                    <motion.button
                      whileHover={{ scale: 1.03, boxShadow: '0 3px 12px rgba(102, 126, 234, 0.4)' }}
                      whileTap={{ scale: 0.97 }}
                      style={{
                        width: '100%',
                        padding: '6px 10px',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        fontSize: '12px',
                        boxShadow: '0 2px 6px rgba(102, 126, 234, 0.25)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <span style={{ fontSize: '14px' }}>🤖</span>
                      <span>{t({ english: 'AI Overview', urdu: 'AI Overview' })}</span>
                    </motion.button>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Recent Vitals */}
        <motion.div
          style={{
            background: 'white',
            padding: '24px',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          }}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b' }}>
            {t({ english: '❤️ Recent Vitals', urdu: '❤️ Recent Vitals' })}
          </h3>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
              {t({ english: 'Loading...', urdu: 'Load ho raha hai...' })}
            </div>
          ) : vitals.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
              <p>{t({ english: 'No vitals recorded', urdu: 'Abhi koi vitals nahi hain' })}</p>
              <Link to="/add-vitals" style={{ color: '#667eea', textDecoration: 'underline' }}>
                {t({ english: 'Add your first entry', urdu: 'Apni pehli entry add karein' })}
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {vitals.slice(0, 5).map((vital, index) => (
                <motion.div
                  key={vital._id}
                  style={{
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    background: '#fafafa',
                  }}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {formatDate(vital.date)}
                    </div>
                    {vital.mood && <div>😊</div>}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', fontSize: '13px', marginBottom: '10px' }}>
                    {vital.systolic && vital.diastolic && (
                      <div>
                        <span style={{ color: '#64748b' }}>BP: </span>
                        <span style={{ fontWeight: '600', color: '#1e293b' }}>
                          {vital.systolic}/{vital.diastolic}
                        </span>
                      </div>
                    )}
                    {vital.bloodSugar && (
                      <div>
                        <span style={{ color: '#64748b' }}>Sugar: </span>
                        <span style={{ fontWeight: '600', color: '#1e293b' }}>{vital.bloodSugar}</span>
                      </div>
                    )}
                    {vital.weight && (
                      <div>
                        <span style={{ color: '#64748b' }}>Weight: </span>
                        <span style={{ fontWeight: '600', color: '#1e293b' }}>{vital.weight} kg</span>
                      </div>
                    )}
                    {vital.heartRate && (
                      <div>
                        <span style={{ color: '#64748b' }}>HR: </span>
                        <span style={{ fontWeight: '600', color: '#1e293b' }}>{vital.heartRate} bpm</span>
                      </div>
                    )}
                  </div>
                  <Link to={`/ai-overview/vital/${vital._id}`} style={{ textDecoration: 'none' }}>
                    <motion.button
                      whileHover={{ scale: 1.03, boxShadow: '0 3px 12px rgba(16, 185, 129, 0.4)' }}
                      whileTap={{ scale: 0.97 }}
                      style={{
                        width: '100%',
                        padding: '6px 10px',
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        fontSize: '12px',
                        boxShadow: '0 2px 6px rgba(16, 185, 129, 0.25)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <span style={{ fontSize: '14px' }}>🤖</span>
                      <span>{t({ english: 'AI Overview', urdu: 'AI Overview' })}</span>
                    </motion.button>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Disclaimer */}
      <motion.div
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          padding: '16px 24px',
          borderRadius: '12px',
          marginTop: '24px',
          textAlign: 'center',
          fontSize: '13px',
          color: '#64748b',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        ⚠️ {t({
          english: 'This AI analysis is for informational purposes only. Always consult your doctor before making any medical decisions.',
          urdu: 'Yeh AI analysis sirf samajhne ke liye hai. Koi bhi medical decision lene se pehle apne doctor se zaroor consult karein.',
        })}
      </motion.div>
    </div>
  );
};

export default HealthDashboard;
