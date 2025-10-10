import React, { useState } from 'react';
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, IconButton,
  Avatar, Menu, MenuItem, Divider, Badge, Tooltip, Collapse,
  useTheme, alpha
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../services/firebase';

// Icons
import MenuIcon from '@mui/icons-material/Menu';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';
import ReceiptRoundedIcon from '@mui/icons-material/ReceiptRounded';
import TimelineRoundedIcon from '@mui/icons-material/TimelineRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import FolderRoundedIcon from '@mui/icons-material/FolderRounded';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';

const drawerWidth = 280;
const collapsedWidth = 80;

// Gradient Background
const GradientBackground = styled(Box)({
  background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
  minHeight: '100vh',
  position: 'fixed',
  width: '100%',
  top: 0,
  left: 0,
  zIndex: -1,
});

// Modern Drawer
const StyledDrawer = styled(Drawer)(({ theme, open }) => ({
  width: open ? drawerWidth : collapsedWidth,
  flexShrink: 0,
  whiteSpace: 'nowrap',
  boxSizing: 'border-box',
  '& .MuiDrawer-paper': {
    width: open ? drawerWidth : collapsedWidth,
    transition: theme.transitions.create('width', {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
    overflowX: 'hidden',
    background: 'linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%)',
    borderRight: 'none',
    boxShadow: '4px 0 24px rgba(0,0,0,0.04)',
  },
}));

// Modern AppBar
const StyledAppBar = styled(AppBar)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.8)',
  backdropFilter: 'blur(20px)',
  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  borderBottom: '1px solid rgba(0,0,0,0.05)',
}));

// Menu Item Button
const StyledListItemButton = styled(ListItemButton)(({ theme, selected }) => ({
  borderRadius: 12,
  margin: '4px 12px',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
  },
  ...(selected && {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
    '&:hover': {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },
    '& .MuiListItemIcon-root': {
      color: 'white',
    },
  }),
}));

// User Profile Section
const UserSection = styled(Box)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: 16,
  margin: theme.spacing(2),
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)',
}));

