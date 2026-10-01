import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Box, CssBaseline, ThemeProvider, createTheme } from '@mui/material';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import TestArea from './pages/TestArea';
import TestLibrary from './pages/TestLibrary';
import SkillProfile from './pages/SkillProfile';
import Security from './pages/Security';
import FeedbackHistory from './pages/FeedbackHistory';
import GradeExplanation from './pages/GradeExplanation';


// Components
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import PrivateRoute from './components/PrivateRoute';

const theme = createTheme({
  palette: {
    primary: {
      main: '#3b82f6', // Modern blue
    },
    background: {
      default: '#f8fafc',
    },
  },
  typography: {
    fontFamily: '"Outfit", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  shape: {
    borderRadius: 12,
  },
});

const MainLayout = ({ children }) => {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>
        <Topbar />
        <Box component="main" sx={{ px: 4, pt: 1, pb: 4, flexGrow: 1, width: '100%' }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Private Routes */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <MainLayout>
                  <Dashboard />
                </MainLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <MainLayout>
                  <Profile />
                </MainLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/new-evaluation"
            element={
              <PrivateRoute>
                <MainLayout>
                  <TestArea />
                </MainLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/library"
            element={
              <PrivateRoute>
                <MainLayout>
                  <TestLibrary />
                </MainLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/feedback-history"
            element={
              <PrivateRoute>
                <MainLayout>
                  <FeedbackHistory />
                </MainLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/grade-explanation"
            element={
              <PrivateRoute>
                <MainLayout>
                  <GradeExplanation />
                </MainLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/skill-profile"
            element={
              <PrivateRoute>
                <MainLayout>
                  <SkillProfile />
                </MainLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/security"
            element={
              <PrivateRoute>
                <MainLayout>
                  <Security />
                </MainLayout>
              </PrivateRoute>
            }
          />


          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
