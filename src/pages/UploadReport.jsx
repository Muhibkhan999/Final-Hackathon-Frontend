import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { uploadFile, analyzeFile } from '../services/api';

const UploadReport = () => {
  const { t, isUrdu } = useLanguage();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState('lab_report');
  const [reportDate, setReportDate] = useState('');
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [uploadedFileId, setUploadedFileId] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/heic', 'image/heif', 'application/pdf'];
      if (!validTypes.includes(selectedFile.type)) {
        setError(t({ english: 'Invalid file type. Only JPG, PNG, HEIC, and PDF allowed.', urdu: 'Invalid file type. Sirf JPG, PNG, HEIC, aur PDF allowed hain.' }));
        return;
      }
      // Validate file size (10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError(t({ english: 'File too large. Max size is 10MB.', urdu: 'File bohot bari hai. Maximum 10MB allowed hai.' }));
        return;
      }
      setFile(selectedFile);
      setError('');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      const fakeEvent = { target: { files: [droppedFile] } };
      handleFileChange(fakeEvent);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError(t({ english: 'Please select a file', urdu: 'Kripya file select karein' }));
      return;
    }

    try {
      setUploading(true);
      setError('');

      const formData = new FormData();
      formData.append('file', file);
      formData.append('fileType', fileType);
      formData.append('reportDate', reportDate || new Date().toISOString());
      formData.append('notes', notes);

      const response = await uploadFile(formData);
      
      if (response.success) {
        setUploadedFileId(response.file._id);
        
        // Auto-analyze
        setAnalyzing(true);
        await analyzeFile(response.file._id);
        setAnalyzing(false);
        
        // Redirect to view report
        navigate(`/view-report/${response.file._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || t({ english: 'Upload failed. Please try again.', urdu: 'Upload fail ho gaya. Phir se try karein.' }));
      setUploading(false);
      setAnalyzing(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px' }}>
      <motion.div
        style={{
          maxWidth: '800px',
          margin: '0 auto',
          background: 'white',
          borderRadius: '16px',
          padding: '32px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div style={{ marginBottom: '24px' }}>
          <Link to="/health-dashboard" style={{ color: '#667eea', textDecoration: 'none', fontSize: '14px' }}>
            ← {t({ english: 'Back to Dashboard', urdu: 'Dashboard par wapas' })}
          </Link>
        </div>

        <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px', color: '#1e293b' }}>
          📄 {t({ english: 'Upload Medical Report', urdu: 'Medical Report Upload Karein' })}
        </h1>
        <p style={{ color: '#64748b', marginBottom: '32px' }}>
          {t({ 
            english: 'Upload your lab reports, prescriptions, or medical images. Our AI will analyze them for you.',
            urdu: 'Apne lab reports, prescriptions, ya medical images upload karein. Hamara AI unko analyze karega.'
          })}
        </p>

        <form onSubmit={handleSubmit}>
          {/* Drag and Drop Area */}
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            style={{
              border: '2px dashed #cbd5e1',
              borderRadius: '12px',
              padding: '40px',
              textAlign: 'center',
              marginBottom: '24px',
              background: file ? '#f0fdf4' : '#f8fafc',
              cursor: 'pointer',
              transition: 'all 0.3s',
            }}
            onClick={() => document.getElementById('file-input').click()}
          >
            <input
              id="file-input"
              type="file"
              onChange={handleFileChange}
              accept=".jpg,.jpeg,.png,.heic,.heif,.pdf"
              style={{ display: 'none' }}
            />
            
            {file ? (
              <div>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
                <div style={{ fontSize: '18px', fontWeight: '600', color: '#166534', marginBottom: '8px' }}>
                  {file.name}
                </div>
                <div style={{ fontSize: '14px', color: '#64748b' }}>
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                  }}
                  style={{
                    marginTop: '12px',
                    padding: '6px 12px',
                    background: '#fee2e2',
                    color: '#991b1b',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                  }}
                >
                  {t({ english: 'Remove', urdu: 'Hatayein' })}
                </button>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📁</div>
                <div style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '8px' }}>
                  {t({ english: 'Click to browse or drag and drop', urdu: 'Click karein ya drag and drop karein' })}
                </div>
                <div style={{ fontSize: '14px', color: '#64748b' }}>
                  {t({ english: 'JPG, PNG, HEIC, PDF (max 10MB)', urdu: 'JPG, PNG, HEIC, PDF (max 10MB)' })}
                </div>
              </div>
            )}
          </div>

          {error && (
            <div style={{ padding: '12px', background: '#fee2e2', color: '#991b1b', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>
              {error}
            </div>
          )}

          {/* Report Type */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              {t({ english: 'Report Type', urdu: 'Report ki Qism' })}
            </label>
            <select
              value={fileType}
              onChange={(e) => setFileType(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '14px',
              }}
            >
              <option value="lab_report">{t({ english: 'Lab Report', urdu: 'Lab Report' })}</option>
              <option value="prescription">{t({ english: 'Prescription', urdu: 'Prescription' })}</option>
              <option value="xray">{t({ english: 'X-Ray', urdu: 'X-Ray' })}</option>
              <option value="ultrasound">{t({ english: 'Ultrasound', urdu: 'Ultrasound' })}</option>
              <option value="mri">{t({ english: 'MRI', urdu: 'MRI' })}</option>
              <option value="ct_scan">{t({ english: 'CT Scan', urdu: 'CT Scan' })}</option>
              <option value="other">{t({ english: 'Other', urdu: 'Other' })}</option>
            </select>
          </div>

          {/* Report Date */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              {t({ english: 'Report Date', urdu: 'Report ki Tarikh' })}
            </label>
            <input
              type="date"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '14px',
              }}
            />
          </div>

          {/* Notes */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              {t({ english: 'Notes (Optional)', urdu: 'Notes (Optional)' })}
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t({ english: 'Add any additional information...', urdu: 'Koi additional information add karein...' })}
              rows={3}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '14px',
                fontFamily: 'inherit',
                resize: 'vertical',
              }}
            />
          </div>

          {/* Submit Button */}
          <motion.button
            type="submit"
            disabled={uploading || analyzing || !file}
            style={{
              width: '100%',
              padding: '16px',
              background: uploading || analyzing ? '#94a3b8' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: uploading || analyzing || !file ? 'not-allowed' : 'pointer',
            }}
            whileHover={!uploading && !analyzing && file ? { scale: 1.02 } : {}}
            whileTap={!uploading && !analyzing && file ? { scale: 0.98 } : {}}
          >
            {uploading
              ? t({ english: '📤 Uploading...', urdu: '📤 Upload ho raha hai...' })
              : analyzing
              ? t({ english: '🤖 AI Analyzing...', urdu: '🤖 AI Analyze kar raha hai...' })
              : t({ english: '🚀 Upload & Analyze', urdu: '🚀 Upload aur Analyze Karein' })}
          </motion.button>
        </form>

        {/* Info Box */}
        <div style={{ marginTop: '24px', padding: '16px', background: '#eff6ff', borderRadius: '8px', fontSize: '13px', color: '#1e40af' }}>
          💡 {t({
            english: 'Your reports are securely stored and analyzed using AI. The analysis will be ready in a few seconds.',
            urdu: 'Aapke reports securely store aur AI se analyze kiye jayenge. Analysis kuch seconds mein ready ho jayega.'
          })}
        </div>
      </motion.div>
    </div>
  );
};

export default UploadReport;
