import React, { useState, useEffect, useRef } from 'react';
import {
  Container, Paper, Grid, TextField, Typography, Button, Box,
  FormControl, InputLabel, Select, MenuItem, Divider, Alert,
  Stepper, Step, StepLabel, Chip, FormControlLabel, Checkbox
} from '@mui/material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import SaveIcon from '@mui/icons-material/Save';
import SendIcon from '@mui/icons-material/Send';
import PrintIcon from '@mui/icons-material/Print';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useReactToPrint } from 'react-to-print';
import EasyToothChart from './EasyToothChart';
import { createLabOrder, getLabs } from '../../services/database';
import { createNotification } from '../../services/chat';
import { auth, db } from '../../services/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

const StepContainer = ({ children }) => (
  <Box sx={{ 
    minHeight: 450,
    maxHeight: 450,
    overflowY: 'auto',
    overflowX: 'hidden',
    px: 2,
    py: 3
  }}>
    {children}
  </Box>
);

function StableLabOrderForm() {
  const navigate = useNavigate();
  const printRef = useRef();
  const [activeStep, setActiveStep] = useState(0);
  const [labs, setLabs] = useState([]);
  const [toothSelections, setToothSelections] = useState([]);
  const [saveStatus, setSaveStatus] = useState({ show: false, type: '', message: '' });
  
  const [formData, setFormData] = useState({
    labId: '',
    labName: '',
    labPhone: '',
    patientName: '',
    patientBirth: '',
    patientGender: '남성',
    chartNumber: '',
    shade: 'A2',
    deliveryDate: dayjs().add(7, 'day'),
    urgentOrder: false,
    specialNotes: '',
    isRemake: false,
    remakeReason: ''
  });

  const steps = ['기공소 선택', '환자 정보', '치아 선택', '상세 정보', '확인'];

  useEffect(() => {
    loadLabs();
    loadClinicInfo();
  }, []);

  const loadLabs = async () => {
    setLabs([
      { id: '1', name: '아이반 치과기공소', phone: '02-1234-5678', address: '서울시 강남구' },
      { id: '2', name: '덴탈프로 기공소', phone: '02-2345-6789', address: '서울시 서초구' },
      { id: '3', name: '마스터 덴탈', phone: '02-3456-7890', address: '서울시 송파구' },
    ]);
  };

  const loadClinicInfo = async () => {
    if (auth.currentUser) {
      try {
        const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
        }
      } catch (error) {
        console.error('Error loading clinic info:', error);
      }
    }
  };

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep(activeStep + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  };

  const handleSave = async () => {
    try {
      const orderData = {
        ...formData,
        toothSelections,
        clinicId: auth.currentUser?.uid,
        deliveryDate: formData.deliveryDate.toISOString(),
        status: 'pending',
        createdAt: new Date()
      };

      const result = await createLabOrder(orderData);
      
      if (result.success) {
        setSaveStatus({ 
          show: true, 
          type: 'success', 
          message: '의뢰서가 성공적으로 저장되었습니다!' 
        });
        
        setTimeout(() => {
          navigate('/lab-orders');
        }, 2000);
      }
    } catch (error) {
      setSaveStatus({ 
        show: true, 
        type: 'error', 
        message: '저장 중 오류가 발생했습니다.' 
      });
    }
  };

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: `기공의뢰서_${formData.patientName}_${dayjs().format('YYYYMMDD')}`
  });

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                기공소를 선택하세요
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>기공소</InputLabel>
                <Select
                  value={formData.labId}
                  onChange={(e) => {
                    const lab = labs.find(l => l.id === e.target.value);
                    if (lab) {
                      setFormData({
                        ...formData,
                        labId: lab.id,
                        labName: lab.name,
                        labPhone: lab.phone
                      });
                    }
                  }}
                  label="기공소"
                >
                  {labs.map(lab => (
                    <MenuItem key={lab.id} value={lab.id}>
                      {lab.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            {formData.labId && (
              <Grid item xs={12}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    선택된 기공소 정보
                  </Typography>
                  <Typography variant="body2">기공소명: {formData.labName}</Typography>
                  <Typography variant="body2">연락처: {formData.labPhone}</Typography>
                </Paper>
              </Grid>
            )}
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                환자 정보 입력
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="환자명"
                value={formData.patientName}
                onChange={(e) => setFormData({...formData, patientName: e.target.value})}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="차트 번호"
                value={formData.chartNumber}
                onChange={(e) => setFormData({...formData, chartNumber: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="생년월일"
                type="date"
                value={formData.patientBirth}
                onChange={(e) => setFormData({...formData, patientBirth: e.target.value})}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>성별</InputLabel>
                <Select
                  value={formData.patientGender}
                  onChange={(e) => setFormData({...formData, patientGender: e.target.value})}
                  label="성별"
                >
                  <MenuItem value="남성">남성</MenuItem>
                  <MenuItem value="여성">여성</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Box>
            <EasyToothChart
              selections={toothSelections}
              onUpdate={setToothSelections}
            />
          </Box>
        );

      case 3:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                보철물 상세 정보
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Shade</InputLabel>
                <Select
                  value={formData.shade}
                  onChange={(e) => setFormData({...formData, shade: e.target.value})}
                  label="Shade"
                >
                  {['A1', 'A2', 'A3', 'A3.5', 'A4', 'B1', 'B2', 'B3', 'B4'].map(shade => (
                    <MenuItem key={shade} value={shade}>{shade}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
                <DatePicker
                  label="납품 예정일"
                  value={formData.deliveryDate}
                  onChange={(newValue) => setFormData({...formData, deliveryDate: newValue})}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
            
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.urgentOrder}
                      onChange={(e) => setFormData({...formData, urgentOrder: e.target.checked})}
                      color="error"
                    />
                  }
                  label="긴급 제작"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.isRemake}
                      onChange={(e) => setFormData({...formData, isRemake: e.target.checked})}
                    />
                  }
                  label="리메이크"
                />
              </Box>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="특이사항"
                value={formData.specialNotes}
                onChange={(e) => setFormData({...formData, specialNotes: e.target.value})}
                multiline
                rows={3}
              />
            </Grid>
            
            {formData.isRemake && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="리메이크 사유"
                  value={formData.remakeReason}
                  onChange={(e) => setFormData({...formData, remakeReason: e.target.value})}
                  multiline
                  rows={2}
                />
              </Grid>
            )}
          </Grid>
        );

      case 4:
        return (
          <Box>
            <Typography variant="subtitle1" gutterBottom fontWeight={600}>
              의뢰서 최종 확인
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    기공소 정보
                  </Typography>
                  <Typography variant="body2">{formData.labName}</Typography>
                  <Typography variant="body2">{formData.labPhone}</Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    환자 정보
                  </Typography>
                  <Typography variant="body2">성명: {formData.patientName}</Typography>
                  <Typography variant="body2">차트: {formData.chartNumber}</Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    선택된 치아 및 보철물
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                    {toothSelections.map((sel, idx) => (
                      <Chip
                        key={idx}
                        label={
                          sel.isBridge ? 
                          `브릿지: ${sel.teeth.join(', ')} - ${sel.prostheses?.join('+')} (${sel.materials?.join('+')})` :
                          `치아: ${sel.teeth.join(', ')} - ${sel.prostheses?.join('+')} (${sel.materials?.join('+')})`
                        }
                        size="small"
                        color={sel.isBridge ? "warning" : "primary"}
                      />
                    ))}
                  </Box>
                </Paper>
              </Grid>
              
              <Grid item xs={12}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    상세 정보
                  </Typography>
                  <Grid container spacing={1}>
                    <Grid item xs={6}>
                      <Typography variant="body2">Shade: {formData.shade}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2">
                        납품일: {dayjs(formData.deliveryDate).format('YYYY년 MM월 DD일')}
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      {formData.urgentOrder && (
                        <Chip label="긴급" size="small" color="error" />
                      )}
                      {formData.isRemake && (
                        <Chip label="리메이크" size="small" color="warning" sx={{ ml: 1 }} />
                      )}
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        );

      default:
        return null;
    }
  };

  const isStepValid = () => {
    switch (activeStep) {
      case 0: return !!formData.labId;
      case 1: return !!formData.patientName;
      case 2: return toothSelections.length > 0;
      case 3: return true;
      case 4: return true;
      default: return false;
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Paper elevation={1} sx={{ p: 3, borderRadius: 2 }}>
        <Typography variant="h5" gutterBottom align="center" sx={{ fontWeight: 600, mb: 3 }}>
          기공 의뢰서
        </Typography>
        
        {saveStatus.show && (
          <Alert 
            severity={saveStatus.type} 
            sx={{ mb: 2 }}
            onClose={() => setSaveStatus({ show: false, type: '', message: '' })}
          >
            {saveStatus.message}
          </Alert>
        )}
        
        <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        
        <StepContainer>
          {getStepContent(activeStep)}
        </StepContainer>
        
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          pt: 3,
          borderTop: '1px solid #e0e0e0'
        }}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
            startIcon={<ArrowBackIcon />}
          >
            이전
          </Button>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            {activeStep === steps.length - 1 ? (
              <>
                <Button
                  variant="outlined"
                  startIcon={<PrintIcon />}
                  onClick={handlePrint}
                >
                  인쇄
                </Button>
                <Button
                  variant="contained"
                  startIcon={<SendIcon />}
                  onClick={handleSave}
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  }}
                >
                  기공소 전송
                </Button>
              </>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
                endIcon={<ArrowForwardIcon />}
                disabled={!isStepValid()}
                sx={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                }}
              >
                다음
              </Button>
            )}
          </Box>
        </Box>
      </Paper>
      
      <Box sx={{ display: 'none' }}>
        <Box ref={printRef}>
        </Box>
      </Box>
    </Container>
  );
}

export default StableLabOrderForm;
