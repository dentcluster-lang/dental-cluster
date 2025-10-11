import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './services/firebase';
import MedicalLayout from './components/MedicalLayout';
import Login from './pages/Login';
import MedicalDashboard from './pages/MedicalDashboard';
import Labs from './pages/Labs';
import Statements from './pages/Statements';
import LabOrders from './pages/LabOrders';
import Tracking from './pages/Tracking';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import StableLabOrderForm from './components/lab/StableLabOrderForm';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            setUserData(userDoc.data());
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      } else {
        setUser(null);
        setUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{ color: 'white', fontSize: '18px' }}>로딩 중...</div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/" element={user ? <MedicalLayout user={userData} /> : <Navigate to="/login" />}>
          <Route index element={<Navigate to="/dashboard" />} />
          <Route path="dashboard" element={<MedicalDashboard />} />
          <Route path="labs" element={<Labs />} />
          <Route path="statements" element={<Statements />} />
          <Route path="lab-orders" element={<LabOrders />} />
          <Route path="lab-order" element={<StableLabOrderForm />} />
          <Route path="tracking" element={<Tracking />} />
          <Route path="settings" element={<Settings />} />
          <Route path="profile" element={<Profile />} />
          <Route path="patients" element={<div style={{ padding: '20px' }}>환자 관리 페이지 (준비 중)</div>} />
          <Route path="reports" element={<div style={{ padding: '20px' }}>보고서 페이지 (준비 중)</div>} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
