import React, { useState, useEffect } from 'react';
import {
  Container, Grid, Paper, Typography, Box, Card, CardContent,
  Button, Chip, LinearProgress, List, ListItem, ListItemText,
  ListItemAvatar, Avatar
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { subscribeToLabOrders } from '../services/database';
import { auth } from '../services/firebase';
import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import dayjs from 'dayjs';

function Dashboard() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [todayOrders, setTodayOrders] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0
  });

  useEffect(() => {
    const unsubscribe = subscribeToLabOrders((ordersData) => {
      setOrders(ordersData);
      
      // 달력 이벤트 생성
      const events = ordersData.map(order => ({
        id: order.id,
        title: order.patientName,
        date: order.deliveryDate ? dayjs(order.deliveryDate).format('YYYY-MM-DD') : null,
        backgroundColor: order.urgentOrder ? '#f44336' : '#2196f3',
        borderColor: order.urgentOrder ? '#d32f2f' : '#1976d2',
        extendedProps: {
          labName: order.labName,
          prosthesisType: order.toothSelections?.[0]?.prosthesisType || '',
          status: order.status
        }
      })).filter(event => event.date);
      
      setCalendarEvents(events);
      
      // 오늘 납품 예정 주문
      const today = dayjs().format('YYYY-MM-DD');
      const todayOrdersList = ordersData.filter(order => 
        dayjs(order.deliveryDate).format('YYYY-MM-DD') === today
      );
      setTodayOrders(todayOrdersList);
      
      // 통계 계산
      const newStats = {
        total: ordersData.length,
        pending: ordersData.filter(o => o.status === 'pending').length,
        inProgress: ordersData.filter(o => o.status === 'inProgress').length,
        completed: ordersData.filter(o => o.status === 'completed').length
      };
      setStats(newStats);
    }, auth.currentUser?.uid);

    return () => unsubscribe && unsubscribe();
  }, []);

  const StatCard = ({ title, value, color, percentage }) => (
    <Card elevation={0} sx={{ height: '100%', border: '1px solid #e0e0e0' }}>
      <CardContent>
        <Typography color="textSecondary" gutterBottom variant="body2">
          {title}
        </Typography>
        <Typography variant="h3" sx={{ color, mb: 1 }}>
          {value}
        </Typography>
        {percentage && (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <LinearProgress 
              variant="determinate" 
              value={percentage} 
              sx={{ flexGrow: 1, mr: 1, height: 6, borderRadius: 3 }}
            />
            <Typography variant="body2" color="textSecondary">
              {percentage}%
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Container maxWidth="xl" sx={{ mt: 2 }}>
      {/* 헤더 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
            대시보드
          </Typography>
          <Typography variant="body1" color="textSecondary">
            {dayjs().format('YYYY년 MM월 DD일 dddd')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/lab-order')}
          sx={{ 
            bgcolor: '#1a237e',
            '&:hover': { bgcolor: '#283593' }
          }}
        >
          새 의뢰서 작성
        </Button>
      </Box>

      {/* 통계 카드 */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="전체 의뢰" 
            value={stats.total} 
            color="#1a237e"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="대기중" 
            value={stats.pending} 
            color="#ff9800"
            percentage={stats.total ? Math.round(stats.pending / stats.total * 100) : 0}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="제작중" 
            value={stats.inProgress} 
            color="#2196f3"
            percentage={stats.total ? Math.round(stats.inProgress / stats.total * 100) : 0}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="완료" 
            value={stats.completed} 
            color="#4caf50"
            percentage={stats.total ? Math.round(stats.completed / stats.total * 100) : 0}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* 달력 */}
        <Grid item xs={12} lg={8}>
          <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0' }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
              납품 일정
            </Typography>
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              locale="ko"
              height="auto"
              events={calendarEvents}
              eventClick={(info) => {
                navigate(`/lab-order/${info.event.id}`);
              }}
              eventContent={(eventInfo) => (
                <Box sx={{ p: 0.5, overflow: 'hidden' }}>
                  <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                    {eventInfo.event.title}
                  </Typography>
                  {eventInfo.event.extendedProps.prosthesisType && (
                    <Typography variant="caption" display="block" sx={{ fontSize: '0.65rem' }}>
                      {eventInfo.event.extendedProps.prosthesisType}
                    </Typography>
                  )}
                </Box>
              )}
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,dayGridWeek'
              }}
              buttonText={{
                today: '오늘',
                month: '월',
                week: '주'
              }}
            />
          </Paper>
        </Grid>

        {/* 오늘의 일정 */}
        <Grid item xs={12} lg={4}>
          <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0', height: '100%' }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
              오늘 납품 예정
            </Typography>
            {todayOrders.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 5 }}>
                <Typography color="textSecondary">
                  오늘 납품 예정인 주문이 없습니다
                </Typography>
              </Box>
            ) : (
              <List>
                {todayOrders.map((order) => (
                  <ListItem 
                    key={order.id}
                    sx={{ 
                      bgcolor: '#f5f7fa', 
                      mb: 1, 
                      borderRadius: 2,
                      cursor: 'pointer',
                      '&:hover': { bgcolor: '#e8eaf6' }
                    }}
                    onClick={() => navigate(`/lab-order/${order.id}`)}
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: order.urgentOrder ? '#f44336' : '#2196f3' }}>
                        <PersonIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={order.patientName}
                      secondary={
                        <>
                          <Typography component="span" variant="body2">
                            {order.labName}
                          </Typography>
                          <br />
                          <Typography component="span" variant="caption" color="textSecondary">
                            <AccessTimeIcon sx={{ fontSize: 12, mr: 0.5 }} />
                            {dayjs(order.deliveryDate).format('HH:mm')}
                          </Typography>
                        </>
                      }
                    />
                    {order.urgentOrder && (
                      <Chip label="긴급" size="small" color="error" />
                    )}
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

export default Dashboard;
