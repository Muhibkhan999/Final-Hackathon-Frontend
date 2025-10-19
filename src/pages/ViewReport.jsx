import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { getFile, deleteFile, analyzeFile } from '../services/api';

const ViewReport = () => {
  const { id } = useParams();
  const { t, isUrdu } = useLanguage();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReport();
  }, [id]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const response = await getFile(id);
      setFile(response.file);
      setInsight(response.insight);
    } catch (err) {
      setError(t({ english: 'Failed to load report', urdu: 'Report load nahi ho saki' }));
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    try {
      setAnalyzing(true);
      const response = await analyzeFile(id);
      setInsight(response.insight);
    } catch (err) {
      setError(t({ english: 'Analysis failed', urdu: 'Analysis fail ho gayi' }));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(t({ english: 'Delete this report?', urdu: 'Yeh report delete karein?' }))) {
      try {
        await deleteFile(id);
        navigate('/health-dashboard');
      } catch (err) {
        setError(t({ english: 'Delete failed', urdu: 'Delete fail ho gaya' }));
      }
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'white', fontSize: '20px' }}>
          {t({ english: 'Loading...', urdu: 'Load ho raha hai...' })}
        </div>
      </div>
    );
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <motion.div
          style={{ marginBottom: '20px' }}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Link to="/health-dashboard" style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>
            ← {t({ english: 'Back to Dashboard', urdu: 'Dashboard par wapas' })}
          </Link>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: insight ? '1fr 1fr' : '1fr', gap: '20px' }}>
          {/* File Preview */}
          <motion.div
            style={{
              background: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(10px)',
              borderRadius: '20px',
              padding: '28px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                borderRadius: '12px', 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
              }}>
                📄
              </div>
              <h2 style={{ fontSize: '26px', fontWeight: '800', color: '#1e293b', margin: 0 }}>
                {t({ english: 'Report Details', urdu: 'Report ki Tafseel' })}
              </h2>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
                {file.fileName}
              </div>
              <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
                {t({ english: 'Type:', urdu: 'Qism:' })} {file.fileType.replace('_', ' ').toUpperCase()}
              </div>
              <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
                {t({ english: 'Date:', urdu: 'Tarikh:' })} {formatDate(file.reportDate || file.uploadDate)}
              </div>
              <div style={{ fontSize: '14px', color: '#64748b' }}>
                {t({ english: 'Size:', urdu: 'Size:' })} {(file.fileSize / 1024).toFixed(2)} KB
              </div>
            </div>

            {file.notes && (
              <div style={{ marginBottom: '20px', padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '4px' }}>
                  {t({ english: 'NOTES', urdu: 'NOTES' })}
                </div>
                <div style={{ fontSize: '14px', color: '#1e293b' }}>{file.notes}</div>
              </div>
            )}

            {/* File Preview */}
            <div style={{ marginBottom: '20px', border: '2px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', background: '#f8fafc' }}>
              {file.mimeType?.startsWith('image/') ? (
                <img src={file.fileUrl} alt={file.fileName} style={{ width: '100%', height: 'auto', display: 'block' }} />
              ) : file.mimeType === 'application/pdf' ? (
                <iframe src={file.fileUrl} style={{ width: '100%', height: '600px', border: 'none' }} title={file.fileName} />
              ) : (
                <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                  {t({ english: 'Preview not available', urdu: 'Preview available nahi hai' })}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '12px' }}>
              {!file.analyzed && (
                <motion.button
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    padding: '14px',
                    background: analyzing ? '#94a3b8' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '10px',
                    fontWeight: '600',
                    cursor: analyzing ? 'not-allowed' : 'pointer',
                    fontSize: '15px',
                    boxShadow: analyzing ? 'none' : '0 4px 12px rgba(102, 126, 234, 0.4)',
                  }}
                >
                  {analyzing ? '🤖 Analyzing...' : '🤖 ' + t({ english: 'Quick Analysis', urdu: 'Quick Analysis' })}
                </motion.button>
              )}
              <motion.button
                onClick={() => navigate(`/reports/${id}/ai-summary`)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  padding: '14px',
                  background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '15px',
                  boxShadow: '0 4px 12px rgba(236, 72, 153, 0.4)',
                  gridColumn: !file.analyzed ? 'auto' : 'span 2',
                }}
              >
                🧠 {t({ english: 'Deep AI Summary', urdu: 'Deep AI Summary' })}
              </motion.button>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <motion.a
                href={file.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '600',
                  textAlign: 'center',
                  textDecoration: 'none',
                  fontSize: '15px',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)',
                }}
              >
                📥 {t({ english: 'Download', urdu: 'Download' })}
              </motion.a>
              <motion.button
                onClick={handleDelete}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  padding: '12px 20px',
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '15px',
                  boxShadow: '0 4px 12px rgba(239, 68, 68, 0.4)',
                }}
              >
                🗑️
              </motion.button>
            </div>
          </motion.div>

          {/* AI Analysis */}
          {insight && (
            <motion.div
              style={{
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(10px)',
                borderRadius: '20px',
                padding: '28px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                maxHeight: '800px',
                overflowY: 'auto',
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <div style={{ 
                  width: '48px', 
                  height: '48px', 
                  borderRadius: '12px', 
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                }}>
                  🤖
                </div>
                <h2 style={{ fontSize: '26px', fontWeight: '800', color: '#1e293b', margin: 0 }}>
                  {t({ english: 'AI Analysis', urdu: 'AI Analysis' })}
                </h2>
              </div>

              {/* Summary */}
              <div style={{ marginBottom: '24px', padding: '16px', background: isUrdu ? '#fef3c7' : '#dbeafe', borderRadius: '12px' }}>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '8px' }}>
                  {isUrdu ? '📝 SUMMARY (URDU)' : '📝 SUMMARY'}
                </div>
                <div style={{ fontSize: '15px', lineHeight: '1.6', color: '#1e293b' }}>
                  {isUrdu ? insight.summaryUrdu : insight.summaryEnglish}
                </div>
              </div>

              {/* Actionable Suggestions */}
              {insight.suggestions && insight.suggestions.length > 0 && (
                <div style={{ marginBottom: '24px', padding: '18px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', borderRadius: '12px', border: '2px solid #10b981' }}>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: 'white', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>💡</span>
                    {t({ english: 'What You Should Do', urdu: 'Aapko Kya Karna Chahiye' })}
                  </div>
                  {insight.suggestions.map((suggestion, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '12px',
                        background: 'white',
                        borderRadius: '8px',
                        marginBottom: idx < insight.suggestions.length - 1 ? '10px' : '0',
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'flex-start',
                      }}
                    >
                      <div style={{ 
                        minWidth: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: '#10b981',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '12px',
                        flexShrink: 0,
                      }}>
                        {idx + 1}
                      </div>
                      <div style={{ fontSize: '14px', color: '#1e293b', lineHeight: '1.5', fontWeight: '500' }}>
                        {isUrdu ? suggestion.urdu : suggestion.english}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Abnormal Values */}
              {insight.abnormalValues && insight.abnormalValues.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#1e293b' }}>
                    ⚠️ {t({ english: 'Abnormal Values', urdu: 'Abnormal Values' })}
                  </div>
                  {insight.abnormalValues.map((val, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '12px',
                        background: val.severity === 'critical' ? '#fee2e2' : val.severity === 'high' ? '#fed7aa' : '#fef3c7',
                        borderRadius: '8px',
                        marginBottom: '8px',
                      }}
                    >
                      <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '4px' }}>
                        {val.parameter}
                      </div>
                      <div style={{ fontSize: '14px', color: '#64748b' }}>
                        {t({ english: 'Value:', urdu: 'Value:' })} {val.value} | {t({ english: 'Normal:', urdu: 'Normal:' })} {val.normalRange}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Doctor Questions */}
              {insight.doctorQuestions && insight.doctorQuestions.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#1e293b' }}>
                    ❓ {t({ english: 'Questions for Doctor', urdu: 'Doctor se Puchne ke Sawal' })}
                  </div>
                  {insight.doctorQuestions.map((q, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '12px',
                        background: '#f8fafc',
                        borderLeft: '4px solid #667eea',
                        marginBottom: '8px',
                        fontSize: '14px',
                        color: '#1e293b',
                      }}
                    >
                      {isUrdu ? q.urdu : q.english}
                    </div>
                  ))}
                </div>
              )}

              {/* Foods to Avoid */}
              {insight.foodsToAvoid && insight.foodsToAvoid.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#1e293b' }}>
                    🚫 {t({ english: 'Foods to Avoid', urdu: 'Avoid Karne Wali Cheezein' })}
                  </div>
                  <ul style={{ paddingLeft: '20px', margin: 0 }}>
                    {insight.foodsToAvoid.map((food, idx) => (
                      <li key={idx} style={{ marginBottom: '6px', fontSize: '14px', color: '#64748b' }}>
                        {isUrdu ? food.urdu : food.english}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommended Foods */}
              {insight.recommendedFoods && insight.recommendedFoods.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#1e293b' }}>
                    ✅ {t({ english: 'Recommended Foods', urdu: 'Tavsiya Ki Gayi Cheezein' })}
                  </div>
                  <ul style={{ paddingLeft: '20px', margin: 0 }}>
                    {insight.recommendedFoods.map((food, idx) => (
                      <li key={idx} style={{ marginBottom: '6px', fontSize: '14px', color: '#16a34a' }}>
                        {isUrdu ? food.urdu : food.english}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Home Remedies */}
              {insight.homeRemedies && insight.homeRemedies.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#1e293b' }}>
                    🏠 {t({ english: 'Home Remedies', urdu: 'Gharelu Nuskhe' })}
                  </div>
                  {insight.homeRemedies.map((remedy, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '12px',
                        background: '#f0fdf4',
                        borderRadius: '8px',
                        marginBottom: '8px',
                        fontSize: '14px',
                        color: '#1e293b',
                      }}
                    >
                      {isUrdu ? remedy.urdu : remedy.english}
                    </div>
                  ))}
                </div>
              )}

              {/* Disclaimer */}
              <div style={{ padding: '12px', background: '#fef3c7', borderRadius: '8px', fontSize: '12px', color: '#78350f' }}>
                ⚠️ {isUrdu ? insight.disclaimer.urdu : insight.disclaimer.english}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewReport;
