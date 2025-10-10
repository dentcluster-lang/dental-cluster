import React, { useState, useEffect } from 'react';
import {
  Container, Paper, Typography, Box, Grid, Avatar, Button,
  TextField, Card, CardContent, Chip, IconButton, Divider,
  List, ListItem, ListItemText, ListItemIcon, Tab, Tabs,
  LinearProgress, Rating
} from '@mui/material';
import { styled } from '@mui/material/styles';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import EditIcon from '@mui/icons-material/Edit';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import BusinessIcon from '@mui/icons-material/Business';
import StarIcon from '@mui/icons-material/Star';
import AssignmentIcon from '@mui/icons-material/Assignment';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { auth, db, storage } from '../services/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { subscribeToLabOrders } from '../services/database';
import dayjs from 'dayjs';

const ProfileHeader = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  padding: theme.spacing(6, 0, 10),
  position: 'relative',
  color: 'white'
}));

const ProfileAvatar = styled(Avatar)(({ theme }) => ({
  width: 150,
  height: 150,
  border: '5px solid white',
  boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
  position: 'absolute',
  bottom: -75,
  left: '50%',
  transform: 'translateX(-50%)'
}));

const StatCard = styled(Card)(({ theme }) => ({
  textAlign: 'center',
  padding: theme.spacing(2),
  height: '100%',
  transition: 'all 0.3s',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
  }
}));

function TabPanel({ children, value, index }) {
  return (
    <Box hidden={value !== index} sx={{ pt: 3 }}>
      {value === index && children}
    </Box>
  );
}