function Layout({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [orderSubmenu, setOrderSubmenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { 
      text: 'Dashboard', 
      icon: <DashboardRoundedIcon />, 
      path: '/dashboard',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    { 
      text: 'Lab Orders', 
      icon: <AssignmentRoundedIcon />, 
      path: '/lab-orders',
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      subItems: [
        { text: 'New Order', icon: <AddCircleOutlineRoundedIcon />, path: '/lab-order' },
        { text: 'Order List', icon: <FolderRoundedIcon />, path: '/lab-orders' },
      ]
    },
    { 
      text: 'Lab Directory', 
      icon: <BusinessRoundedIcon />, 
      path: '/labs',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    { 
      text: 'Statements', 
      icon: <ReceiptRoundedIcon />, 
      path: '/statements',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    },
    { 
      text: 'Tracking', 
      icon: <TimelineRoundedIcon />, 
      path: '/tracking',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
  ];

  const handleDrawerToggle = () => setDrawerOpen(!drawerOpen);
  const handleMobileDrawerToggle = () => setMobileOpen(!mobileOpen);
  const handleMenu = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Logo Section */}
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '1.2rem',
              mr: drawerOpen ? 2 : 0,
            }}
          >
            DC
          </Box>
          {drawerOpen && (
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#2c3e50' }}>
                Dental Cluster
              </Typography>
              <Typography variant="caption" sx={{ color: '#95a5a6' }}>
                Lab Management System
              </Typography>
            </Box>
          )}
        </Box>
        {drawerOpen && (
          <IconButton onClick={handleDrawerToggle} size="small">
            <ChevronLeftIcon />
          </IconButton>
        )}
      </Box>

      <Divider sx={{ mx: 2 }} />

      {/* User Profile (when drawer is open) */}
      {drawerOpen && (
        <UserSection>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar 
              sx={{ 
                width: 56, 
                height: 56,
                bgcolor: 'rgba(255,255,255,0.2)',
                border: '2px solid rgba(255,255,255,0.3)',
                mr: 2
              }}
            >
              {user?.name?.[0] || 'U'}
            </Avatar>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {user?.name || 'User'}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                {user?.userType === 'clinic' ? 'Dental Clinic' : 'Dental Lab'}
              </Typography>
            </Box>
          </Box>
        </UserSection>
      )}

      {/* Navigation Menu */}
      <List sx={{ px: 1, py: 2, flexGrow: 1 }}>
        {menuItems.map((item) => (
          <React.Fragment key={item.text}>
            <Tooltip title={!drawerOpen ? item.text : ''} placement="right">
              <StyledListItemButton
                selected={location.pathname === item.path || item.subItems?.some(sub => location.pathname === sub.path)}
                onClick={() => {
                  if (item.subItems) {
                    setOrderSubmenu(!orderSubmenu);
                  } else {
                    navigate(item.path);
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: drawerOpen ? 45 : 'auto' }}>
                  {item.icon}
                </ListItemIcon>
                {drawerOpen && (
                  <>
                    <ListItemText primary={item.text} />
                    {item.subItems && (orderSubmenu ? <ExpandLessIcon /> : <ExpandMoreIcon />)}
                  </>
                )}
              </StyledListItemButton>
            </Tooltip>
            
            {item.subItems && drawerOpen && (
              <Collapse in={orderSubmenu} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {item.subItems.map((subItem) => (
                    <ListItemButton
                      key={subItem.text}
                      sx={{ pl: 4, py: 1, mx: 2, borderRadius: 2 }}
                      selected={location.pathname === subItem.path}
                      onClick={() => navigate(subItem.path)}
                    >
                      <ListItemIcon sx={{ minWidth: 35 }}>
                        {subItem.icon}
                      </ListItemIcon>
                      <ListItemText primary={subItem.text} />
                    </ListItemButton>
                  ))}
                </List>
              </Collapse>
            )}
          </React.Fragment>
        ))}
      </List>

      {/* Bottom Actions */}
      <Divider sx={{ mx: 2 }} />
      <Box sx={{ p: 2 }}>
        <Tooltip title="Settings" placement="right">
          <StyledListItemButton onClick={() => navigate('/settings')}>
            <ListItemIcon sx={{ minWidth: drawerOpen ? 45 : 'auto' }}>
              <SettingsRoundedIcon />
            </ListItemIcon>
            {drawerOpen && <ListItemText primary="Settings" />}
          </StyledListItemButton>
        </Tooltip>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <GradientBackground />
      
      <StyledAppBar position="fixed" elevation={0}>
        <Toolbar>
          <IconButton
            edge="start"
            onClick={window.innerWidth < 900 ? handleMobileDrawerToggle : handleDrawerToggle}
            sx={{ mr: 2, color: '#2c3e50' }}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" sx={{ flexGrow: 1, color: '#2c3e50', fontWeight: 600 }}>
            {menuItems.find(item => 
              item.path === location.pathname || 
              item.subItems?.some(sub => sub.path === location.pathname)
            )?.text || 'Dashboard'}
          </Typography>

          {/* Right side icons */}
          <IconButton
            sx={{ mr: 2 }}
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>

          <IconButton onClick={handleMenu}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              }}
            >
              {user?.name?.[0] || 'U'}
            </Avatar>
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            PaperProps={{
              sx: {
                mt: 1.5,
                borderRadius: 2,
                minWidth: 200,
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
              }
            }}
          >
            <MenuItem onClick={() => { handleClose(); navigate('/profile'); }}>
              <ListItemIcon>
                <Avatar sx={{ width: 24, height: 24 }} />
              </ListItemIcon>
              Profile
            </MenuItem>
            <MenuItem onClick={() => { handleClose(); navigate('/settings'); }}>
              <ListItemIcon>
                <SettingsRoundedIcon fontSize="small" />
              </ListItemIcon>
              Settings
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <LogoutRoundedIcon fontSize="small" />
              </ListItemIcon>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </StyledAppBar>

      {/* Desktop Drawer */}
      <StyledDrawer
        variant="permanent"
        open={drawerOpen}
        sx={{ display: { xs: 'none', sm: 'block' } }}
      >
        {drawer}
      </StyledDrawer>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleMobileDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: drawerWidth,
            background: 'linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%)',
          },
        }}
      >
        {drawer}
      </Drawer>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: 8,
          ml: { sm: `${drawerOpen ? drawerWidth : collapsedWidth}px` },
          width: { sm: `calc(100% - ${drawerOpen ? drawerWidth : collapsedWidth}px)` },
          transition: theme.transitions.create(['margin', 'width'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}

export default Layout;
