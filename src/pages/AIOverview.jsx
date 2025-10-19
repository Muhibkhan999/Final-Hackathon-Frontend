import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { getFile, analyzeFile, getVital, analyzeVital } from '../services/api';

const AIOverview = () => {
  const { type, id } = useParams(); // type can be 'report' or 'vital'
  const { t, isUrdu } = useLanguage();
  const navigate = useNavigate();
  
  const [data, setData] = useState(null);
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, [id, type]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      if (type === 'report') {
        const response = await getFile(id);
        setData(response.file);
        setInsight(response.insight);
        
        // Auto-analyze if not analyzed yet
        if (!response.insight) {
          await handleAnalyze(response.file);
        }
      } else if (type === 'vital') {
        const response = await getVital(id);
        setData(response.vital);
        setInsight(response.insight);
        
        // Auto-analyze if not analyzed yet
        if (!response.insight) {
          await handleAnalyzeVital(response.vital);
        }
      }
    } catch (err) {
      setError(t({ 
        english: 'Failed to load data', 
        urdu: 'Data load nahi ho saka' 
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (fileData) => {
    try {
      setAnalyzing(true);
      const response = await analyzeFile(fileData._id);
      setInsight(response.insight);
    } catch (err) {
      setError(t({ 
        english: 'Analysis failed', 
        urdu: 'Analysis fail ho gayi' 
      }));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAnalyzeVital = async (vitalData) => {
    try {
      setAnalyzing(true);
      const response = await analyzeVital(vitalData._id);
      setInsight(response.insight);
    } catch (err) {
      console.error('Vital analysis error:', err);
      setError(t({ 
        english: 'Analysis failed. Please try again.', 
        urdu: 'Analysis fail ho gayi. Dobara try karein.' 
      }));
      // Don't stop loading - allow page to show with error
      setLoading(false);
    } finally {
      setAnalyzing(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading || analyzing) {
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
          {analyzing ? t({ 
            english: '🤖 Analyzing with AI...', 
            urdu: '🤖 AI se analyze ho raha hai...' 
          }) : t({ 
            english: 'Loading...', 
            urdu: 'Load ho raha hai...' 
          })}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px' }}>
        <div style={{ maxWidth: '600px', margin: '100px auto', textAlign: 'center' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>⚠️</div>
          <div style={{ color: 'white', fontSize: '20px', marginBottom: '20px' }}>{error}</div>
          <button
            onClick={() => navigate('/health-dashboard')}
            style={{
              padding: '12px 24px',
              background: 'white',
              color: '#667eea',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            {t({ english: '← Back to Dashboard', urdu: '← Dashboard par wapas' })}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Back Button */}
        <motion.div
          style={{ marginBottom: '20px' }}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Link to="/health-dashboard" style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>
            ← {t({ english: 'Back to Dashboard', urdu: 'Dashboard par wapas' })}
          </Link>
        </motion.div>

        {/* Header Card */}
        <motion.div
          style={{
            background: 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(10px)',
            borderRadius: '20px',
            padding: '28px',
            marginBottom: '20px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
            <div style={{ 
              width: '56px', 
              height: '56px', 
              borderRadius: '14px', 
              background: type === 'report' 
                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              boxShadow: '0 6px 16px rgba(0,0,0,0.2)'
            }}>
              {type === 'report' ? '📄' : '❤️'}
            </div>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: '800', margin: 0, color: '#1e293b' }}>
                🤖 {t({ english: 'AI Overview', urdu: 'AI Overview' })}
              </h1>
              <p style={{ fontSize: '14px', color: '#64748b', margin: '4px 0 0 0' }}>
                {type === 'report' 
                  ? (data?.fileName || t({ english: 'Medical Report', urdu: 'Medical Report' }))
                  : t({ english: 'Vitals Entry', urdu: 'Vitals Entry' })}
              </p>
            </div>
          </div>

          {type === 'report' && data && (
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '13px', color: '#64748b' }}>
              <span>📅 {formatDate(data.reportDate || data.uploadDate)}</span>
              <span>📦 {data.fileType?.replace('_', ' ').toUpperCase()}</span>
              {data.analyzed && <span style={{ color: '#10b981', fontWeight: '600' }}>✓ Analyzed</span>}
            </div>
          )}

          {type === 'vital' && data && (
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '14px', marginTop: '16px' }}>
              {data.systolic && data.diastolic && (
                <div style={{ padding: '8px 12px', background: '#fef3c7', borderRadius: '8px' }}>
                  <span style={{ color: '#78350f', fontWeight: '600' }}>BP: {data.systolic}/{data.diastolic}</span>
                </div>
              )}
              {data.bloodSugar && (
                <div style={{ padding: '8px 12px', background: '#fee2e2', borderRadius: '8px' }}>
                  <span style={{ color: '#991b1b', fontWeight: '600' }}>Sugar: {data.bloodSugar} mg/dL</span>
                </div>
              )}
              {data.weight && (
                <div style={{ padding: '8px 12px', background: '#dbeafe', borderRadius: '8px' }}>
                  <span style={{ color: '#1e3a8a', fontWeight: '600' }}>Weight: {data.weight} kg</span>
                </div>
              )}
              {data.heartRate && (
                <div style={{ padding: '8px 12px', background: '#dcfce7', borderRadius: '8px' }}>
                  <span style={{ color: '#065f46', fontWeight: '600' }}>HR: {data.heartRate} bpm</span>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* AI Analysis */}
        {insight && (
          <AnimatePresence>
            {/* Summary */}
            <motion.div
              style={{
                background: 'white',
                borderRadius: '16px',
                padding: '24px',
                marginBottom: '20px',
                boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '24px' }}>📝</span>
                {t({ english: 'AI Summary', urdu: 'AI Summary' })}
              </h2>
              <div style={{ 
                padding: '16px', 
                background: isUrdu ? '#fef3c7' : '#dbeafe', 
                borderRadius: '12px',
                fontSize: '16px',
                lineHeight: '1.8',
                color: '#1e293b'
              }}>
                {isUrdu ? insight.summaryUrdu : insight.summaryEnglish}
              </div>
            </motion.div>

            {/* ACTIONABLE SUGGESTIONS - PROMINENT SECTION */}
            {insight.suggestions && insight.suggestions.length > 0 && (
              <motion.div
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  borderRadius: '16px',
                  padding: '28px',
                  marginBottom: '20px',
                  boxShadow: '0 10px 40px rgba(16, 185, 129, 0.3)',
                  border: '2px solid #10b981',
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '16px', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '28px' }}>💡</span>
                  {t({ english: 'What You Should Do Right Now', urdu: 'Aapko Abhi Kya Karna Chahiye' })}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {insight.suggestions.map((suggestion, idx) => (
                    <motion.div
                      key={idx}
                      style={{
                        padding: '18px',
                        background: 'white',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        display: 'flex',
                        gap: '14px',
                        alignItems: 'flex-start',
                      }}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + idx * 0.05 }}
                    >
                      <div style={{ 
                        minWidth: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '16px',
                        flexShrink: 0,
                      }}>
                        {idx + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', lineHeight: '1.6' }}>
                          {isUrdu ? suggestion.urdu : suggestion.english}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <div style={{ marginTop: '16px', padding: '12px', background: 'rgba(255, 255, 255, 0.2)', borderRadius: '8px', fontSize: '13px', color: 'white', textAlign: 'center' }}>
                  ✨ {t({ english: 'Start with just one suggestion today!', urdu: 'Aaj sirf ek suggestion se shuru karein!' })}
                </div>
              </motion.div>
            )}

            {/* Abnormal Values (Reports only) */}
            {type === 'report' && insight.abnormalValues && insight.abnormalValues.length > 0 && (
              <motion.div
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '24px',
                  marginBottom: '20px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '24px' }}>⚠️</span>
                  {t({ english: 'Abnormal Values', urdu: 'Abnormal Values' })}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {insight.abnormalValues.map((val, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '16px',
                        background: val.severity === 'critical' ? '#fee2e2' : val.severity === 'high' ? '#fed7aa' : '#fef3c7',
                        borderLeft: `4px solid ${val.severity === 'critical' ? '#dc2626' : val.severity === 'high' ? '#ea580c' : '#f59e0b'}`,
                        borderRadius: '8px',
                      }}
                    >
                      <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '4px' }}>
                        {val.parameter}
                      </div>
                      <div style={{ fontSize: '14px', color: '#64748b' }}>
                        Value: {val.value} | Normal: {val.normalRange}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Doctor Questions */}
            {insight.doctorQuestions && insight.doctorQuestions.length > 0 && (
              <motion.div
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '24px',
                  marginBottom: '20px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '24px' }}>❓</span>
                  {t({ english: 'Questions for Doctor', urdu: 'Doctor se Puchne ke Sawal' })}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {insight.doctorQuestions.map((q, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '14px',
                        background: '#f8fafc',
                        borderLeft: '4px solid #667eea',
                        borderRadius: '6px',
                        fontSize: '15px',
                        color: '#1e293b',
                      }}
                    >
                      <span style={{ fontWeight: '600', color: '#667eea', marginRight: '8px' }}>Q{idx + 1}:</span>
                      {isUrdu ? q.urdu : q.english}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Recommendations Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '20px' }}>
              {/* Foods to Avoid */}
              {insight.foodsToAvoid && insight.foodsToAvoid.length > 0 && (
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
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '22px' }}>🚫</span>
                    {t({ english: 'Avoid', urdu: 'Avoid Karein' })}
                  </h3>
                  <ul style={{ paddingLeft: '20px', margin: 0, listStyleType: 'none' }}>
                    {insight.foodsToAvoid.map((food, idx) => (
                      <li key={idx} style={{ marginBottom: '8px', fontSize: '14px', color: '#64748b', position: 'relative', paddingLeft: '20px' }}>
                        <span style={{ position: 'absolute', left: 0 }}>❌</span>
                        {isUrdu ? food.urdu : food.english}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}

              {/* Recommended Foods */}
              {insight.recommendedFoods && insight.recommendedFoods.length > 0 && (
                <motion.div
                  style={{
                    background: 'white',
                    borderRadius: '16px',
                    padding: '24px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                  }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '22px' }}>✅</span>
                    {t({ english: 'Recommended', urdu: 'Tavsiya' })}
                  </h3>
                  <ul style={{ paddingLeft: '20px', margin: 0, listStyleType: 'none' }}>
                    {insight.recommendedFoods.map((food, idx) => (
                      <li key={idx} style={{ marginBottom: '8px', fontSize: '14px', color: '#16a34a', position: 'relative', paddingLeft: '20px' }}>
                        <span style={{ position: 'absolute', left: 0 }}>✔️</span>
                        {isUrdu ? food.urdu : food.english}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </div>

            {/* Home Remedies */}
            {insight.homeRemedies && insight.homeRemedies.length > 0 && (
              <motion.div
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '24px',
                  marginBottom: '20px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '24px' }}>🏠</span>
                  {t({ english: 'Home Remedies', urdu: 'Gharelu Nuskhe' })}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {insight.homeRemedies.map((remedy, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '16px',
                        background: '#f0fdf4',
                        borderLeft: '4px solid #10b981',
                        borderRadius: '8px',
                        fontSize: '15px',
                        color: '#1e293b',
                      }}
                    >
                      <span style={{ fontWeight: '600', marginRight: '8px' }}>{idx + 1}.</span>
                      {isUrdu ? remedy.urdu : remedy.english}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Disclaimer */}
            <motion.div
              style={{
                padding: '20px',
                background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
                borderRadius: '12px',
                fontSize: '14px',
                color: '#991b1b',
                lineHeight: '1.6',
                border: '2px solid #fca5a5',
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              <div style={{ fontWeight: '700', marginBottom: '8px', fontSize: '15px' }}>
                ⚠️ {t({ english: 'Medical Disclaimer', urdu: 'Medical Disclaimer' })}
              </div>
              {isUrdu ? insight.disclaimer?.urdu : insight.disclaimer?.english}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default AIOverview;