function Profile() {
  const [tabValue, setTabValue] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    clinicName: '',
    clinicAddress: '',
    businessNumber: '',
    profileImage: '',
    bio: '',
    specialization: '',
    experience: '',
    licenseNumber: ''
  });
  
  const [stats, setStats] = useState({
    totalOrders: 0,
    completedOrders: 0,
    activeOrders: 0,
    totalLabs: 0,
    completionRate: 0,
    avgDeliveryTime: 0
  });
  
  const [recentOrders, setRecentOrders] = useState([]);
  const [achievements, setAchievements] = useState([]);

  useEffect(() => {
    loadProfile();
    loadStats();
    loadRecentOrders();
  }, []);

  const loadProfile = async () => {
    if (auth.currentUser) {
      const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setProfile({
          name: data.name || '',
          email: auth.currentUser.email || '',
          phone: data.phone || '',
          clinicName: data.clinicName || '',
          clinicAddress: data.clinicAddress || '',
          businessNumber: data.businessNumber || '',
          profileImage: data.profileImage || '',
          bio: data.bio || '',
          specialization: data.specialization || '',
          experience: data.experience || '',
          licenseNumber: data.licenseNumber || ''
        });
      }
    }
  };

  const loadStats = async () => {
    const unsubscribe = subscribeToLabOrders((orders) => {
      const total = orders.length;
      const completed = orders.filter(o => o.status === 'completed').length;
      const active = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').length;
      const labs = new Set(orders.map(o => o.labId)).size;
      
      setStats({
        totalOrders: total,
        completedOrders: completed,
        activeOrders: active,
        totalLabs: labs,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
        avgDeliveryTime: 7 // 계산 로직 추가 필요
      });
    }, auth.currentUser?.uid);
    
    return () => unsubscribe && unsubscribe();
  };

  const loadRecentOrders = async () => {
    const unsubscribe = subscribeToLabOrders((orders) => {
      setRecentOrders(orders.slice(0, 5));
    }, auth.currentUser?.uid);
    
    return () => unsubscribe && unsubscribe();
  };

  const handleProfileUpdate = async () => {
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        ...profile,
        updatedAt: new Date()
      });
      setEditMode(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const storageRef = ref(storage, `profiles/${auth.currentUser.uid}/${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      setProfile(prev => ({
        ...prev,
        profileImage: downloadURL
      }));
      
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        profileImage: downloadURL
      });
    }
  };

  // 업적 데이터
  const achievementsList = [
    { title: '첫 주문', icon: '🎯', achieved: stats.totalOrders > 0 },
    { title: '10개 주문 달성', icon: '📦', achieved: stats.totalOrders >= 10 },
    { title: '50개 주문 달성', icon: '🏆', achieved: stats.totalOrders >= 50 },
    { title: '100개 주문 달성', icon: '👑', achieved: stats.totalOrders >= 100 },
    { title: '5개 기공소 연결', icon: '🤝', achieved: stats.totalLabs >= 5 },
    { title: '완벽한 한 주', icon: '⭐', achieved: false },
  ];

  return (
    <Container maxWidth="lg" sx={{ pb: 5 }}>
      {/* 프로필 헤더 */}
      <Paper sx={{ position: 'relative', overflow: 'visible', mb: 10 }}>
        <ProfileHeader>
          <Container>
            <Box textAlign="center">
              <Typography variant="h3" fontWeight={700}>
                {profile.name}
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.9, mt: 1 }}>
                {profile.clinicName}
              </Typography>
            </Box>
          </Container>
        </ProfileHeader>
        
        <ProfileAvatar src={profile.profileImage}>
          {!profile.profileImage && profile.name?.[0]}
        </ProfileAvatar>
        
        <Box sx={{ position: 'absolute', bottom: -65, right: 20 }}>
          <input
            type="file"
            id="profile-upload"
            hidden
            accept="image/*"
            onChange={handleImageUpload}
          />
          <label htmlFor="profile-upload">
            <IconButton component="span" sx={{ bgcolor: 'white', boxShadow: 2 }}>
              <PhotoCameraIcon />
            </IconButton>
          </label>
        </Box>
      </Paper>

      {/* 통계 카드 */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={3}>
          <StatCard>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                전체 의뢰
              </Typography>
              <Typography variant="h3" color="primary">
                {stats.totalOrders}
              </Typography>
            </CardContent>
          </StatCard>
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                진행 중
              </Typography>
              <Typography variant="h3" sx={{ color: '#ff9800' }}>
                {stats.activeOrders}
              </Typography>
            </CardContent>
          </StatCard>
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                완료율
              </Typography>
              <Typography variant="h3" sx={{ color: '#4caf50' }}>
                {stats.completionRate}%
              </Typography>
            </CardContent>
          </StatCard>
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                협력 기공소
              </Typography>
              <Typography variant="h3" sx={{ color: '#2196f3' }}>
                {stats.totalLabs}
              </Typography>
            </CardContent>
          </StatCard>
        </Grid>
      </Grid>

      {/* 탭 섹션 */}
      <Paper sx={{ borderRadius: 3 }}>
        <Tabs 
          value={tabValue} 
          onChange={(e, v) => setTabValue(v)}
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
        >
          <Tab label="프로필 정보" />
          <Tab label="최근 활동" />
          <Tab label="업적" />
          <Tab label="통계" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {/* 프로필 정보 탭 */}
          <TabPanel value={tabValue} index={0}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
              {!editMode ? (
                <Button startIcon={<EditIcon />} onClick={() => setEditMode(true)}>
                  수정
                </Button>
              ) : (
                <>
                  <Button onClick={() => setEditMode(false)} sx={{ mr: 1 }}>
                    취소
                  </Button>
                  <Button variant="contained" onClick={handleProfileUpdate}>
                    저장
                  </Button>
                </>
              )}
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="이름"
                  value={profile.name}
                  onChange={(e) => setProfile({...profile, name: e.target.value})}
                  disabled={!editMode}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="면허번호"
                  value={profile.licenseNumber}
                  onChange={(e) => setProfile({...profile, licenseNumber: e.target.value})}
                  disabled={!editMode}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="이메일"
                  value={profile.email}
                  disabled
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="연락처"
                  value={profile.phone}
                  onChange={(e) => setProfile({...profile, phone: e.target.value})}
                  disabled={!editMode}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="병원명"
                  value={profile.clinicName}
                  onChange={(e) => setProfile({...profile, clinicName: e.target.value})}
                  disabled={!editMode}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="병원 주소"
                  value={profile.clinicAddress}
                  onChange={(e) => setProfile({...profile, clinicAddress: e.target.value})}
                  disabled={!editMode}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="전문 분야"
                  value={profile.specialization}
                  onChange={(e) => setProfile({...profile, specialization: e.target.value})}
                  disabled={!editMode}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="경력"
                  value={profile.experience}
                  onChange={(e) => setProfile({...profile, experience: e.target.value})}
                  disabled={!editMode}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="소개"
                  value={profile.bio}
                  onChange={(e) => setProfile({...profile, bio: e.target.value})}
                  disabled={!editMode}
                />
              </Grid>
            </Grid>
          </TabPanel>

          {/* 최근 활동 탭 */}
          <TabPanel value={tabValue} index={1}>
            <Typography variant="h6" gutterBottom>
              최근 주문
            </Typography>
            <List>
              {recentOrders.map((order) => (
                <React.Fragment key={order.id}>
                  <ListItem>
                    <ListItemIcon>
                      <AssignmentIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary={`${order.patientName} - ${order.labName}`}
                      secondary={dayjs(order.createdAt?.toDate()).format('YYYY-MM-DD HH:mm')}
                    />
                    <Chip 
                      label={order.status} 
                      size="small"
                      color={order.status === 'completed' ? 'success' : 'warning'}
                    />
                  </ListItem>
                  <Divider />
                </React.Fragment>
              ))}
            </List>
          </TabPanel>

          {/* 업적 탭 */}
          <TabPanel value={tabValue} index={2}>
            <Typography variant="h6" gutterBottom>
              업적
            </Typography>
            <Grid container spacing={2}>
              {achievementsList.map((achievement, index) => (
                <Grid item xs={6} md={4} key={index}>
                  <Paper
                    sx={{
                      p: 2,
                      textAlign: 'center',
                      opacity: achievement.achieved ? 1 : 0.4,
                      background: achievement.achieved 
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        : '#f5f5f5',
                      color: achievement.achieved ? 'white' : '#999'
                    }}
                  >
                    <Typography variant="h2">{achievement.icon}</Typography>
                    <Typography variant="subtitle2" sx={{ mt: 1 }}>
                      {achievement.title}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </TabPanel>

          {/* 통계 탭 */}
          <TabPanel value={tabValue} index={3}>
            <Typography variant="h6" gutterBottom>
              월별 주문 통계
            </Typography>
            <Box sx={{ mb: 4 }}>
              <Grid container spacing={2}>
                {[1,2,3,4,5,6].map((month) => (
                  <Grid item xs={12} md={6} key={month}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body2" sx={{ minWidth: 50 }}>
                        {month}월
                      </Typography>
                      <Box sx={{ flexGrow: 1, mx: 2 }}>
                        <LinearProgress 
                          variant="determinate" 
                          value={Math.random() * 100} 
                          sx={{ height: 8, borderRadius: 4 }}
                        />
                      </Box>
                      <Typography variant="body2" sx={{ minWidth: 50, textAlign: 'right' }}>
                        {Math.floor(Math.random() * 50)}건
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
            
            <Typography variant="h6" gutterBottom>
              선호 기공소 TOP 5
            </Typography>
            <List>
              {['아이반 치과기공소', '덴탈프로', '마스터 덴탈', '프리미엄 랩', '디지털 덴탈'].map((lab, index) => (
                <ListItem key={index}>
                  <ListItemText primary={lab} />
                  <Rating value={5 - index} readOnly size="small" />
                </ListItem>
              ))}
            </List>
          </TabPanel>
        </Box>
      </Paper>
    </Container>
  );
}

export default Profile;
