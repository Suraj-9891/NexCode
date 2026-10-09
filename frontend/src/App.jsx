import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { me } from './features/me';
import { setUserData } from './redux/userSlice';

// Existing Pages (Preserved 100%)
import Dashboard from './pages/Dashboard';
import ProjectPage from './pages/ProjectPage';
import Plan from './pages/Plan';

// Public Landing & Company Pages
import LandingPage from './pages/LandingPage';
import About from './pages/About';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import RefundPolicy from './pages/RefundPolicy';
import Contact from './pages/Contact';

// Route Guard
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const dispatch = useDispatch();
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await me();
        if (data) {
          dispatch(setUserData(data));
        }
      } catch (err) {
        console.error('Session verification failed:', err);
      } finally {
        setAuthChecked(true);
      }
    };
    fetch();
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Landing & Company Pages (No Auth Required) */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<About />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/refund" element={<RefundPolicy />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/plan" element={<Plan />} />

        {/* Protected Workspace IDE & Dashboard Pages */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute authChecked={authChecked}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects"
          element={
            <ProtectedRoute authChecked={authChecked}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/project/:id"
          element={
            <ProtectedRoute authChecked={authChecked}>
              <ProjectPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback to Public Homepage */}
        <Route path="*" element={<LandingPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

