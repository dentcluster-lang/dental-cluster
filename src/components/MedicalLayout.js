import React, { useState, useEffect } from 'react';
import {
  Box, AppBar, Toolbar, Typography, IconButton, Avatar, Menu, MenuItem,
  Paper, Button, Badge, Divider, List, ListItem, ListItemText,
  ListItemIcon, Chip, Container
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { doc, getDoc } from 'firebase/firestore';

// Icons
import NotificationsIcon from '@mui/icons-material/Notifications';
import SettingsIcon from '@mui/icons-material/Settings';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AssignmentIcon from '@mui/icons-material/Assignment';
import BusinessIcon from '@mui/icons-material/Business';
import PeopleIcon from '@mui/icons-material/People';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import MessageIcon from '@mui/icons-material/Message';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import EventIcon from '@mui/icons-material/Event';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';

// 스타일 컴포넌트
const StyledAppBar = styled(AppBar)({
  backgroundColor: 'white',
  color: '#333',
  boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
  height: 70,
  justifyContent: 'center',
  position: 'fixed',
  top: 0,
  zIndex: 1200,
});

const BrandSection = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 15,
  marginRight: 'auto'
});

const BrandIcon = styled(Box)({
  width: 40,
  height: 40,
  background: '#0066cc',
  borderRadius: 8,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'white',
  fontWeight: 'bold',
  fontSize: '20px'
});

const NavMenu = styled(Box)({
  display: 'flex',
  gap: 40,
  marginLeft: 50,
  marginRight: 'auto',
  alignItems: 'center'
});

const NavMenuItem = styled(Box)(({ active }) => ({
  color: active ? '#0066cc' : '#333',
  cursor: 'pointer',
  padding: '5px 0',
  borderBottom: `3px solid ${active ? '#0066cc' : 'transparent'}`,
  transition: 'all 0.3s',
  fontSize: '15px',
  fontWeight: active ? 600 : 400,
  '&:hover': {
    color: '#0066cc'
  }
}));

const MainContainer = styled(Box)({
  display: 'flex',
  paddingTop: 70,
  backgroundColor: '#f0f4f8',
  minHeight: '100vh'
});

const SidePanel = styled(Paper)({
  width: 320,
  backgroundColor: 'white',
  height: 'calc(100vh - 70px)',
  padding: '30px 20px',
  borderRight: '1px solid #e0e0e0',
  boxShadow: 'none',
  borderRadius: 0,
  overflowY: 'auto',
  position: 'fixed',
  left: 0,
  top: 70
});

const QuickActionButton = styled(Button)({
  width: '100%',
  padding: '15px',
  marginBottom: '10px',
  background: 'linear-gradient(135deg, #0066cc, #004499)',
  color: 'white',
  textTransform: 'none',
  fontSize: '15px',
  fontWeight: 500,
  borderRadius: 8,
  transition: 'all 0.3s',
  '&:hover': {
    transform: 'translateX(5px)',
    boxShadow: '0 4px 15px rgba(0, 102, 204, 0.3)',
    background: 'linear-gradient(135deg, #0066cc, #004499)',
  }
});

const ScheduleCard = styled(Box)({
  background: '#f8f9fa',
  padding: 15,
  borderRadius: 8,
  marginBottom: 10,
  cursor: 'pointer',
  transition: 'all 0.3s',
  '&:hover': {
    background: '#e8ecef',
    transform: 'translateX(5px)'
  }
});

const ContentArea = styled(Box)({
  marginLeft: 320,
  flex: 1,
  padding: '30px',
  maxWidth: 'calc(100% - 320px)'
});

