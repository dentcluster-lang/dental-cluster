import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, CircularProgress } from '@mui/material';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from './services/firebase';
import { doc, getDoc } from 'firebase/firestore';

// Layout
import MedicalLayout from './components/MedicalLayout';

// Pages
import Login from './pages/Login';
import MedicalDashboard from './pages/MedicalDashboard';
import Labs from './pages/Labs';
import Statements from './pages/Statements';
import Tracking from "./pages/Tracking";
import Settings from "./pages/Settings";import LabOrders from './pages/LabOrders';
import StableLabOrderForm from './components/lab/StableLabOrderForm';

// 부드러운 색상의 테마
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#667eea',
      light: '#8b9aff',
      dark: '#4c5fd8',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#764ba2',
      light: '#9b6ec7',
      dark: '#5a3d79',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f5f7fa',
      paper: '#ffffff',
    },
    text: {
      primary: '#2c3e50',
      secondary: '#7f8c8d',
    },
    error: {
      main: '#ff6b6b',
      light: '#ff8787',
      dark: '#fa5252',
    },
    warning: {
      main: '#feca57',
      light: '#ffd93d',
      dark: '#ff9ff3',
    },
    info: {
      main: '#54a0ff',
      light: '#48dbfb',
      dark: '#2e86de',
    },
    success: {
      main: '#1dd1a1',
      light: '#55efc4',
      dark: '#00b894',
    },
    grey: {
      50: '#fafafa',
      100: '#f5f5f5',
      200: '#eeeeee',
      300: '#e0e0e0',
      400: '#bdbdbd',
      500: '#9e9e9e',
      600: '#757575',
      700: '#616161',
      800: '#424242',
      900: '#212121',
    },
  },
  typography: {
    fontFamily: '"Inter", "Pretendard", "Noto Sans KR", "Roboto", sans-serif',
    h1: {
      fontWeight: 800,
      fontSize: '2.5rem',
      lineHeight: 1.2,
    },
    h2: {
      fontWeight: 700,
      fontSize: '2rem',
      lineHeight: 1.3,
    },
    h3: {
      fontWeight: 700,
      fontSize: '1.75rem',
      lineHeight: 1.4,
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem',
      lineHeight: 1.4,
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.25rem',
      lineHeight: 1.5,
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    subtitle1: {
      fontSize: '1rem',
      fontWeight: 500,
      lineHeight: 1.75,
    },
    subtitle2: {
      fontSize: '0.875rem',
      fontWeight: 500,
      lineHeight: 1.57,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.75,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.6,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      fontSize: '0.875rem',
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0 1px 3px rgba(0,0,0,0.05)',
    '0 2px 6px rgba(0,0,0,0.06)',
    '0 3px 10px rgba(0,0,0,0.08)',
    '0 4px 15px rgba(0,0,0,0.10)',
    '0 5px 20px rgba(0,0,0,0.12)',
    '0 6px 25px rgba(0,0,0,0.14)',
    '0 8px 30px rgba(0,0,0,0.16)',
    '0 10px 35px rgba(0,0,0,0.18)',
    '0 12px 40px rgba(0,0,0,0.20)',
    '0 15px 45px rgba(0,0,0,0.22)',
    '0 18px 50px rgba(0,0,0,0.24)',
    '0 20px 55px rgba(0,0,0,0.26)',
    '0 22px 60px rgba(0,0,0,0.28)',
    '0 25px 65px rgba(0,0,0,0.30)',
    '0 28px 70px rgba(0,0,0,0.32)',
    '0 30px 75px rgba(0,0,0,0.34)',
    '0 35px 80px rgba(0,0,0,0.36)',
    '0 40px 85px rgba(0,0,0,0.38)',
    '0 45px 90px rgba(0,0,0,0.40)',
    '0 50px 95px rgba(0,0,0,0.42)',
    '0 55px 100px rgba(0,0,0,0.44)',
    '0 60px 105px rgba(0,0,0,0.46)',
    '0 65px 110px rgba(0,0,0,0.48)',
    '0 70px 115px rgba(0,0,0,0.50)',
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
          padding: '10px 20px',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
          },
        },
        contained: {
          boxShadow: '0 4px 14px rgba(0,0,0,0.1)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            '&:hover fieldset': {
              borderColor: '#667eea',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#667eea',
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          fontWeight: 600,
        },
      },
    },
  },
});

function App() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data());
        }
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }}
      >
        <CircularProgress size={60} sx={{ color: 'white' }} />
      </Box>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
          <Route path="/" element={user ? <MedicalLayout user={userData} /> : <Navigate to="/login" />}>
            <Route index element={<Navigate to="/dashboard" />} />
            <Route path="dashboard" element={<MedicalDashboard />} />
            <Route path="lab-order" element={<StableLabOrderForm />} />
            <Route path="lab-orders" element={<LabOrders />} />
            <Route path="labs" element={<Labs />} />
            <Route path="statements" element={<Statements />} />
            <Route path="tracking" element={<Tracking />} />
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<div>Profile Page</div>} />
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
