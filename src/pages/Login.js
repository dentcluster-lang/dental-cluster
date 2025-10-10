import React, { useState } from 'react';
import {
  Container, Paper, TextField, Button, Typography, 
  Box, Tab, Tabs, FormControl, InputLabel, Select, MenuItem, Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { doc, setDoc } from 'firebase/firestore';

function Login() {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0); // 0: 로그인, 1: 회원가입
  const [userType, setUserType] = useState('clinic'); // clinic or lab
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    address: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field) => (event) => {
    setFormData({ ...formData, [field]: event.target.value });
  };

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, formData.email, formData.password);
      navigate('/dashboard');
    } catch (error) {
      setError('로그인 실패: ' + error.message);
    }
    setLoading(false);
  };

  const handleSignup = async () => {
    setLoading(true);
    setError('');
    try {
      // Firebase Auth 회원가입
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        formData.email, 
        formData.password
      );
      
      // Firestore에 추가 정보 저장
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        email: formData.email,
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        userType: userType,
        createdAt: new Date()
      });
      
      navigate('/dashboard');
    } catch (error) {
      setError('회원가입 실패: ' + error.message);
    }
    setLoading(false);
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" align="center" gutterBottom>
          🦷 덴탈 클러스터
        </Typography>
        
        <Tabs value={tab} onChange={(e, v) => setTab(v)} centered sx={{ mb: 3 }}>
          <Tab label="로그인" />
          <Tab label="회원가입" />
        </Tabs>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {tab === 0 ? (
          // 로그인 폼
          <Box>
            <TextField
              fullWidth
              label="이메일"
              type="email"
              value={formData.email}
              onChange={handleInputChange('email')}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="비밀번호"
              type="password"
              value={formData.password}
              onChange={handleInputChange('password')}
              sx={{ mb: 3 }}
            />
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={handleLogin}
              disabled={loading}
            >
              로그인
            </Button>
          </Box>
        ) : (
          // 회원가입 폼
          <Box>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>회원 유형</InputLabel>
              <Select
                value={userType}
                onChange={(e) => setUserType(e.target.value)}
                label="회원 유형"
              >
                <MenuItem value="clinic">치과</MenuItem>
                <MenuItem value="lab">기공소</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              label={userType === 'clinic' ? '치과명' : '기공소명'}
              value={formData.name}
              onChange={handleInputChange('name')}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="이메일"
              type="email"
              value={formData.email}
              onChange={handleInputChange('email')}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="비밀번호"
              type="password"
              value={formData.password}
              onChange={handleInputChange('password')}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="연락처"
              value={formData.phone}
              onChange={handleInputChange('phone')}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="주소"
              value={formData.address}
              onChange={handleInputChange('address')}
              sx={{ mb: 3 }}
            />
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={handleSignup}
              disabled={loading}
            >
              회원가입
            </Button>
          </Box>
        )}
      </Paper>
    </Container>
  );
}

export default Login;
