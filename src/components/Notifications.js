import React, { useState, useEffect } from 'react';
import {
  IconButton, Badge, Menu, List, ListItem, ListItemText,
  ListItemAvatar, Avatar, Typography, Box, Button, Divider,
  Chip
} from '@mui/material';
import { styled } from '@mui/material/styles';
import NotificationsIcon from '@mui/icons-material/Notifications';
import AssignmentIcon from '@mui/icons-material/Assignment';
import ChatIcon from '@mui/icons-material/Chat';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import InfoIcon from '@mui/icons-material/Info';
import CircleIcon from '@mui/icons-material/Circle';
import { auth } from '../services/firebase';
import {
  subscribeToNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
} from '../services/chat';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';

const NotificationItem = styled(ListItem)(({ theme, unread }) => ({
  backgroundColor: unread ? 'rgba(102, 126, 234, 0.05)' : 'transparent',
  borderRadius: 8,
  marginBottom: 8,
  cursor: 'pointer',
  transition: 'all 0.3s',
  '&:hover': {
    backgroundColor: unread ? 'rgba(102, 126, 234, 0.1)' : '#f5f7fa',
  },
}));

function Notifications() {
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();
  const currentUser = auth.currentUser;

  useEffect(() => {
    if (!currentUser) return;

    const unsubscribe = subscribeToNotifications(currentUser.uid, (notifs) => {
      setNotifications(notifs);
      const unread = notifs.filter(n => !n.read).length;
      setUnreadCount(unread);

      // 브라우저 알림 권한 요청
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
      }

      // 새 알림 브라우저 알림으로 표시
      if (unread > 0 && Notification.permission === 'granted') {
        const latestUnread = notifs.find(n => !n.read);
        if (latestUnread) {
          new Notification(latestUnread.title, {
            body: latestUnread.message,
            icon: '/logo192.png',
            badge: '/logo192.png',
            vibrate: [200, 100, 200],
          });
        }
      }
    });

    return () => unsubscribe && unsubscribe();
  }, [currentUser]);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationClick = async (notification) => {
    // 읽음 처리
    if (!notification.read) {
      await markNotificationAsRead(notification.id);
    }

    // 링크로 이동
    if (notification.link) {
      navigate(notification.link);
    }

    handleClose();
  };

  const handleMarkAllAsRead = async () => {
    await markAllNotificationsAsRead(currentUser.uid);
  };

  const getIcon = (type) => {
    switch (type) {
      case 'order':
        return <AssignmentIcon />;
      case 'chat':
        return <ChatIcon />;
      case 'delivery':
        return <LocalShippingIcon />;
      case 'system':
        return <InfoIcon />;
      default:
        return <InfoIcon />;
    }
  };

  const getIconColor = (type) => {
    switch (type) {
      case 'order':
        return '#667eea';
      case 'chat':
        return '#00bfa5';
      case 'delivery':
        return '#ff9800';
      case 'system':
        return '#9e9e9e';
      default:
        return '#667eea';
    }
  };

  return (
    <>
      <IconButton onClick={handleClick} sx={{ mr: 2 }}>
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          sx: {
            mt: 1.5,
            maxHeight: 500,
            width: 380,
            borderRadius: 2,
            boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          },
        }}
      >
        {/* Header */}
        <Box sx={{ p: 2, pb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={700}>
              Notifications
            </Typography>
            {unreadCount > 0 && (
              <Button size="small" onClick={handleMarkAllAsRead}>
                Mark all as read
              </Button>
            )}
          </Box>
        </Box>

        <Divider />

        {/* Notifications List */}
        <List sx={{ p: 1, maxHeight: 400, overflow: 'auto' }}>
          {notifications.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 5 }}>
              <Typography color="textSecondary">
                No notifications
              </Typography>
            </Box>
          ) : (
            notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                unread={!notification.read}
                onClick={() => handleNotificationClick(notification)}
              >
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      bgcolor: `${getIconColor(notification.type)}15`,
                      color: getIconColor(notification.type),
                    }}
                  >
                    {getIcon(notification.type)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {notification.title}
                      </Typography>
                      {!notification.read && (
                        <CircleIcon sx={{ fontSize: 8, color: '#667eea' }} />
                      )}
                    </Box>
                  }
                  secondary={
                    <>
                      <Typography variant="body2" color="textSecondary">
                        {notification.message}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {dayjs(notification.createdAt?.toDate()).fromNow()}
                      </Typography>
                    </>
                  }
                />
              </NotificationItem>
            ))
          )}
        </List>

        {/* Footer */}
        {notifications.length > 0 && (
          <>
            <Divider />
            <Box sx={{ p: 1 }}>
              <Button
                fullWidth
                onClick={() => {
                  navigate('/notifications');
                  handleClose();
                }}
              >
                View all notifications
              </Button>
            </Box>
          </>
        )}
      </Menu>
    </>
  );
}

export default Notifications;
