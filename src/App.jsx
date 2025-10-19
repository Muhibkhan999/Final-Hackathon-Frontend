import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import HealthDashboard from './pages/HealthDashboard';
import UploadReport from './pages/UploadReport';
import ViewReport from './pages/ViewReport';
import DeepSummary from './pages/DeepSummary';
import AIOverview from './pages/AIOverview';
import AIVitalsAnalysis from './pages/AIVitalsAnalysis';
import AddVitals from './pages/AddVitals';
import Timeline from './pages/Timeline';
import PrivateRoute from './components/PrivateRoute';

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/health-dashboard"
              element={
                <PrivateRoute>
                  <HealthDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/upload-report"
              element={
                <PrivateRoute>
                  <UploadReport />
                </PrivateRoute>
              }
            />
            <Route
              path="/view-report/:id"
              element={
                <PrivateRoute>
                  <ViewReport />
                </PrivateRoute>
              }
            />
            <Route
              path="/reports/:id/ai-summary"
              element={
                <PrivateRoute>
                  <DeepSummary />
                </PrivateRoute>
              }
            />
            <Route
              path="/ai-overview/:type/:id"
              element={
                <PrivateRoute>
                  <AIOverview />
                </PrivateRoute>
              }
            />
            <Route
              path="/ai-vitals-analysis"
              element={
                <PrivateRoute>
                  <AIVitalsAnalysis />
                </PrivateRoute>
              }
            />
            <Route
              path="/add-vitals"
              element={
                <PrivateRoute>
                  <AddVitals />
                </PrivateRoute>
              }
            />
            <Route
              path="/timeline"
              element={
                <PrivateRoute>
                  <Timeline />
                </PrivateRoute>
              }
            />
            <Route path="/" element={<Navigate to="/health-dashboard" replace />} />
          </Routes>
        </Router>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
