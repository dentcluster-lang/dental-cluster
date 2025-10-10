import React, { useState, useEffect } from 'react';
import {
  Container, Grid, Paper, Typography, Box, Card, CardContent,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, TextField, InputAdornment, IconButton, LinearProgress,
  Button
} from '@mui/material';
import { styled } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { subscribeToLabOrders } from '../services/database';
import { auth } from '../services/firebase';
import dayjs from 'dayjs';

// 스타일 컴포넌트
const PageTitle = styled(Typography)({
  fontSize: 32,
  fontWeight: 600,
  color: '#1a1a1a',
  marginBottom: 10
});

const Breadcrumb = styled(Typography)({
  color: '#666',
  marginBottom: 30,
  fontSize: 14
});

const InfoCard = styled(Card)({
  background: 'white',
  borderLeft: '4px solid #0066cc',
  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  height: '100%',
  transition: 'all 0.3s',
  '&:hover': {
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    transform: 'translateY(-2px)'
  }
});

const MetricLabel = styled(Typography)({
  fontSize: 12,
  color: '#666',
  textTransform: 'uppercase',
  letterSpacing: 1,
  marginBottom: 8,
  fontWeight: 500
});

const MetricValue = styled(Typography)({
  fontSize: 32,
  fontWeight: 700,
  color: '#0066cc'
});

const DataTable = styled(Paper)({
  background: 'white',
  borderRadius: 10,
  padding: 25,
  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
});

const SearchBox = styled(TextField)({
  '& .MuiOutlinedInput-root': {
    borderRadius: 6,
    backgroundColor: 'white',
    '&:hover fieldset': {
      borderColor: '#0066cc',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#0066cc',
    },
  }
});

const StatusBadge = styled(Chip)(({ status }) => ({
  fontSize: 12,
  fontWeight: 500,
  ...(status === 'active' && {
    backgroundColor: '#e3f2fd',
    color: '#1976d2'
  }),
  ...(status === 'pending' && {
    backgroundColor: '#fff3e0',
    color: '#f57c00'
  }),
  ...(status === 'completed' && {
    backgroundColor: '#e8f5e9',
    color: '#2e7d32'
  })
}));

