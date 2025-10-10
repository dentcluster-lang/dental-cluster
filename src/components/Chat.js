import React, { useState, useEffect, useRef } from 'react';
import {
  Box, Paper, Typography, TextField, IconButton, List,
  ListItem, ListItemAvatar, ListItemText, Avatar, Divider, Badge,
  Drawer, Fab, Zoom, InputAdornment, Chip, CircularProgress
} from '@mui/material';
import { styled } from '@mui/material/styles';
import SendIcon from '@mui/icons-material/Send';
import ChatIcon from '@mui/icons-material/Chat';
import CloseIcon from '@mui/icons-material/Close';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { auth } from '../services/firebase';
import {
  subscribeToChatRooms,
  subscribeToMessages,
  sendMessage,
  markMessagesAsRead,
  getOrCreateChatRoom
} from '../services/chat';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

// 스타일 컴포넌트
const ChatDrawer = styled(Drawer)({
  '& .MuiDrawer-paper': {
    width: 380,
    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
  },
});

const MessageBubble = styled(Box)(({ theme, isOwn }) => ({
  maxWidth: '70%',
  padding: '10px 14px',
  borderRadius: isOwn ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
  background: isOwn 
    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
    : '#f5f7fa',
  color: isOwn ? 'white' : '#2c3e50',
  wordBreak: 'break-word',
  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
}));

const ChatListItem = styled(ListItem)(({ theme, active }) => ({
  cursor: 'pointer',
  borderRadius: 12,
  marginBottom: 8,
  transition: 'all 0.3s',
  backgroundColor: active ? 'rgba(102, 126, 234, 0.1)' : 'transparent',
  '&:hover': {
    backgroundColor: active ? 'rgba(102, 126, 234, 0.15)' : '#f5f7fa',
  },
}));

const StyledBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    backgroundColor: '#44b700',
    color: '#44b700',
    boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
    '&::after': {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      borderRadius: '50%',
      animation: 'ripple 1.2s infinite ease-in-out',
      border: '1px solid currentColor',
      content: '""',
    },
  },
  '@keyframes ripple': {
    '0%': {
      transform: 'scale(.8)',
      opacity: 1,
    },
    '100%': {
      transform: 'scale(2.4)',
      opacity: 0,
    },
  },
}));

