import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { addVital, chatWithAssistant } from '../services/api';

const AddVitals = () => {
  const { t, isUrdu } = useLanguage();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    systolic: '',
    diastolic: '',
    bloodSugar: '',
    sugarType: 'fasting',
    weight: '',
    height: '',
    temperature: '',
    temperatureUnit: 'fahrenheit',
    heartRate: '',
    oxygenLevel: '',
    mood: 'good',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aiInsight, setAiInsight] = useState(null);

  // Chat assistant state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const MAX_PROMPTS = 5;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate at least one vital is provided
    if (!formData.systolic && !formData.bloodSugar && !formData.weight && 
        !formData.temperature && !formData.heartRate && !formData.oxygenLevel) {
      setError(t({ 
        english: 'Please provide at least one vital measurement',
        urdu: 'Kam se kam ek vital measurement provide karein'
      }));
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      // Prepare data (convert to numbers)
      const vitalData = {
        ...formData,
        systolic: formData.systolic ? parseFloat(formData.systolic) : undefined,
        diastolic: formData.diastolic ? parseFloat(formData.diastolic) : undefined,
        bloodSugar: formData.bloodSugar ? parseFloat(formData.bloodSugar) : undefined,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        height: formData.height ? parseFloat(formData.height) : undefined,
        temperature: formData.temperature ? parseFloat(formData.temperature) : undefined,
        heartRate: formData.heartRate ? parseFloat(formData.heartRate) : undefined,
        oxygenLevel: formData.oxygenLevel ? parseFloat(formData.oxygenLevel) : undefined,
      };

      const response = await addVital(vitalData);
      
      if (response.success) {
        if (response.aiInsights) {
          setAiInsight(response.aiInsights);
        }
        
        setTimeout(() => {
          navigate('/health-dashboard');
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || t({ 
        english: 'Failed to save vitals. Please try again.',
        urdu: 'Vitals save nahi ho sake. Phir se try karein.'
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleChatSend = async () => {
    if (!chatInput.trim() || chatLoading) return;
    
    // Check prompt limit
    const userMessages = chatHistory.filter(msg => msg.role === 'user').length;
    if (userMessages >= MAX_PROMPTS) {
      alert(t({
        english: `You've reached the maximum of ${MAX_PROMPTS} questions. Please save your vitals and continue.`,
        urdu: `Aapne ${MAX_PROMPTS} sawalon ki had paar kar li hai. Apne vitals save karein aur continue karein.`
      }));
      return;
    }

    const userMessage = chatInput;
    setChatInput('');
    
    // Add user message to history
    const newHistory = [
      ...chatHistory,
      { role: 'user', content: userMessage }
    ];
    setChatHistory(newHistory);

    try {
      setChatLoading(true);
      
      // Send to API with current vitals context
      const response = await chatWithAssistant(userMessage, chatHistory, formData);
      
      // Add AI response to history
      setChatHistory([
        ...newHistory,
        { role: 'assistant', content: response.message }
      ]);
    } catch (err) {
      console.error('Chat error:', err);
      setChatHistory([
        ...newHistory,
        { 
          role: 'assistant', 
          content: t({
            english: 'Sorry, I had trouble responding. Please try again.',
            urdu: 'Maaf karein, mujhe respond karne mein takleef hui. Phir se try karein.'
          })
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleChatKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleChatSend();
    }
  };

  const remainingPrompts = MAX_PROMPTS - chatHistory.filter(msg => msg.role === 'user').length;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', padding: '20px' }}>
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
          <Link to="/health-dashboard" style={{ color: '#10b981', textDecoration: 'none', fontSize: '14px' }}>
            ← {t({ english: 'Back to Dashboard', urdu: 'Dashboard par wapas' })}
          </Link>
        </div>

        <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px', color: '#1e293b' }}>
          ❤️ {t({ english: 'Add Vitals', urdu: 'Vitals Add Karein' })}
        </h1>
        <p style={{ color: '#64748b', marginBottom: '32px' }}>
          {t({ 
            english: 'Manually track your blood pressure, sugar, weight, and other health metrics.',
            urdu: 'Apne BP, sugar, weight aur doosre health metrics manually track karein.'
          })}
        </p>

        {aiInsight && (
          <motion.div
            style={{
              padding: '20px',
              background: aiInsight.status === 'critical' ? 
                'linear-gradient(135deg, #ff6b6b 0%, #ff3333 100%)' : 
                aiInsight.status === 'warning' ? 
                'linear-gradient(135deg, #ffd93d 0%, #ffb800 100%)' : 
                'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)',
              borderRadius: '16px',
              marginBottom: '24px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div style={{ 
              fontSize: '20px', 
              fontWeight: 'bold', 
              marginBottom: '12px', 
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              🤖 AI Health Analysis by DeepSeek
            </div>
            
            {/* Main message */}
            <div style={{ 
              fontSize: '15px', 
              color: 'white', 
              marginBottom: '16px',
              lineHeight: '1.5',
              fontWeight: '500'
            }}>
              {isUrdu ? aiInsight.messageUrdu : aiInsight.messageEnglish}
            </div>
            
            {/* Suggestions */}
            {aiInsight.suggestions && aiInsight.suggestions.length > 0 && (
              <div style={{ 
                marginTop: '16px',
                padding: '12px',
                background: 'rgba(255,255,255,0.2)',
                borderRadius: '8px'
              }}>
                <div style={{ 
                  fontSize: '14px', 
                  fontWeight: '600', 
                  marginBottom: '8px',
                  color: 'white'
                }}>
                  💡 {t({ english: 'What You Should Do:', urdu: 'Aap kya karein:' })}
                </div>
                {aiInsight.suggestions.map((suggestion, idx) => (
                  <div key={idx} style={{ 
                    fontSize: '13px', 
                    color: 'white',
                    marginBottom: '4px',
                    paddingLeft: '16px'
                  }}>
                    • {isUrdu ? suggestion.urdu : suggestion.english}
                  </div>
                ))}
              </div>
            )}
            
            {/* Doctor Questions */}
            {aiInsight.doctorQuestions && aiInsight.doctorQuestions.length > 0 && (
              <div style={{ 
                marginTop: '12px',
                fontSize: '13px',
                color: 'rgba(255,255,255,0.9)'
              }}>
                <strong>❓ Ask your doctor:</strong> {isUrdu ? aiInsight.doctorQuestions[0].urdu : aiInsight.doctorQuestions[0].english}
              </div>
            )}
            
            {/* Food recommendations */}
            {aiInsight.recommendedFoods && aiInsight.recommendedFoods.length > 0 && (
              <div style={{ 
                marginTop: '12px',
                fontSize: '13px',
                color: 'rgba(255,255,255,0.9)'
              }}>
                <strong>✅ Eat:</strong> {aiInsight.recommendedFoods.map(f => isUrdu ? f.urdu : f.english).join(', ')}
              </div>
            )}
            
            {/* Foods to avoid */}
            {aiInsight.foodsToAvoid && aiInsight.foodsToAvoid.length > 0 && (
              <div style={{ 
                marginTop: '8px',
                fontSize: '13px',
                color: 'rgba(255,255,255,0.9)'
              }}>
                <strong>❌ Avoid:</strong> {aiInsight.foodsToAvoid.map(f => isUrdu ? f.urdu : f.english).join(', ')}
              </div>
            )}
          </motion.div>
        )}

        {error && (
          <div style={{ padding: '12px', background: '#fee2e2', color: '#991b1b', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Date */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              {t({ english: 'Date', urdu: 'Tarikh' })}
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '14px',
              }}
            />
          </div>

          {/* Blood Pressure */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              🩸 {t({ english: 'Blood Pressure (mmHg)', urdu: 'Blood Pressure (mmHg)' })}
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <input
                type="number"
                name="systolic"
                value={formData.systolic}
                onChange={handleChange}
                placeholder={t({ english: 'Systolic (120)', urdu: 'Systolic (120)' })}
                min="50"
                max="250"
                style={{
                  padding: '12px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '14px',
                }}
              />
              <input
                type="number"
                name="diastolic"
                value={formData.diastolic}
                onChange={handleChange}
                placeholder={t({ english: 'Diastolic (80)', urdu: 'Diastolic (80)' })}
                min="30"
                max="150"
                style={{
                  padding: '12px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '14px',
                }}
              />
            </div>
          </div>

          {/* Blood Sugar */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              🍬 {t({ english: 'Blood Sugar (mg/dL)', urdu: 'Blood Sugar (mg/dL)' })}
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
              <input
                type="number"
                name="bloodSugar"
                value={formData.bloodSugar}
                onChange={handleChange}
                placeholder={t({ english: 'e.g., 95', urdu: 'Misal: 95' })}
                min="30"
                max="600"
                style={{
                  padding: '12px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '14px',
                }}
              />
              <select
                name="sugarType"
                value={formData.sugarType}
                onChange={handleChange}
                style={{
                  padding: '12px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '14px',
                }}
              >
                <option value="fasting">{t({ english: 'Fasting', urdu: 'Fasting' })}</option>
                <option value="random">{t({ english: 'Random', urdu: 'Random' })}</option>
                <option value="post_meal">{t({ english: 'Post Meal', urdu: 'Post Meal' })}</option>
                <option value="hba1c">HbA1c</option>
              </select>
            </div>
          </div>

          {/* Weight & Height */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              ⚖️ {t({ english: 'Weight & Height', urdu: 'Weight aur Height' })}
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                placeholder={t({ english: 'Weight (kg)', urdu: 'Weight (kg)' })}
                min="20"
                max="300"
                step="0.1"
                style={{
                  padding: '12px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '14px',
                }}
              />
              <input
                type="number"
                name="height"
                value={formData.height}
                onChange={handleChange}
                placeholder={t({ english: 'Height (cm)', urdu: 'Height (cm)' })}
                min="50"
                max="250"
                style={{
                  padding: '12px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '14px',
                }}
              />
            </div>
          </div>

          {/* Heart Rate & Oxygen */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              💓 {t({ english: 'Heart Rate & Oxygen', urdu: 'Heart Rate aur Oxygen' })}
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <input
                type="number"
                name="heartRate"
                value={formData.heartRate}
                onChange={handleChange}
                placeholder={t({ english: 'Heart Rate (bpm)', urdu: 'Heart Rate (bpm)' })}
                min="30"
                max="250"
                style={{
                  padding: '12px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '14px',
                }}
              />
              <input
                type="number"
                name="oxygenLevel"
                value={formData.oxygenLevel}
                onChange={handleChange}
                placeholder={t({ english: 'Oxygen (%)', urdu: 'Oxygen (%)' })}
                min="50"
                max="100"
                style={{
                  padding: '12px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '14px',
                }}
              />
            </div>
          </div>

          {/* Temperature */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              🌡️ {t({ english: 'Temperature', urdu: 'Temperature' })}
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
              <input
                type="number"
                name="temperature"
                value={formData.temperature}
                onChange={handleChange}
                placeholder={t({ english: 'e.g., 98.6', urdu: 'Misal: 98.6' })}
                min="90"
                max="110"
                step="0.1"
                style={{
                  padding: '12px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '14px',
                }}
              />
              <select
                name="temperatureUnit"
                value={formData.temperatureUnit}
                onChange={handleChange}
                style={{
                  padding: '12px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '14px',
                }}
              >
                <option value="fahrenheit">°F</option>
                <option value="celsius">°C</option>
              </select>
            </div>
          </div>

          {/* Mood */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              😊 {t({ english: 'How do you feel?', urdu: 'Aap kaisa mehsoos kar rahe hain?' })}
            </label>
            <select
              name="mood"
              value={formData.mood}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '14px',
              }}
            >
              <option value="excellent">😄 {t({ english: 'Excellent', urdu: 'Bahut Acha' })}</option>
              <option value="good">😊 {t({ english: 'Good', urdu: 'Acha' })}</option>
              <option value="okay">😐 {t({ english: 'Okay', urdu: 'Theek' })}</option>
              <option value="tired">😴 {t({ english: 'Tired', urdu: 'Thaka Hua' })}</option>
              <option value="sick">🤒 {t({ english: 'Sick', urdu: 'Bimar' })}</option>
            </select>
          </div>

          {/* Notes */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              📝 {t({ english: 'Notes (Optional)', urdu: 'Notes (Optional)' })}
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder={t({ 
                english: 'Any symptoms, activities, or additional information...',
                urdu: 'Koi bhi symptoms, activities ya additional information...'
              })}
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
            disabled={loading}
            style={{
              width: '100%',
              padding: '16px',
              background: loading ? '#94a3b8' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
            whileHover={!loading ? { scale: 1.02 } : {}}
            whileTap={!loading ? { scale: 0.98 } : {}}
          >
            {loading
              ? t({ english: '💾 Saving...', urdu: '💾 Save ho raha hai...' })
              : t({ english: '✅ Save Vitals', urdu: '✅ Vitals Save Karein' })}
          </motion.button>
        </form>

        {/* Info Box */}
        <div style={{ marginTop: '24px', padding: '16px', background: '#dcfce7', borderRadius: '8px', fontSize: '13px', color: '#166534' }}>
          💡 {t({
            english: 'Your vitals will be analyzed by AI to provide health insights and tips.',
            urdu: 'Aapke vitals AI se analyze honge aur aapko health insights aur tips milenge.'
          })}
        </div>
      </motion.div>

      {/* Floating Chat Assistant Button */}
      {!chatOpen && (
        <motion.button
          onClick={() => setChatOpen(true)}
          style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            fontSize: '28px',
            cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
        >
          🤖
        </motion.button>
      )}

      {/* Chat Window */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            style={{
              position: 'fixed',
              bottom: '30px',
              right: '30px',
              width: '380px',
              height: '500px',
              background: 'white',
              borderRadius: '16px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
              display: 'flex',
              flexDirection: 'column',
              zIndex: 1000,
              overflow: 'hidden',
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            {/* Chat Header */}
            <div style={{
              padding: '16px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <div>
                <div style={{ fontWeight: '600', fontSize: '16px' }}>🤖 HealthMate AI</div>
                <div style={{ fontSize: '11px', opacity: 0.9 }}>
                  {t({ 
                    english: `By Muhammad Muhib Khan • ${remainingPrompts}/${MAX_PROMPTS} left`, 
                    urdu: `Muhammad Muhib Khan ne banaya • ${remainingPrompts}/${MAX_PROMPTS} bache` 
                  })}
                </div>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  color: 'white',
                  fontSize: '20px',
                  cursor: 'pointer',
                  borderRadius: '4px',
                  width: '30px',
                  height: '30px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ×
              </button>
            </div>

            {/* Chat Messages */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px',
              background: '#f8fafc',
            }}>
              {chatHistory.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#64748b', fontSize: '13px', marginTop: '30px', padding: '0 20px' }}>
                  <div style={{ fontSize: '40px', marginBottom: '12px' }}>👋</div>
                  <div style={{ fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
                    {t({
                      english: 'Hi! I am HealthMate AI',
                      urdu: 'Salam! Main HealthMate AI hoon'
                    })}
                  </div>
                  <div style={{ lineHeight: '1.5' }}>
                    {t({
                      english: 'I can see the vitals you are entering in the form above. Ask me anything about your health metrics, normal ranges, or health tips!',
                      urdu: 'Main aapke vitals dekh sakta hoon jo aap upar form mein enter kar rahe hain. Mujhse apni health metrics, normal ranges ya health tips ke baare mein kuch bhi puchein!'
                    })}
                  </div>
                </div>
              ) : (
                chatHistory.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    style={{
                      marginBottom: '12px',
                      display: 'flex',
                      justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div
                      style={{
                        maxWidth: '80%',
                        padding: '10px 14px',
                        borderRadius: '12px',
                        background: msg.role === 'user' ? '#667eea' : 'white',
                        color: msg.role === 'user' ? 'white' : '#1e293b',
                        fontSize: '14px',
                        lineHeight: '1.4',
                        boxShadow: msg.role === 'user' ? 'none' : '0 2px 8px rgba(0,0,0,0.1)',
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {msg.content}
                    </div>
                  </motion.div>
                ))
              )}
              {chatLoading && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '14px' }}>
                  <div style={{ 
                    width: '8px', 
                    height: '8px', 
                    borderRadius: '50%', 
                    background: '#667eea',
                    animation: 'pulse 1.5s infinite'
                  }} />
                  {t({ english: 'Thinking...', urdu: 'Soch raha hoon...' })}
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div style={{
              padding: '12px',
              borderTop: '1px solid #e2e8f0',
              background: 'white',
            }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={handleChatKeyPress}
                  placeholder={t({
                    english: remainingPrompts > 0 ? 'Ask a question...' : 'No questions left',
                    urdu: remainingPrompts > 0 ? 'Sawal puchein...' : 'Koi sawal nahi bacha'
                  })}
                  disabled={chatLoading || remainingPrompts === 0}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
                <button
                  onClick={handleChatSend}
                  disabled={!chatInput.trim() || chatLoading || remainingPrompts === 0}
                  style={{
                    padding: '10px 16px',
                    background: (!chatInput.trim() || chatLoading || remainingPrompts === 0) ? '#cbd5e1' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '18px',
                    cursor: (!chatInput.trim() || chatLoading || remainingPrompts === 0) ? 'not-allowed' : 'pointer',
                  }}
                >
                  ➤
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AddVitals;