function MedicalDashboard() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    todayOrders: 12,
    inProgress: 38,
    pending: 7,
    monthlyCompleted: 156,
    todayGrowth: 12,
    progressGrowth: 0,
    pendingGrowth: -5,
    monthlyGrowth: 8
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToLabOrders((ordersData) => {
      setOrders(ordersData.slice(0, 10)); // 최근 10개만
      calculateStats(ordersData);
    }, auth.currentUser?.uid);

    return () => unsubscribe && unsubscribe();
  }, []);

  const calculateStats = (ordersData) => {
    const today = dayjs().startOf('day');
    const todayOrders = ordersData.filter(order => 
      dayjs(order.createdAt?.toDate()).isAfter(today)
    );
    
    const inProgress = ordersData.filter(order => 
      order.status === 'inProgress' || order.status === 'accepted'
    );
    
    const pending = ordersData.filter(order => order.status === 'pending');
    
    const thisMonth = dayjs().startOf('month');
    const completed = ordersData.filter(order => 
      order.status === 'completed' && 
      dayjs(order.createdAt?.toDate()).isAfter(thisMonth)
    );

    setStats({
      todayOrders: todayOrders.length,
      inProgress: inProgress.length,
      pending: pending.length,
      monthlyCompleted: completed.length,
      todayGrowth: 12,
      progressGrowth: 0,
      pendingGrowth: -5,
      monthlyGrowth: 8
    });
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { label: '대기', type: 'pending' },
      accepted: { label: '접수', type: 'active' },
      inProgress: { label: '진행중', type: 'active' },
      completed: { label: '완료', type: 'completed' }
    };
    return statusMap[status] || { label: status, type: 'pending' };
  };

  const filteredOrders = orders.filter(order =>
    order.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.labName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <PageTitle>대시보드</PageTitle>
      <Breadcrumb>홈 / 대시보드</Breadcrumb>

      {/* 통계 카드 */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <InfoCard>
            <CardContent>
              <MetricLabel>금일 의뢰</MetricLabel>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
                <MetricValue>{stats.todayOrders}</MetricValue>
                <Box sx={{ display: 'flex', alignItems: 'center', color: stats.todayGrowth > 0 ? '#2e7d32' : '#d32f2f' }}>
                  {stats.todayGrowth > 0 ? <TrendingUpIcon fontSize="small" /> : <TrendingDownIcon fontSize="small" />}
                  <Typography variant="body2">{Math.abs(stats.todayGrowth)}%</Typography>
                </Box>
              </Box>
            </CardContent>
          </InfoCard>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <InfoCard>
            <CardContent>
              <MetricLabel>진행 중</MetricLabel>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
                <MetricValue>{stats.inProgress}</MetricValue>
                <Box sx={{ display: 'flex', alignItems: 'center', color: '#ff9800' }}>
                  <Typography variant="body2">→ {stats.progressGrowth}%</Typography>
                </Box>
              </Box>
            </CardContent>
          </InfoCard>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <InfoCard>
            <CardContent>
              <MetricLabel>완료 대기</MetricLabel>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
                <MetricValue>{stats.pending}</MetricValue>
                <Box sx={{ display: 'flex', alignItems: 'center', color: stats.pendingGrowth > 0 ? '#2e7d32' : '#d32f2f' }}>
                  {stats.pendingGrowth > 0 ? <TrendingUpIcon fontSize="small" /> : <TrendingDownIcon fontSize="small" />}
                  <Typography variant="body2">{Math.abs(stats.pendingGrowth)}%</Typography>
                </Box>
              </Box>
            </CardContent>
          </InfoCard>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <InfoCard>
            <CardContent>
              <MetricLabel>이번 달 완료</MetricLabel>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
                <MetricValue>{stats.monthlyCompleted}</MetricValue>
                <Box sx={{ display: 'flex', alignItems: 'center', color: '#2e7d32' }}>
                  <TrendingUpIcon fontSize="small" />
                  <Typography variant="body2">{stats.monthlyGrowth}%</Typography>
                </Box>
              </Box>
            </CardContent>
          </InfoCard>
        </Grid>
      </Grid>

      {/* 최근 의뢰 테이블 */}
      <DataTable>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>최근 의뢰 현황</Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <SearchBox
              size="small"
              placeholder="검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#666' }} />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              variant="text"
              endIcon={<ArrowForwardIcon />}
              onClick={() => window.location.href = '/lab-orders'}
              sx={{ textTransform: 'none' }}
            >
              전체 보기
            </Button>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, color: '#666' }}>의뢰번호</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#666' }}>환자명</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#666' }}>기공소</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#666' }}>보철 종류</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#666' }}>납기일</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#666' }}>진행률</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#666' }}>상태</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.map((order) => {
                const statusInfo = getStatusBadge(order.status);
                const progress = order.status === 'completed' ? 100 : 
                               order.status === 'inProgress' ? 60 :
                               order.status === 'accepted' ? 30 : 10;
                
                return (
                  <TableRow key={order.id} hover sx={{ cursor: 'pointer' }}>
                    <TableCell sx={{ fontWeight: 500 }}>
                      #{order.id?.slice(-6).toUpperCase()}
                    </TableCell>
                    <TableCell>{order.patientName}</TableCell>
                    <TableCell>{order.labName}</TableCell>
                    <TableCell>
                      {order.toothSelections?.[0]?.prostheses?.join(', ') || '-'}
                    </TableCell>
                    <TableCell>
                      {order.deliveryDate ? dayjs(order.deliveryDate).format('YYYY.MM.DD') : '-'}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={progress}
                          sx={{
                            width: 60,
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: '#e0e0e0',
                            '& .MuiLinearProgress-bar': {
                              backgroundColor: '#0066cc',
                              borderRadius: 3
                            }
                          }}
                        />
                        <Typography variant="caption">{progress}%</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={statusInfo.label} status={statusInfo.type} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </DataTable>

      {/* 추가 위젯들 */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              기공소별 진행 현황
            </Typography>
            {['아이반 기공소', '덴탈프로', '마스터 덴탈'].map((lab, index) => (
              <Box key={lab} sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">{lab}</Typography>
                  <Typography variant="body2" color="primary">{12 - index * 3}건</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={(12 - index * 3) * 8}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: '#e0e0e0',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: '#0066cc',
                      borderRadius: 4
                    }
                  }}
                />
              </Box>
            ))}
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              보철물 종류별 현황
            </Typography>
            <Grid container spacing={2}>
              {[
                { name: '크라운', count: 45, color: '#0066cc' },
                { name: '브릿지', count: 28, color: '#00bcd4' },
                { name: '인레이', count: 32, color: '#4caf50' },
                { name: '임플란트', count: 18, color: '#ff9800' }
              ].map((item) => (
                <Grid item xs={6} key={item.name}>
                  <Box sx={{ 
                    p: 2, 
                    borderRadius: 2, 
                    bgcolor: '#f8f9fa',
                    borderLeft: `4px solid ${item.color}`
                  }}>
                    <Typography variant="h4" sx={{ color: item.color, fontWeight: 700 }}>
                      {item.count}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {item.name}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}

export default MedicalDashboard;