function Chat() {
  const [open, setOpen] = useState(false);
  const [chatRooms, setChatRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const messagesEndRef = useRef(null);
  const currentUser = auth.currentUser;

  // 채팅방 목록 구독
  useEffect(() => {
    if (!currentUser) return;

    const unsubscribe = subscribeToChatRooms(currentUser.uid, (rooms) => {
      setChatRooms(rooms);
      
      // 총 읽지 않은 메시지 수 계산
      const total = rooms.reduce((sum, room) => {
        return sum + (room.unreadCount?.[currentUser.uid] || 0);
      }, 0);
      setUnreadTotal(total);
    });

    return () => unsubscribe && unsubscribe();
  }, [currentUser]);

  // 메시지 구독
  useEffect(() => {
    if (!selectedRoom) return;

    setLoading(true);
    const unsubscribe = subscribeToMessages(selectedRoom.id, (msgs) => {
      setMessages(msgs);
      setLoading(false);
      scrollToBottom();
      
      // 메시지 읽음 처리
      markMessagesAsRead(selectedRoom.id, currentUser.uid);
    });

    return () => unsubscribe && unsubscribe();
  }, [selectedRoom, currentUser]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedRoom) return;

    const messageText = newMessage;
    setNewMessage('');

    await sendMessage(
      selectedRoom.id,
      currentUser.uid,
      messageText,
      currentUser.displayName || 'User'
    );
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return dayjs(date).fromNow();
  };

  const renderChatList = () => (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
        <Typography variant="h6" fontWeight={700}>
          Messages
        </Typography>
      </Box>
      
      <List sx={{ flexGrow: 1, overflow: 'auto', p: 1 }}>
        {chatRooms.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 5 }}>
            <Typography color="textSecondary">No conversations yet</Typography>
          </Box>
        ) : (
          chatRooms.map((room) => (
            <ChatListItem
              key={room.id}
              active={selectedRoom?.id === room.id}
              onClick={() => setSelectedRoom(room)}
            >
              <ListItemAvatar>
                <Badge
                  badgeContent={room.unreadCount?.[currentUser.uid] || 0}
                  color="error"
                  overlap="circular"
                >
                  <Avatar sx={{ bgcolor: '#667eea' }}>
                    {room.labName?.[0] || 'C'}
                  </Avatar>
                </Badge>
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Typography variant="subtitle1" fontWeight={600}>
                    {room.labName || 'Chat'}
                  </Typography>
                }
                secondary={
                  <Box>
                    <Typography variant="body2" color="textSecondary" noWrap>
                      {room.lastMessage || 'Start a conversation'}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {formatTime(room.lastMessageTime)}
                    </Typography>
                  </Box>
                }
              />
            </ChatListItem>
          ))
        )}
      </List>
    </Box>
  );

  const renderMessageArea = () => (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: '1px solid #e0e0e0',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton
              size="small"
              onClick={() => setSelectedRoom(null)}
              sx={{ color: 'white', display: { sm: 'none' } }}
            >
              <CloseIcon />
            </IconButton>
            <StyledBadge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              variant="dot"
            >
              <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                {selectedRoom?.labName?.[0] || 'C'}
              </Avatar>
            </StyledBadge>
            <Box>
              <Typography variant="subtitle1" fontWeight={600}>
                {selectedRoom?.labName || 'Chat'}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                Online
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Messages */}
      <Box sx={{ flexGrow: 1, overflow: 'auto', p: 2, bgcolor: '#fafafa' }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress />
          </Box>
        ) : messages.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 5 }}>
            <Typography color="textSecondary">
              No messages yet. Start the conversation!
            </Typography>
          </Box>
        ) : (
          messages.map((msg, index) => {
            const isOwn = msg.senderId === currentUser?.uid;
            const showDate = index === 0 || 
              dayjs(msg.createdAt?.toDate()).format('YYYY-MM-DD') !== 
              dayjs(messages[index - 1]?.createdAt?.toDate()).format('YYYY-MM-DD');

            return (
              <React.Fragment key={msg.id}>
                {showDate && (
                  <Box sx={{ textAlign: 'center', my: 2 }}>
                    <Chip
                      label={dayjs(msg.createdAt?.toDate()).format('MMM DD, YYYY')}
                      size="small"
                      sx={{ bgcolor: 'white', color: 'textSecondary' }}
                    />
                  </Box>
                )}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: isOwn ? 'flex-end' : 'flex-start',
                    mb: 2,
                  }}
                >
                  {!isOwn && (
                    <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: '#667eea' }}>
                      {msg.senderName?.[0]}
                    </Avatar>
                  )}
                  <Box>
                    <MessageBubble isOwn={isOwn}>
                      <Typography variant="body2">{msg.message}</Typography>
                    </MessageBubble>
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      sx={{ 
                        display: 'block', 
                        mt: 0.5, 
                        textAlign: isOwn ? 'right' : 'left' 
                      }}
                    >
                      {dayjs(msg.createdAt?.toDate()).format('HH:mm')}
                    </Typography>
                  </Box>
                </Box>
              </React.Fragment>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </Box>

      {/* Input */}
      <Box sx={{ p: 2, borderTop: '1px solid #e0e0e0', bgcolor: 'white' }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            variant="outlined"
            size="small"
            multiline
            maxRows={3}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 3,
              },
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton size="small">
                    <AttachFileIcon />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <IconButton
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              '&:hover': {
                background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4291 100%)',
              },
              '&:disabled': {
                background: '#e0e0e0',
                color: '#999',
              },
            }}
          >
            <SendIcon />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Floating Action Button */}
      <Zoom in={!open}>
        <Fab
          color="primary"
          aria-label="chat"
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            boxShadow: '0 8px 24px rgba(102, 126, 234, 0.4)',
          }}
          onClick={() => setOpen(true)}
        >
          <Badge badgeContent={unreadTotal} color="error">
            <ChatIcon />
          </Badge>
        </Fab>
      </Zoom>

      {/* Chat Drawer */}
      <ChatDrawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
      >
        <Box sx={{ height: '100vh', display: 'flex' }}>
          {/* Chat List */}
          <Box
            sx={{
              width: selectedRoom ? { xs: 0, sm: 140 } : 380,
              borderRight: '1px solid #e0e0e0',
              display: selectedRoom ? { xs: 'none', sm: 'block' } : 'block',
            }}
          >
            {renderChatList()}
          </Box>

          {/* Message Area */}
          {selectedRoom && (
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              {renderMessageArea()}
            </Box>
          )}
        </Box>
      </ChatDrawer>
    </>
  );
}

export default Chat;