function MedicalLayout({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [todaySchedule, setTodaySchedule] = useState([
    { time: '09:00', title: '크라운 제작', patient: '홍길동', lab: '아이반 기공소' },
    { time: '14:00', title: '브릿지 수령', patient: '김철수', lab: '덴탈프로' },
    { time: '16:30', title: '임플란트 상담', patient: '이영희', lab: '마스터 덴탈' }
  ]);
  const [notifications, setNotifications] = useState(3);

  const menuItems = [
    { text: '대시보드', path: '/dashboard', icon: <DashboardIcon /> },
    { text: '의뢰 관리', path: '/lab-orders', icon: <AssignmentIcon /> },
    { text: '기공소', path: '/labs', icon: <BusinessIcon /> },
    { text: '환자 관리', path: '/patients', icon: <PeopleIcon /> },
    { text: '정산', path: '/statements', icon: <AccountBalanceWalletIcon /> },
    { text: '보고서', path: '/reports', icon: <AssessmentIcon /> }
  ];

  const handleMenu = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);
  
  const handleNotificationClick = (event) => setNotificationAnchor(event.currentTarget);
  const handleNotificationClose = () => setNotificationAnchor(null);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const handleQuickAction = (action) => {
    switch(action) {
      case 'new-order':
        navigate('/lab-order');
        break;
      case 'today-schedule':
        navigate('/tracking');
        break;
      case 'messages':
        // 채팅 창 열기
        break;
      default:
        break;
    }
  };

  const getCurrentPageName = () => {
    const current = menuItems.find(item => location.pathname.includes(item.path));
    return current ? current.text : '대시보드';
  };

  return (
    <>
      {/* 상단 네비게이션 바 */}
      <StyledAppBar position="fixed">
        <Toolbar>
          <BrandSection>
            <BrandIcon>
              <LocalHospitalIcon />
            </BrandIcon>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, fontSize: 18, color: '#333' }}>
                덴탈 클러스터
              </Typography>
              <Typography variant="caption" sx={{ fontSize: 12, color: '#666' }}>
                통합 관리 시스템
              </Typography>
            </Box>
          </BrandSection>

          <NavMenu>
            {menuItems.map((item) => (
              <NavMenuItem
                key={item.path}
                active={location.pathname === item.path}
                onClick={() => navigate(item.path)}
              >
                {item.text}
              </NavMenuItem>
            ))}
          </NavMenu>

          {/* 우측 아이콘 영역 */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton onClick={handleNotificationClick}>
              <Badge badgeContent={notifications} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
            
            <IconButton onClick={() => navigate('/settings')}>
              <SettingsIcon />
            </IconButton>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }}
                 onClick={handleMenu}>
              <Avatar sx={{ width: 35, height: 35, bgcolor: '#0066cc' }}>
                {user?.name?.[0] || 'U'}
              </Avatar>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#333' }}>
                  {user?.name || '사용자'}님
                </Typography>
                <Typography variant="caption" sx={{ color: '#666' }}>
                  {user?.clinicName || ''}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Toolbar>
      </StyledAppBar>

      {/* 메인 컨테이너 */}
      <MainContainer>
        {/* 사이드 패널 */}
        <SidePanel elevation={0}>
          {/* 빠른 작업 섹션 */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: '#333' }}>
              빠른 작업
            </Typography>
            <QuickActionButton
              startIcon={<AddCircleIcon />}
              onClick={() => handleQuickAction('new-order')}
            >
              새 의뢰서 작성
            </QuickActionButton>
            <QuickActionButton
              startIcon={<CalendarTodayIcon />}
              onClick={() => handleQuickAction('today-schedule')}
            >
              오늘의 일정
            </QuickActionButton>
            <QuickActionButton
              startIcon={<MessageIcon />}
              onClick={() => handleQuickAction('messages')}
            >
              메시지 확인
            </QuickActionButton>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* 오늘의 일정 섹션 */}
          <Box>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: '#333' }}>
              오늘의 일정
            </Typography>
            {todaySchedule.map((schedule, index) => (
              <ScheduleCard key={index} onClick={() => navigate('/tracking')}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                  <EventIcon sx={{ fontSize: 18, color: '#0066cc' }} />
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {schedule.time} - {schedule.title}
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ color: '#666', pl: 3.5 }}>
                  환자: {schedule.patient}
                </Typography>
                <Typography variant="caption" sx={{ color: '#999', pl: 3.5 }}>
                  {schedule.lab}
                </Typography>
              </ScheduleCard>
            ))}
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* 빠른 통계 */}
          <Box>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: '#333' }}>
              오늘의 현황
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="textSecondary">신규 의뢰</Typography>
                <Chip label="12" size="small" color="primary" />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="textSecondary">진행 중</Typography>
                <Chip label="38" size="small" sx={{ bgcolor: '#ff9800', color: 'white' }} />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="textSecondary">완료 예정</Typography>
                <Chip label="7" size="small" color="success" />
              </Box>
            </Box>
          </Box>
        </SidePanel>

        {/* 메인 콘텐츠 영역 */}
        <ContentArea>
          <Outlet />
        </ContentArea>
      </MainContainer>

      {/* 사용자 메뉴 */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          sx: {
            mt: 1.5,
            minWidth: 200,
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            borderRadius: 2
          }
        }}
      >
        <MenuItem onClick={() => { handleClose(); navigate('/profile'); }}>
          <ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon>
          <ListItemText>프로필</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { handleClose(); navigate('/settings'); }}>
          <ListItemIcon><SettingsIcon fontSize="small" /></ListItemIcon>
          <ListItemText>설정</ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
          <ListItemText>로그아웃</ListItemText>
        </MenuItem>
      </Menu>

      {/* 알림 메뉴 */}
      <Menu
        anchorEl={notificationAnchor}
        open={Boolean(notificationAnchor)}
        onClose={handleNotificationClose}
        PaperProps={{
          sx: {
            mt: 1.5,
            width: 350,
            maxHeight: 400,
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            borderRadius: 2
          }
        }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>알림</Typography>
          <List>
            <ListItem sx={{ bgcolor: '#f8f9fa', borderRadius: 1, mb: 1 }}>
              <ListItemText
                primary="새 의뢰서 접수"
                secondary="아이반 기공소에서 확인했습니다"
              />
            </ListItem>
            <ListItem sx={{ bgcolor: '#f8f9fa', borderRadius: 1, mb: 1 }}>
              <ListItemText
                primary="제작 완료"
                secondary="크라운 제작이 완료되었습니다"
              />
            </ListItem>
            <ListItem sx={{ bgcolor: '#f8f9fa', borderRadius: 1 }}>
              <ListItemText
                primary="메시지 도착"
                secondary="덴탈프로에서 메시지를 보냈습니다"
              />
            </ListItem>
          </List>
        </Box>
      </Menu>
    </>
  );
}

export default MedicalLayout;
