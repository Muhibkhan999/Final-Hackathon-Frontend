import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { getFiles, getVitals } from '../services/api';

const Timeline = () => {
  const { t, isUrdu } = useLanguage();
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'reports', 'vitals'

  useEffect(() => {
    fetchTimeline();
  }, []);

  const fetchTimeline = async () => {
    try {
      setLoading(true);
      const [filesData, vitalsData] = await Promise.all([
        getFiles(),
        getVitals({ limit: 100 }),
      ]);

      // Combine and sort by date
      const combined = [
        ...(filesData.files || []).map(f => ({
          type: 'report',
          date: f.reportDate || f.uploadDate,
          data: f,
        })),
        ...(vitalsData.vitals || []).map(v => ({
          type: 'vital',
          date: v.date,
          data: v,
        })),
      ];

      combined.sort((a, b) => new Date(b.date) - new Date(a.date));
      setTimeline(combined);
    } catch (error) {
      console.error('Timeline fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredTimeline = timeline.filter(item => {
    if (filter === 'all') return true;
    if (filter === 'reports') return item.type === 'report';
    if (filter === 'vitals') return item.type === 'vital';
    return true;
  });

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', padding: '20px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <motion.div
          style={{ marginBottom: '20px' }}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Link to="/health-dashboard" style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>
            ← {t({ english: 'Back to Dashboard', urdu: 'Dashboard par wapas' })}
          </Link>
        </motion.div>

        <motion.div
          style={{
            background: 'white',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '20px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px', color: '#1e293b' }}>
            📊 {t({ english: 'Health Timeline', urdu: 'Health Timeline' })}
          </h1>
          <p style={{ color: '#64748b', marginBottom: '20px' }}>
            {t({ 
              english: 'Your complete medical history - reports and vitals in one place',
              urdu: 'Aapki complete medical history - reports aur vitals ek jagah'
            })}
          </p>

          {/* Filter Buttons */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setFilter('all')}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: filter === 'all' ? '2px solid #f59e0b' : '1px solid #cbd5e1',
                background: filter === 'all' ? '#fef3c7' : 'white',
                color: filter === 'all' ? '#92400e' : '#64748b',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              {t({ english: 'All', urdu: 'Sab' })} ({timeline.length})
            </button>
            <button
              onClick={() => setFilter('reports')}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: filter === 'reports' ? '2px solid #667eea' : '1px solid #cbd5e1',
                background: filter === 'reports' ? '#dbeafe' : 'white',
                color: filter === 'reports' ? '#1e3a8a' : '#64748b',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              📄 {t({ english: 'Reports', urdu: 'Reports' })} ({timeline.filter(i => i.type === 'report').length})
            </button>
            <button
              onClick={() => setFilter('vitals')}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: filter === 'vitals' ? '2px solid #10b981' : '1px solid #cbd5e1',
                background: filter === 'vitals' ? '#dcfce7' : 'white',
                color: filter === 'vitals' ? '#065f46' : '#64748b',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              ❤️ {t({ english: 'Vitals', urdu: 'Vitals' })} ({timeline.filter(i => i.type === 'vital').length})
            </button>
          </div>
        </motion.div>

        {/* Timeline */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'white', fontSize: '18px' }}>
            {t({ english: 'Loading timeline...', urdu: 'Timeline load ho raha hai...' })}
          </div>
        ) : filteredTimeline.length === 0 ? (
          <motion.div
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '40px',
              textAlign: 'center',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
            <div style={{ fontSize: '18px', color: '#64748b', marginBottom: '8px' }}>
              {t({ english: 'No records found', urdu: 'Koi record nahi mila' })}
            </div>
            <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '20px' }}>
              {t({ 
                english: 'Start by uploading a report or adding vitals',
                urdu: 'Report upload ya vitals add karke shuru karein'
              })}
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <Link to="/upload-report">
                <button style={{
                  padding: '10px 20px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}>
                  📄 {t({ english: 'Upload Report', urdu: 'Report Upload' })}
                </button>
              </Link>
              <Link to="/add-vitals">
                <button style={{
                  padding: '10px 20px',
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}>
                  ❤️ {t({ english: 'Add Vitals', urdu: 'Vitals Add' })}
                </button>
              </Link>
            </div>
          </motion.div>
        ) : (
          <div style={{ position: 'relative' }}>
            {/* Timeline Line */}
            <div style={{
              position: 'absolute',
              left: '20px',
              top: '0',
              bottom: '0',
              width: '3px',
              background: 'rgba(255, 255, 255, 0.3)',
            }} />

            {filteredTimeline.map((item, index) => (
              <motion.div
                key={index}
                style={{ position: 'relative', marginBottom: '20px', paddingLeft: '50px' }}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                {/* Timeline Dot */}
                <div style={{
                  position: 'absolute',
                  left: '11px',
                  top: '20px',
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  background: item.type === 'report' ? '#667eea' : '#10b981',
                  border: '3px solid white',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                }} />

                {item.type === 'report' ? (
                  <motion.div
                    style={{
                      background: 'white',
                      borderRadius: '12px',
                      padding: '20px',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    }}
                    whileHover={{ scale: 1.02, boxShadow: '0 8px 30px rgba(0,0,0,0.15)' }}
                  >
                    <Link to={`/view-report/${item.data._id}`} style={{ textDecoration: 'none' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <div>
                          <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
                            {formatDate(item.date)} • {formatTime(item.date)}
                          </div>
                          <div style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '4px' }}>
                            📄 {item.data.fileName}
                          </div>
                          <div style={{ fontSize: '13px', color: '#64748b' }}>
                            {item.data.fileType.replace('_', ' ').toUpperCase()}
                          </div>
                        </div>
                        {item.data.analyzed && (
                          <span style={{
                            padding: '4px 10px',
                            background: '#dcfce7',
                            color: '#166534',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: '600',
                          }}>
                            ✓ {t({ english: 'Analyzed', urdu: 'Analyzed' })}
                          </span>
                        )}
                      </div>
                      {item.data.notes && (
                        <div style={{ fontSize: '13px', color: '#64748b', fontStyle: 'italic', marginBottom: '12px' }}>
                          "{item.data.notes}"
                        </div>
                      )}
                    </Link>
                    <Link to={`/reports/${item.data._id}/ai-summary`} style={{ textDecoration: 'none' }}>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        style={{
                          width: '100%',
                          padding: '10px',
                          background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          fontSize: '13px',
                          boxShadow: '0 2px 8px rgba(236, 72, 153, 0.3)',
                        }}
                      >
                        🧠 {t({ english: 'Deep AI Summary', urdu: 'Deep AI Summary' })}
                      </motion.button>
                    </Link>
                  </motion.div>
                ) : (
                  <div style={{
                    background: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                  }}>
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
                        {formatDate(item.date)} • {formatTime(item.date)}
                      </div>
                      <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '8px' }}>
                        ❤️ {t({ english: 'Vitals Entry', urdu: 'Vitals Entry' })}
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
                      {item.data.systolic && item.data.diastolic && (
                        <div style={{ padding: '8px', background: '#fef3c7', borderRadius: '6px' }}>
                          <div style={{ fontSize: '11px', color: '#78350f', marginBottom: '2px' }}>
                            {t({ english: 'Blood Pressure', urdu: 'BP' })}
                          </div>
                          <div style={{ fontSize: '16px', fontWeight: '600', color: '#92400e' }}>
                            {item.data.systolic}/{item.data.diastolic}
                          </div>
                        </div>
                      )}
                      {item.data.bloodSugar && (
                        <div style={{ padding: '8px', background: '#fef3c7', borderRadius: '6px' }}>
                          <div style={{ fontSize: '11px', color: '#78350f', marginBottom: '2px' }}>
                            {t({ english: 'Blood Sugar', urdu: 'Sugar' })}
                          </div>
                          <div style={{ fontSize: '16px', fontWeight: '600', color: '#92400e' }}>
                            {item.data.bloodSugar} mg/dL
                          </div>
                        </div>
                      )}
                      {item.data.weight && (
                        <div style={{ padding: '8px', background: '#dbeafe', borderRadius: '6px' }}>
                          <div style={{ fontSize: '11px', color: '#1e3a8a', marginBottom: '2px' }}>
                            {t({ english: 'Weight', urdu: 'Weight' })}
                          </div>
                          <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e40af' }}>
                            {item.data.weight} kg
                          </div>
                        </div>
                      )}
                      {item.data.heartRate && (
                        <div style={{ padding: '8px', background: '#fee2e2', borderRadius: '6px' }}>
                          <div style={{ fontSize: '11px', color: '#991b1b', marginBottom: '2px' }}>
                            {t({ english: 'Heart Rate', urdu: 'HR' })}
                          </div>
                          <div style={{ fontSize: '16px', fontWeight: '600', color: '#dc2626' }}>
                            {item.data.heartRate} bpm
                          </div>
                        </div>
                      )}
                      {item.data.oxygenLevel && (
                        <div style={{ padding: '8px', background: '#dcfce7', borderRadius: '6px' }}>
                          <div style={{ fontSize: '11px', color: '#065f46', marginBottom: '2px' }}>
                            {t({ english: 'Oxygen', urdu: 'O₂' })}
                          </div>
                          <div style={{ fontSize: '16px', fontWeight: '600', color: '#059669' }}>
                            {item.data.oxygenLevel}%
                          </div>
                        </div>
                      )}
                    </div>
                    {item.data.notes && (
                      <div style={{ marginTop: '12px', fontSize: '13px', color: '#64748b', fontStyle: 'italic' }}>
                        📝 {item.data.notes}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Timeline;
