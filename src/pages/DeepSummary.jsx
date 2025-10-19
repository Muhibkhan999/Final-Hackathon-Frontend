import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { generateDeepSummary, getFile } from '../services/api';

const DeepSummary = () => {
  const { id } = useParams();
  const { t } = useLanguage();
  const navigate = useNavigate();
  
  const [file, setFile] = useState(null);
  const [deepSummary, setDeepSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [cached, setCached] = useState(false);

  useEffect(() => {
    fetchDataAndGenerate();
  }, [id]);

  const fetchDataAndGenerate = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Get file details
      const fileResponse = await getFile(id);
      setFile(fileResponse.file);
      
      // Check if deep summary already exists
      if (fileResponse.file.deepSummary && fileResponse.file.deepSummary.summary) {
        setDeepSummary(fileResponse.file.deepSummary);
        setCached(true);
        setLoading(false);
      } else {
        // Generate new deep summary
        await generateSummary();
      }
    } catch (err) {
      setError(t({ 
        english: 'Failed to load report', 
        urdu: 'Report load nahi ho saki' 
      }));
      setLoading(false);
    }
  };

  const generateSummary = async () => {
    try {
      setGenerating(true);
      const response = await generateDeepSummary(id);
      setDeepSummary(response.deepSummary);
      setCached(response.cached || false);
    } catch (err) {
      setError(t({ 
        english: 'Failed to generate summary', 
        urdu: 'Summary generate nahi ho saki' 
      }));
    } finally {
      setGenerating(false);
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    setDeepSummary(null);
    setCached(false);
    await generateSummary();
  };

  if (loading || generating) {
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
          {generating ? t({ 
            english: '🤖 Generating Deep AI Summary...', 
            urdu: '🤖 Deep AI Summary ban rahi hai...' 
          }) : t({ 
            english: 'Loading...', 
            urdu: 'Load ho raha hai...' 
          })}
          <div style={{ fontSize: '14px', marginTop: '8px', opacity: 0.9 }}>
            {t({
              english: 'This may take 10-15 seconds',
              urdu: 'Yeh 10-15 seconds le sakta hai'
            })}
          </div>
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
            onClick={() => navigate(-1)}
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
            {t({ english: '← Go Back', urdu: '← Wapas Jayen' })}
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
          <Link to={`/view-report/${id}`} style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>
            ← {t({ english: 'Back to Report', urdu: 'Report par wapas' })}
          </Link>
        </motion.div>

        {/* Header Card */}
        <motion.div
          style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '20px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px', color: '#1e293b' }}>
                🤖 {t({ english: 'Deep AI Summary', urdu: 'Deep AI Summary' })}
              </h1>
              {file && (
                <p style={{ color: '#64748b', marginBottom: '12px', fontSize: '15px' }}>
                  {file.fileName}
                </p>
              )}
              {cached && (
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  background: '#dcfce7',
                  color: '#166534',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: '600',
                }}>
                  ✓ {t({ english: 'Cached Result', urdu: 'Saved Result' })}
                </div>
              )}
            </div>
            <button
              onClick={handleRegenerate}
              style={{
                padding: '10px 16px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              🔄 {t({ english: 'Regenerate', urdu: 'Dobara Banayein' })}
            </button>
          </div>
        </motion.div>

        {deepSummary && (
          <AnimatePresence>
            {/* Comprehensive Summary */}
            <motion.div
              style={{
                background: 'white',
                borderRadius: '16px',
                padding: '28px',
                marginBottom: '20px',
                boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '24px' }}>📋</span>
                {t({ english: 'Comprehensive Analysis', urdu: 'Complete Tafseel' })}
              </h2>
              <p style={{ fontSize: '16px', lineHeight: '1.8', color: '#334155', marginBottom: '0' }}>
                {deepSummary.summary}
              </p>
            </motion.div>

            {/* Key Findings */}
            {deepSummary.keyFindings && deepSummary.keyFindings.length > 0 && (
              <motion.div
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '28px',
                  marginBottom: '20px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '24px' }}>🔍</span>
                  {t({ english: 'Key Findings', urdu: 'Ahmiyat Ki Batein' })}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {deepSummary.keyFindings.map((finding, index) => (
                    <motion.div
                      key={index}
                      style={{
                        padding: '16px',
                        background: 'linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%)',
                        borderLeft: '4px solid #3b82f6',
                        borderRadius: '8px',
                        fontSize: '15px',
                        color: '#1e293b',
                        lineHeight: '1.6',
                      }}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                    >
                      <span style={{ fontWeight: '600', marginRight: '8px', color: '#1e40af' }}>
                        {index + 1}.
                      </span>
                      {finding}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Recommendations */}
            {deepSummary.recommendations && deepSummary.recommendations.length > 0 && (
              <motion.div
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '28px',
                  marginBottom: '20px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '24px' }}>✅</span>
                  {t({ english: 'Recommendations', urdu: 'Tavsiya' })}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {deepSummary.recommendations.map((recommendation, index) => (
                    <motion.div
                      key={index}
                      style={{
                        padding: '16px',
                        background: 'linear-gradient(135deg, #dcfce7 0%, #d1fae5 100%)',
                        borderLeft: '4px solid #10b981',
                        borderRadius: '8px',
                        fontSize: '15px',
                        color: '#1e293b',
                        lineHeight: '1.6',
                      }}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.05 }}
                    >
                      <span style={{ fontWeight: '600', marginRight: '8px', color: '#065f46' }}>
                        {index + 1}.
                      </span>
                      {recommendation}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Risk Factors */}
            {deepSummary.riskFactors && deepSummary.riskFactors.length > 0 && (
              <motion.div
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '28px',
                  marginBottom: '20px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '24px' }}>⚠️</span>
                  {t({ english: 'Risk Factors to Monitor', urdu: 'Khatre Ki Batein' })}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {deepSummary.riskFactors.map((risk, index) => (
                    <motion.div
                      key={index}
                      style={{
                        padding: '16px',
                        background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                        borderLeft: '4px solid #f59e0b',
                        borderRadius: '8px',
                        fontSize: '15px',
                        color: '#1e293b',
                        lineHeight: '1.6',
                      }}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + index * 0.05 }}
                    >
                      <span style={{ fontWeight: '600', marginRight: '8px', color: '#92400e' }}>
                        {index + 1}.
                      </span>
                      {risk}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Follow-up Actions */}
            {deepSummary.followUpActions && deepSummary.followUpActions.length > 0 && (
              <motion.div
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '28px',
                  marginBottom: '20px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '24px' }}>📅</span>
                  {t({ english: 'Follow-up Actions', urdu: 'Agli Kaam' })}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {deepSummary.followUpActions.map((action, index) => (
                    <motion.div
                      key={index}
                      style={{
                        padding: '16px',
                        background: 'linear-gradient(135deg, #e0e7ff 0%, #ddd6fe 100%)',
                        borderLeft: '4px solid #8b5cf6',
                        borderRadius: '8px',
                        fontSize: '15px',
                        color: '#1e293b',
                        lineHeight: '1.6',
                      }}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.05 }}
                    >
                      <span style={{ fontWeight: '600', marginRight: '8px', color: '#6d28d9' }}>
                        {index + 1}.
                      </span>
                      {action}
                    </motion.div>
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
              {t({
                english: 'This AI analysis is for informational purposes only. It should NOT replace professional medical advice, diagnosis, or treatment. Always consult your healthcare provider for medical decisions.',
                urdu: 'Yeh AI analysis sirf samajhne ke liye hai. Yeh professional medical advice ki jagah NAHI le sakta. Medical decisions ke liye hamesha apne doctor se consult karein.'
              })}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default DeepSummary;
