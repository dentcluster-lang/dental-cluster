import React, { useState, useEffect } from 'react';
import {
  Container, Paper, Typography, Box, Grid, Stepper, Step, StepLabel,
  StepContent, Card, CardContent, Chip, TextField, InputAdornment,
  IconButton, Button, Dialog, DialogTitle, DialogContent, DialogActions, 
  Avatar, Divider, LinearProgress
} from '@mui/material';
import { styled } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import BuildIcon from '@mui/icons-material/Build';
import AssignmentIcon from '@mui/icons-material/Assignment';
import MessageIcon from '@mui/icons-material/Message';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { subscribeToLabOrders, updateOrderStatus } from '../services/database';
import { auth } from '../services/firebase';
import dayjs from 'dayjs';

// 상태별 색상 정의
const statusConfig = {
  pending: { label: '접수 대기', color: '#ff9800', icon: <AssignmentIcon /> },
  accepted: { label: '접수 완료', color: '#2196f3', icon: <CheckCircleIcon /> },
  inProgress: { label: '제작 중', color: '#9c27b0', icon: <BuildIcon /> },
  qualityCheck: { label: '품질 검사', color: '#00bcd4', icon: <CheckCircleIcon /> },
  shipping: { label: '배송 중', color: '#ff5722', icon: <LocalShippingIcon /> },
  completed: { label: '완료', color: '#4caf50', icon: <CheckCircleIcon /> }
};

const StatusCard = styled(Card)(({ theme }) => ({
  borderLeft: `4px solid #0066cc`,
  marginBottom: theme.spacing(2),
  transition: 'all 0.3s',
  cursor: 'pointer',
  '&:hover': {
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    transform: 'translateY(-2px)'
  }
}));

function Tracking() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [messageDialog, setMessageDialog] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToLabOrders((ordersData) => {
      // 진행 중인 주문만 필터링
      const activeOrders = ordersData.filter(order => 
        order.status !== 'completed' && order.status !== 'cancelled'
      );
      setOrders(activeOrders);
      setFilteredOrders(activeOrders);
    }, auth.currentUser?.uid);

    return () => unsubscribe && unsubscribe();
  }, []);

  useEffect(() => {
    const filtered = orders.filter(order =>
      order.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.chartNumber?.includes(searchTerm) ||
      order.labName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredOrders(filtered);
  }, [searchTerm, orders]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    await updateOrderStatus(orderId, newStatus);
  };

  const getProgressPercentage = (status) => {
    const statusOrder = ['pending', 'accepted', 'inProgress', 'qualityCheck', 'shipping', 'completed'];
    const index = statusOrder.indexOf(status);
    return ((index + 1) / statusOrder.length) * 100;
  };

  const handleOrderClick = (order) => {
    setSelectedOrder(order);
    setDialogOpen(true);
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: 700,
            color: '#1a1a1a'
          }}
        >
          진행 현황
        </Typography>
        <Chip 
          label={`진행 중: ${filteredOrders.length}건`}
          color="primary"
          sx={{ fontSize: '1rem', py: 2, px: 1 }}
        />
      </Box>

      {/* 검색 바 */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <TextField
          fullWidth
          placeholder="환자명, 차트번호, 기공소명으로 검색..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton>
                  <FilterListIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      {/* 주문 목록 */}
      <Grid container spacing={3}>
        {filteredOrders.map((order) => {
          const progress = getProgressPercentage(order.status);
          const currentStatus = statusConfig[order.status] || statusConfig.pending;
          
          return (
            <Grid item xs={12} md={6} lg={4} key={order.id}>
              <StatusCard onClick={() => handleOrderClick(order)}>
                <CardContent>
                  {/* 헤더 */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" fontWeight={600}>
                        {order.patientName}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        #{order.chartNumber} | {order.labName}
                      </Typography>
                    </Box>
                    <Chip
                      label={currentStatus.label}
                      size="small"
                      sx={{ 
                        bgcolor: currentStatus.color,
                        color: 'white'
                      }}
                    />
                  </Box>

                  {/* 진행률 바 */}
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="textSecondary">
                        진행률
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {Math.round(progress)}%
                      </Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={progress}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: '#e0e0e0',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: currentStatus.color,
                          borderRadius: 4
                        }
                      }}
                    />
                  </Box>

                  {/* 상세 정보 */}
                  <Grid container spacing={1}>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="textSecondary">
                        접수일
                      </Typography>
                      <Typography variant="body2">
                        {order.createdAt ? dayjs(order.createdAt.toDate ? order.createdAt.toDate() : order.createdAt).format('MM/DD') : '-'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="textSecondary">
                        납품 예정일
                      </Typography>
                      <Typography variant="body2" color={order.urgentOrder ? 'error' : 'textPrimary'}>
                        {order.deliveryDate ? dayjs(order.deliveryDate).format('MM/DD') : '-'}
                        {order.urgentOrder && ' (긴급)'}
                      </Typography>
                    </Grid>
                  </Grid>

                  {/* 보철물 정보 */}
                  <Box sx={{ mt: 2 }}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {order.toothSelections?.slice(0, 2).map((sel, idx) => (
                        <Chip
                          key={idx}
                          label={`#${sel.teeth?.join(',') || ''}`}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                      {order.toothSelections?.length > 2 && (
                        <Chip
                          label={`+${order.toothSelections.length - 2}`}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </Box>
                </CardContent>
              </StatusCard>
            </Grid>
          );
        })}
      </Grid>

      {/* 주문이 없을 때 */}
      {filteredOrders.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="textSecondary">
            진행 중인 주문이 없습니다
          </Typography>
        </Box>
      )}

      {/* 상세 다이얼로그 */}
      <Dialog 
        open={dialogOpen} 
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">주문 상세 정보</Typography>
            {selectedOrder && (
              <Chip
                label={statusConfig[selectedOrder.status]?.label || '대기'}
                sx={{ 
                  bgcolor: statusConfig[selectedOrder.status]?.color || '#666',
                  color: 'white'
                }}
              />
            )}
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedOrder && (
            <>
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  환자 정보
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">이름</Typography>
                    <Typography variant="body1">{selectedOrder.patientName}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">차트번호</Typography>
                    <Typography variant="body1">{selectedOrder.chartNumber}</Typography>
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  진행 상황
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Stepper activeStep={['pending', 'accepted', 'inProgress', 'qualityCheck', 'shipping', 'completed'].indexOf(selectedOrder.status)} orientation="vertical">
                    {Object.entries(statusConfig).map(([key, config]) => (
                      <Step key={key}>
                        <StepLabel>{config.label}</StepLabel>
                        <StepContent>
                          <Typography variant="body2">
                            {key === selectedOrder.status ? '현재 진행 중' : ''}
                          </Typography>
                        </StepContent>
                      </Step>
                    ))}
                  </Stepper>
                </Box>
              </Box>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button 
            startIcon={<MessageIcon />}
            onClick={() => setMessageDialog(true)}
          >
            메시지 보내기
          </Button>
          <Button onClick={() => setDialogOpen(false)} variant="contained">
            닫기
          </Button>
        </DialogActions>
      </Dialog>

      {/* 메시지 다이얼로그 */}
      <Dialog
        open={messageDialog}
        onClose={() => setMessageDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>기공소에 메시지 보내기</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={4}
            placeholder="메시지를 입력하세요..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMessageDialog(false)}>취소</Button>
          <Button variant="contained" onClick={() => {
            setMessageDialog(false);
            setMessage('');
          }}>
            전송
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Tracking;
