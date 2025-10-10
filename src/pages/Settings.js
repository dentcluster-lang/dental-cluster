import React, { useState, useEffect } from 'react';
import {
  Container, Paper, Typography, Box, Grid, TextField, Button,
  Switch, FormControlLabel, Divider, Avatar, IconButton,
  Card, CardContent, List, ListItem, ListItemIcon, ListItemText,
  ListItemSecondaryAction, Dialog, DialogTitle, DialogContent,
  DialogActions, Tabs, Tab, Chip, Alert
} from '@mui/material';
import { styled } from '@mui/material/styles';
import PersonIcon from '@mui/icons-material/Person';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SecurityIcon from '@mui/icons-material/Security';
import BusinessIcon from '@mui/icons-material/Business';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import LanguageIcon from '@mui/icons-material/Language';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import { auth, db, storage } from '../services/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updatePassword, updateEmail } from 'firebase/auth';

const SettingCard = styled(Card)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  borderRadius: 12,
  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  transition: 'all 0.3s',
  '&:hover': {
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
  }
}));

function TabPanel({ children, value, index }) {
  return (
    <Box hidden={value !== index} sx={{ pt: 3 }}>
      {value === index && children}
    </Box>
  );
}

function Settings() {
  const [tabValue, setTabValue] = useState(0);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    clinicName: '',
    clinicAddress: '',
    businessNumber: '',
    profileImage: '',
    stampImage: ''
  });
  
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: true,
    orderUpdates: true,
    messageAlerts: true,
    weeklyReport: false,
    promotions: false
  });

  const [preferences, setPreferences] = useState({
    language: 'ko',
    theme: 'light',
    defaultDeliveryDays: 7,
    autoSave: true,
    compactView: false
  });

  const [editMode, setEditMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState({ show: false, type: '', message: '' });
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    loadUserSettings();
  }, []);

  const loadUserSettings = async () => {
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
          stampImage: data.stampImage || ''
        });
        
        if (data.notifications) {
          setNotifications(data.notifications);
        }
        
        if (data.preferences) {
          setPreferences(data.preferences);
        }
      }
    }
  };

  const handleProfileUpdate = async () => {
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        ...profile,
        notifications,
        preferences,
        updatedAt: new Date()
      });
      
      setSaveStatus({
        show: true,
        type: 'success',
        message: '설정이 저장되었습니다.'
      });
      
      setEditMode(false);
    } catch (error) {
      setSaveStatus({
        show: true,
        type: 'error',
        message: '저장 중 오류가 발생했습니다.'
      });
    }
  };

  const handleImageUpload = async (event, type) => {
    const file = event.target.files[0];
    if (file) {
      const storageRef = ref(storage, `${type}/${auth.currentUser.uid}/${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      setProfile(prev => ({
        ...prev,
        [type]: downloadURL
      }));
    }
  };

  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) {
      alert('비밀번호가 일치하지 않습니다.');
      return;
    }
    
    try {
      await updatePassword(auth.currentUser, newPassword);
      setPasswordDialog(false);
      setSaveStatus({
        show: true,
        type: 'success',
        message: '비밀번호가 변경되었습니다.'
      });
    } catch (error) {
      setSaveStatus({
        show: true,
        type: 'error',
        message: '비밀번호 변경 중 오류가 발생했습니다.'
      });
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 2 }}>
      <Typography 
        variant="h4" 
        sx={{ 
          mb: 4,
          fontWeight: 700,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        설정
      </Typography>

      {saveStatus.show && (
        <Alert 
          severity={saveStatus.type}
          onClose={() => setSaveStatus({ show: false, type: '', message: '' })}
          sx={{ mb: 2 }}
        >
          {saveStatus.message}
        </Alert>
      )}

      <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <Tabs 
          value={tabValue} 
          onChange={(e, v) => setTabValue(v)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab icon={<PersonIcon />} label="프로필" />
          <Tab icon={<NotificationsIcon />} label="알림" />
          <Tab icon={<SecurityIcon />} label="보안" />
          <Tab icon={<BusinessIcon />} label="병원 정보" />
          <Tab icon={<ColorLensIcon />} label="환경 설정" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {/* 프로필 탭 */}
          <TabPanel value={tabValue} index={0}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Avatar
                src={profile.profileImage}
                sx={{ width: 100, height: 100, mr: 3 }}
              >
                {profile.name?.[0]}
              </Avatar>
              <Box>
                <input
                  type="file"
                  id="profile-image"
                  hidden
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'profileImage')}
                />
                <label htmlFor="profile-image">
                  <Button
                    variant="outlined"
                    component="span"
                    startIcon={<PhotoCameraIcon />}
                  >
                    프로필 사진 변경
                  </Button>
                </label>
              </Box>
            </Box>

            <Grid container spacing={2}>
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
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
              {!editMode ? (
                <Button
                  variant="contained"
                  startIcon={<EditIcon />}
                  onClick={() => setEditMode(true)}
                >
                  수정
                </Button>
              ) : (
                <>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleProfileUpdate}
                  >
                    저장
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => setEditMode(false)}
                  >
                    취소
                  </Button>
                </>
              )}
            </Box>
          </TabPanel>

          {/* 알림 탭 */}
          <TabPanel value={tabValue} index={1}>
            <List>
              <ListItem>
                <ListItemIcon>
                  <NotificationsIcon />
                </ListItemIcon>
                <ListItemText
                  primary="이메일 알림"
                  secondary="중요한 업데이트를 이메일로 받습니다"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={notifications.emailNotifications}
                    onChange={(e) => setNotifications({
                      ...notifications,
                      emailNotifications: e.target.checked
                    })}
                  />
                </ListItemSecondaryAction>
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemIcon>
                  <NotificationsIcon />
                </ListItemIcon>
                <ListItemText
                  primary="푸시 알림"
                  secondary="브라우저 푸시 알림을 받습니다"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={notifications.pushNotifications}
                    onChange={(e) => setNotifications({
                      ...notifications,
                      pushNotifications: e.target.checked
                    })}
                  />
                </ListItemSecondaryAction>
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemIcon>
                  <NotificationsIcon />
                </ListItemIcon>
                <ListItemText
                  primary="주문 업데이트"
                  secondary="주문 상태 변경 시 알림을 받습니다"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={notifications.orderUpdates}
                    onChange={(e) => setNotifications({
                      ...notifications,
                      orderUpdates: e.target.checked
                    })}
                  />
                </ListItemSecondaryAction>
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemIcon>
                  <NotificationsIcon />
                </ListItemIcon>
                <ListItemText
                  primary="메시지 알림"
                  secondary="새 메시지가 도착하면 알림을 받습니다"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={notifications.messageAlerts}
                    onChange={(e) => setNotifications({
                      ...notifications,
                      messageAlerts: e.target.checked
                    })}
                  />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
            
            <Button
              variant="contained"
              onClick={handleProfileUpdate}
              sx={{ mt: 2 }}
            >
              알림 설정 저장
            </Button>
          </TabPanel>

          {/* 보안 탭 */}
          <TabPanel value={tabValue} index={2}>
            <SettingCard>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  비밀번호 변경
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                  정기적으로 비밀번호를 변경하여 계정을 안전하게 보호하세요.
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => setPasswordDialog(true)}
                >
                  비밀번호 변경
                </Button>
              </CardContent>
            </SettingCard>

            <SettingCard>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  2단계 인증
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                  계정 보안을 강화하기 위해 2단계 인증을 설정하세요.
                </Typography>
                <Chip label="준비 중" size="small" />
              </CardContent>
            </SettingCard>
          </TabPanel>

          {/* 병원 정보 탭 */}
          <TabPanel value={tabValue} index={3}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="병원명"
                  value={profile.clinicName}
                  onChange={(e) => setProfile({...profile, clinicName: e.target.value})}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="병원 주소"
                  value={profile.clinicAddress}
                  onChange={(e) => setProfile({...profile, clinicAddress: e.target.value})}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="사업자등록번호"
                  value={profile.businessNumber}
                  onChange={(e) => setProfile({...profile, businessNumber: e.target.value})}
                />
              </Grid>
              <Grid item xs={12}>
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    병원 도장 이미지
                  </Typography>
                  {profile.stampImage && (
                    <Box sx={{ mb: 2 }}>
                      <img 
                        src={profile.stampImage} 
                        alt="도장" 
                        style={{ maxHeight: 100 }}
                      />
                    </Box>
                  )}
                  <input
                    type="file"
                    id="stamp-image"
                    hidden
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'stampImage')}
                  />
                  <label htmlFor="stamp-image">
                    <Button
                      variant="outlined"
                      component="span"
                      size="small"
                    >
                      도장 이미지 업로드
                    </Button>
                  </label>
                </Box>
              </Grid>
            </Grid>
            
            <Button
              variant="contained"
              onClick={handleProfileUpdate}
              sx={{ mt: 3 }}
            >
              병원 정보 저장
            </Button>
          </TabPanel>

          {/* 환경 설정 탭 */}
          <TabPanel value={tabValue} index={4}>
            <List>
              <ListItem>
                <ListItemIcon>
                  <LanguageIcon />
                </ListItemIcon>
                <ListItemText
                  primary="언어"
                  secondary="인터페이스 언어를 선택합니다"
                />
                <ListItemSecondaryAction>
                  <TextField
                    select
                    size="small"
                    value={preferences.language}
                    onChange={(e) => setPreferences({
                      ...preferences,
                      language: e.target.value
                    })}
                    SelectProps={{ native: true }}
                  >
                    <option value="ko">한국어</option>
                    <option value="en">English</option>
                  </TextField>
                </ListItemSecondaryAction>
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemIcon>
                  <ColorLensIcon />
                </ListItemIcon>
                <ListItemText
                  primary="테마"
                  secondary="앱의 색상 테마를 선택합니다"
                />
                <ListItemSecondaryAction>
                  <TextField
                    select
                    size="small"
                    value={preferences.theme}
                    onChange={(e) => setPreferences({
                      ...preferences,
                      theme: e.target.value
                    })}
                    SelectProps={{ native: true }}
                  >
                    <option value="light">라이트</option>
                    <option value="dark">다크</option>
                    <option value="auto">자동</option>
                  </TextField>
                </ListItemSecondaryAction>
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemText
                  primary="기본 납품일"
                  secondary="기본 납품 기간을 설정합니다"
                />
                <ListItemSecondaryAction>
                  <TextField
                    type="number"
                    size="small"
                    value={preferences.defaultDeliveryDays}
                    onChange={(e) => setPreferences({
                      ...preferences,
                      defaultDeliveryDays: parseInt(e.target.value)
                    })}
                    InputProps={{ endAdornment: '일' }}
                    sx={{ width: 100 }}
                  />
                </ListItemSecondaryAction>
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemText
                  primary="자동 저장"
                  secondary="작성 중인 내용을 자동으로 저장합니다"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={preferences.autoSave}
                    onChange={(e) => setPreferences({
                      ...preferences,
                      autoSave: e.target.checked
                    })}
                  />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
            
            <Button
              variant="contained"
              onClick={handleProfileUpdate}
              sx={{ mt: 2 }}
            >
              환경 설정 저장
            </Button>
          </TabPanel>
        </Box>
      </Paper>

      {/* 비밀번호 변경 다이얼로그 */}
      <Dialog open={passwordDialog} onClose={() => setPasswordDialog(false)}>
        <DialogTitle>비밀번호 변경</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            type="password"
            label="새 비밀번호"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            sx={{ mb: 2, mt: 1 }}
          />
          <TextField
            fullWidth
            type="password"
            label="비밀번호 확인"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPasswordDialog(false)}>취소</Button>
          <Button variant="contained" onClick={handlePasswordChange}>
            변경
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Settings;
