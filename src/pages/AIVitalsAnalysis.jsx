import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { getVitalsDashboard, getVitalsTrends, getPersonalizedRecommendations, getVitalsAnalytics } from '../services/api';

const AIVitalsAnalysis = () => {
  const { t, isUrdu } = useLanguage();
  const navigate = useNavigate();
  
  const [dashboardData, setDashboardData] = useState(null);
  const [trendsData, setTrendsData] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [dashboard, trends, recs, analyticsData] = await Promise.all([
        getVitalsDashboard(),
        getVitalsTrends(),
        getPersonalizedRecommendations(),
        getVitalsAnalytics()
      ]);
      
      setDashboardData(dashboard);
      setTrendsData(trends);
      setRecommendations(recs);
      setAnalytics(analyticsData);
    } catch (err) {
      setError(t({ 
        english: 'Failed to load analysis data', 
        urdu: 'Analysis data load nahi ho saka' 
      }));
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', label: t({ english: 'Overview', urdu: 'Overview' }), icon: '📊' },
    { id: 'trends', label: t({ english: 'Trends', urdu: 'Trends' }), icon: '📈' },
    { id: 'recommendations', label: t({ english: 'Recommendations', urdu: 'Recommendations' }), icon: '💡' },
    { id: 'analytics', label: t({ english: 'Analytics', urdu: 'Analytics' }), icon: '🔍' }
  ];

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          style={{
            width: '60px',
            height: '60px',
            border: '4px solid rgba(255,255,255,0.3)',
            borderTop: '4px solid white',
            borderRadius: '50%'
          }}
        />
        <div style={{ color: 'white', fontSize: '18px', textAlign: 'center' }}>
          🤖 {t({ english: 'Loading AI Analysis...', urdu: 'AI Analysis load ho raha hai...' })}
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 25%, #ff9ff3 50%, #54a0ff 75%, #5f27cd 100%)',
      backgroundSize: '400% 400%',
      animation: 'gradientShift 8s ease infinite',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated Background Elements */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '10%',
        width: '100px',
        height: '100px',
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '50%',
        animation: 'float 6s ease-in-out infinite'
      }} />
      <div style={{
        position: 'absolute',
        top: '20%',
        right: '15%',
        width: '150px',
        height: '150px',
        background: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '50%',
        animation: 'float 8s ease-in-out infinite reverse'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        left: '20%',
        width: '80px',
        height: '80px',
        background: 'rgba(255, 255, 255, 0.08)',
        borderRadius: '50%',
        animation: 'float 7s ease-in-out infinite'
      }} />
      
      <style jsx>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(255, 107, 107, 0.5); }
          50% { box-shadow: 0 0 40px rgba(255, 107, 107, 0.8), 0 0 60px rgba(255, 107, 107, 0.6); }
        }
      `}</style>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <motion.div
          style={{
            background: 'rgba(255, 255, 255, 0.15)',
            backdropFilter: 'blur(20px)',
            borderRadius: '25px',
            padding: '32px',
            marginBottom: '24px',
            boxShadow: '0 25px 80px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.2)',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            position: 'relative',
            overflow: 'hidden'
          }}
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {/* Animated border glow */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            borderRadius: '25px',
            background: 'linear-gradient(45deg, #ff6b6b, #ff9ff3, #54a0ff, #5f27cd)',
            backgroundSize: '400% 400%',
            animation: 'gradientShift 3s ease infinite',
            zIndex: -1,
            opacity: 0.3
          }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
            <motion.div 
              style={{ 
                width: '70px', 
                height: '70px', 
                borderRadius: '20px', 
                background: 'linear-gradient(135deg, #ff6b6b 0%, #ff9ff3 50%, #54a0ff 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                boxShadow: '0 10px 30px rgba(255, 107, 107, 0.4), 0 0 0 3px rgba(255, 255, 255, 0.2)',
                border: '2px solid rgba(255, 255, 255, 0.3)',
                position: 'relative',
                overflow: 'hidden'
              }}
              animate={{ 
                rotate: [0, 5, -5, 0],
                scale: [1, 1.05, 1]
              }}
              transition={{ 
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              {/* Animated background */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(45deg, #ff6b6b, #ff9ff3, #54a0ff, #5f27cd)',
                backgroundSize: '400% 400%',
                animation: 'gradientShift 2s ease infinite',
                opacity: 0.7
              }} />
              <span style={{ position: 'relative', zIndex: 1, filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.8))' }}>🤖</span>
            </motion.div>
            <div>
              <motion.h1 
                style={{ 
                  fontSize: '32px', 
                  fontWeight: '900', 
                  margin: 0, 
                  background: 'linear-gradient(135deg, #ff6b6b 0%, #ff9ff3 25%, #54a0ff 50%, #5f27cd 75%, #ff6b6b 100%)',
                  backgroundSize: '400% 400%',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  textShadow: '0 0 30px rgba(255, 107, 107, 0.5)',
                  filter: 'drop-shadow(0 0 20px rgba(255, 107, 107, 0.3))'
                }}
                animate={{ 
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                }}
                transition={{ 
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                🧠 {t({ english: 'AI Vitals Analysis', urdu: 'AI Vitals Analysis' })}
              </motion.h1>
              <motion.p 
                style={{ 
                  fontSize: '16px', 
                  color: 'rgba(255, 255, 255, 0.9)', 
                  margin: '8px 0 0 0',
                  textShadow: '0 0 10px rgba(255, 255, 255, 0.5)',
                  fontWeight: '500'
                }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                {t({ english: 'Comprehensive health insights powered by AI', urdu: 'AI se powered comprehensive health insights' })}
              </motion.p>
            </div>
          </div>

          <Link to="/health-dashboard" style={{ color: '#667eea', textDecoration: 'none', fontSize: '14px' }}>
            ← {t({ english: 'Back to Dashboard', urdu: 'Dashboard par wapas' })}
          </Link>
        </motion.div>

        {/* Tabs */}
        <motion.div
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '12px',
            marginBottom: '24px',
            boxShadow: '0 15px 40px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.2)',
            border: '2px solid rgba(255, 255, 255, 0.2)',
            display: 'flex',
            gap: '12px',
            position: 'relative',
            overflow: 'hidden'
          }}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          {/* Animated background */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(45deg, #ff6b6b, #ff9ff3, #54a0ff, #5f27cd)',
            backgroundSize: '400% 400%',
            animation: 'gradientShift 4s ease infinite',
            opacity: 0.1,
            zIndex: 0
          }} />
          {tabs.map((tab, index) => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1,
                padding: '16px 20px',
                borderRadius: '16px',
                border: 'none',
                background: activeTab === tab.id 
                  ? 'linear-gradient(135deg, #ff6b6b 0%, #ff9ff3 50%, #54a0ff 100%)' 
                  : 'rgba(255, 255, 255, 0.1)',
                color: activeTab === tab.id ? 'white' : 'rgba(255, 255, 255, 0.8)',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                fontSize: '15px',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: activeTab === tab.id 
                  ? '0 8px 25px rgba(255, 107, 107, 0.4), 0 0 0 2px rgba(255, 255, 255, 0.3)' 
                  : '0 4px 15px rgba(0, 0, 0, 0.1)',
                border: activeTab === tab.id 
                  ? '2px solid rgba(255, 255, 255, 0.4)' 
                  : '2px solid rgba(255, 255, 255, 0.1)',
                zIndex: 1
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              whileHover={{ 
                scale: 1.05,
                boxShadow: '0 12px 35px rgba(255, 107, 107, 0.6), 0 0 0 3px rgba(255, 255, 255, 0.4)'
              }}
              whileTap={{ scale: 0.95 }}
            >
              {/* Animated background for active tab */}
              {activeTab === tab.id && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'linear-gradient(45deg, #ff6b6b, #ff9ff3, #54a0ff, #5f27cd)',
                  backgroundSize: '400% 400%',
                  animation: 'gradientShift 2s ease infinite',
                  opacity: 0.8,
                  zIndex: -1
                }} />
              )}
              <motion.span 
                style={{ 
                  fontSize: '18px',
                  filter: activeTab === tab.id ? 'drop-shadow(0 0 8px rgba(255,255,255,0.8))' : 'none'
                }}
                animate={activeTab === tab.id ? { 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.1, 1]
                } : {}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {tab.icon}
              </motion.span>
              <span style={{ 
                textShadow: activeTab === tab.id ? '0 0 10px rgba(255,255,255,0.8)' : 'none',
                fontWeight: '800'
              }}>
                {tab.label}
              </span>
            </motion.button>
          ))}
        </motion.div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <OverviewTab data={dashboardData} t={t} isUrdu={isUrdu} />
            </motion.div>
          )}
          
          {activeTab === 'trends' && (
            <motion.div
              key="trends"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <TrendsTab data={trendsData} t={t} isUrdu={isUrdu} />
            </motion.div>
          )}
          
          {activeTab === 'recommendations' && (
            <motion.div
              key="recommendations"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <RecommendationsTab data={recommendations} t={t} isUrdu={isUrdu} />
            </motion.div>
          )}
          
          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <AnalyticsTab data={analytics} t={t} isUrdu={isUrdu} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab = ({ data, t, isUrdu }) => {
  if (!data?.stats) return <div>No data available</div>;

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
        <motion.div
          style={{
            background: 'rgba(255, 255, 255, 0.15)',
            backdropFilter: 'blur(20px)',
            padding: '28px',
            borderRadius: '20px',
            color: 'white',
            boxShadow: '0 15px 40px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.2)',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            position: 'relative',
            overflow: 'hidden'
          }}
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          whileHover={{ 
            scale: 1.02,
            boxShadow: '0 20px 50px rgba(0,0,0,0.4), 0 0 0 2px rgba(255,255,255,0.4)'
          }}
        >
          {/* Animated background */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(135deg, #ff6b6b 0%, #ff9ff3 50%, #54a0ff 100%)',
            backgroundSize: '400% 400%',
            animation: 'gradientShift 6s ease infinite',
            opacity: 0.8,
            zIndex: -1
          }} />
          <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>
            📊 {t({ english: 'Total Records', urdu: 'Total Records' })}
          </div>
          <div style={{ fontSize: '36px', fontWeight: 'bold' }}>{data.stats.totalRecords}</div>
          <div style={{ fontSize: '12px', opacity: 0.8 }}>
            {data.stats.period}
          </div>
        </motion.div>

        {data.stats.latest.bloodPressure && (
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
              🩸 {t({ english: 'Latest BP', urdu: 'Latest BP' })}
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>
              {data.stats.latest.bloodPressure}
            </div>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>mmHg</div>
          </motion.div>
        )}

        {data.stats.latest.bloodSugar && (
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
              🍬 {t({ english: 'Latest Sugar', urdu: 'Latest Sugar' })}
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f59e0b' }}>
              {data.stats.latest.bloodSugar}
            </div>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>mg/dL</div>
          </motion.div>
        )}
      </div>

      {/* AI Insights */}
      {data.aiInsights && (
        <motion.div
          style={{
            background: 'white',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🤖 {t({ english: 'AI Health Assessment', urdu: 'AI Health Assessment' })}
          </h2>
          <div style={{ 
            padding: '16px', 
            background: data.aiInsights.status === 'critical' ? '#fee2e2' : 
                       data.aiInsights.status === 'warning' ? '#fef3c7' : '#dcfce7', 
            borderRadius: '12px',
            fontSize: '16px',
            lineHeight: '1.8',
            color: '#1e293b'
          }}>
            {isUrdu ? data.aiInsights.messageUrdu : data.aiInsights.messageEnglish}
          </div>
        </motion.div>
      )}
    </div>
  );
};

// Trends Tab Component
const TrendsTab = ({ data, t, isUrdu }) => {
  if (!data?.analysis) return <div>No trends data available</div>;

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <motion.div
        style={{
          background: 'white',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
          📈 {t({ english: 'Health Trends Analysis', urdu: 'Health Trends Analysis' })}
        </h2>
        
        <div style={{ 
          padding: '16px', 
          background: '#f8fafc', 
          borderRadius: '12px',
          fontSize: '16px',
          lineHeight: '1.8',
          color: '#1e293b',
          marginBottom: '20px'
        }}>
          <strong>{t({ english: 'Overall Health Status:', urdu: 'Overall Health Status:' })}</strong> {data.analysis.overallHealth}
        </div>

        {data.analysis.keyInsights && data.analysis.keyInsights.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', color: '#1e293b' }}>
              🔍 {t({ english: 'Key Insights', urdu: 'Key Insights' })}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.analysis.keyInsights.map((insight, idx) => (
                <div key={idx} style={{ 
                  padding: '12px', 
                  background: '#e0f2fe', 
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#1e293b'
                }}>
                  • {insight}
                </div>
              ))}
            </div>
          </div>
        )}

        {data.analysis.predictions && (
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', color: '#1e293b' }}>
              🔮 {t({ english: 'Predictions', urdu: 'Predictions' })}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '12px' }}>
              {data.analysis.predictions.nextMonth && (
                <div style={{ 
                  padding: '16px', 
                  background: '#f0fdf4', 
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#1e293b'
                }}>
                  <strong>{t({ english: 'Next Month:', urdu: 'Next Month:' })}</strong> {data.analysis.predictions.nextMonth}
                </div>
              )}
              {data.analysis.predictions.nextQuarter && (
                <div style={{ 
                  padding: '16px', 
                  background: '#fef3c7', 
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#1e293b'
                }}>
                  <strong>{t({ english: 'Next Quarter:', urdu: 'Next Quarter:' })}</strong> {data.analysis.predictions.nextQuarter}
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

// Recommendations Tab Component
const RecommendationsTab = ({ data, t, isUrdu }) => {
  if (!data?.recommendations) return <div>No recommendations available</div>;

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      {data.recommendations.personalizedPlan && (
        <motion.div
          style={{
            background: 'white',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🎯 {t({ english: 'Personalized Health Plan', urdu: 'Personalized Health Plan' })}
          </h2>

          {data.recommendations.personalizedPlan.dailyRoutine && data.recommendations.personalizedPlan.dailyRoutine.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', color: '#1e293b' }}>
                📅 {t({ english: 'Daily Routine', urdu: 'Daily Routine' })}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {data.recommendations.personalizedPlan.dailyRoutine.map((routine, idx) => (
                  <div key={idx} style={{ 
                    padding: '12px', 
                    background: routine.priority === 'high' ? '#fee2e2' : routine.priority === 'medium' ? '#fef3c7' : '#f0fdf4', 
                    borderRadius: '8px',
                    fontSize: '14px',
                    color: '#1e293b'
                  }}>
                    <strong>{routine.time}:</strong> {routine.activity}
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.recommendations.personalizedPlan.weeklyGoals && data.recommendations.personalizedPlan.weeklyGoals.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', color: '#1e293b' }}>
                🎯 {t({ english: 'Weekly Goals', urdu: 'Weekly Goals' })}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {data.recommendations.personalizedPlan.weeklyGoals.map((goal, idx) => (
                  <div key={idx} style={{ 
                    padding: '12px', 
                    background: '#e0f2fe', 
                    borderRadius: '8px',
                    fontSize: '14px',
                    color: '#1e293b'
                  }}>
                    <strong>{goal.goal}:</strong> {goal.target} ({goal.timeframe})
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {data.recommendations.lifestyleModifications && data.recommendations.lifestyleModifications.length > 0 && (
        <motion.div
          style={{
            background: 'white',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🔄 {t({ english: 'Lifestyle Modifications', urdu: 'Lifestyle Modifications' })}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {data.recommendations.lifestyleModifications.map((mod, idx) => (
              <div key={idx} style={{ 
                padding: '16px', 
                background: '#f8fafc', 
                borderRadius: '8px',
                fontSize: '14px',
                color: '#1e293b'
              }}>
                <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                  {mod.category}: {mod.change}
                </div>
                <div style={{ color: '#64748b', fontSize: '12px' }}>
                  Impact: {mod.impact} | Difficulty: {mod.difficulty}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

// Analytics Tab Component
const AnalyticsTab = ({ data, t, isUrdu }) => {
  if (!data?.analytics) return <div>No analytics data available</div>;

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <motion.div
        style={{
          background: 'white',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
          📊 {t({ english: 'Health Metrics Analytics', urdu: 'Health Metrics Analytics' })}
        </h2>

        <div style={{ 
          padding: '16px', 
          background: '#f8fafc', 
          borderRadius: '12px',
          fontSize: '14px',
          color: '#64748b',
          marginBottom: '20px'
        }}>
          {t({ english: 'Analysis Period:', urdu: 'Analysis Period:' })} {data.analytics.period} | 
          {t({ english: 'Data Points:', urdu: 'Data Points:' })} {data.analytics.dataPoints}
        </div>

        {data.analytics.metrics && Object.keys(data.analytics.metrics).length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            {Object.entries(data.analytics.metrics).map(([metric, data]) => (
              <div key={metric} style={{ 
                padding: '16px', 
                background: '#f0fdf4', 
                borderRadius: '8px',
                fontSize: '14px',
                color: '#1e293b'
              }}>
                <div style={{ fontWeight: 'bold', marginBottom: '8px', textTransform: 'capitalize' }}>
                  {metric.replace(/([A-Z])/g, ' $1')}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px' }}>
                  <div>Min: {data.min}</div>
                  <div>Max: {data.max}</div>
                  <div>Avg: {data.average}</div>
                  <div>Trend: {data.trend}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {data.analytics.insights && data.analytics.insights.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', color: '#1e293b' }}>
              💡 {t({ english: 'Key Insights', urdu: 'Key Insights' })}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.analytics.insights.map((insight, idx) => (
                <div key={idx} style={{ 
                  padding: '12px', 
                  background: insight.type === 'warning' ? '#fee2e2' : '#e0f2fe', 
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#1e293b'
                }}>
                  <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                    {insight.message}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    {insight.recommendation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default AIVitalsAnalysis;
