// App.js에서 Layout 교체
import MedicalLayout from './components/MedicalLayout';
import MedicalDashboard from './pages/MedicalDashboard';

// Routes 부분 수정
<Route path="/" element={user ? <MedicalLayout user={userData} /> : <Navigate to="/login" />}>
  <Route index element={<Navigate to="/dashboard" />} />
  <Route path="dashboard" element={<MedicalDashboard />} />
  // ... 나머지 라우트들
</Route>
