import React, { useState, useEffect, useRef } from 'react';
import {
  Container, Paper, Grid, TextField, Typography, Button, Box,
  FormControl, InputLabel, Select, MenuItem, Divider, Alert,
  Autocomplete, Stepper, Step, StepLabel, Card, CardContent,
  FormControlLabel, Checkbox, Chip, IconButton, InputAdornment
} from '@mui/material';
import { LocalizationProvider, DateTimePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import SaveIcon from '@mui/icons-material/Save';
import SendIcon from '@mui/icons-material/Send';
import PrintIcon from '@mui/icons-material/Print';
import SearchIcon from '@mui/icons-material/Search';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useReactToPrint } from 'react-to-print';
import ModernToothChart from './ModernToothChart';
import { createLabOrder, getLabs, searchPatient, getLabInfo } from '../../services/database';
import { createNotification } from '../../services/chat';
import { auth, db } from '../../services/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

function ModernLabOrderForm() {
  const navigate = useNavigate();
  const printRef = useRef();
  const [activeStep, setActiveStep] = useState(0);
  const [labs, setLabs] = useState([]);
  const [patients, setPatients] = useState([]);
  const [clinicInfo, setClinicInfo] = useState(null);
  const [toothSelections, setToothSelections] = useState([]);
  const [saveStatus, setSaveStatus] = useState({ show: false, type: '', message: '' });
  
  const [formData, setFormData] = useState({
    // 자동 완성될 정보
    clinicName: '',
    clinicPhone: '',
    doctorName: '',
    labName: '',
    labId: '',
    labPhone: '',
    labAddress: '',
    
    // 환자 정보
    patientName: '',
    patientBirth: '',
    patientGender: '',
    chartNumber: '',
    patientPhone: '',
    
    // 보철물 정보
    additionalProsthesis: [],
    material: '',
    shade: '',
    
    // 납품 정보
    deliveryDate: dayjs().add(7, 'day'),
    urgentOrder: false,
    
    // 추가 정보
    specialNotes: '',
    isRemake: false,
    remakeReason: ''
  });

  const steps = ['업체 선택', '환자 정보', '치아 선택', '보철물 정보', '확인'];

  useEffect(() => {
    // 치과 정보 자동 로드
    loadClinicInfo();
    // 기공소 목록 로드
    loadLabs();
  }, []);

  const loadClinicInfo = async () => {
    if (auth.currentUser) {
      const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setClinicInfo(data);
        setFormData(prev => ({
          ...prev,
          clinicName: data.name || '',
          clinicPhone: data.phone || '',
          doctorName: data.doctorName || data.name || ''
        }));
      }
    }
  };

  const loadLabs = async () => {
    const result = await getLabs();
    if (result.success) {
      setLabs(result.labs);
    }
  };

  const handleLabSelect = async (lab) => {
    if (lab) {
      setFormData(prev => ({
        ...prev,
        labId: lab.id,
        labName: lab.name,
        labPhone: lab.phone || '',
        labAddress: lab.address || ''
      }));
    }
  };

  const handlePatientSearch = async (searchTerm) => {
    if (searchTerm.length >= 2) {
      const result = await searchPatient(searchTerm);
      if (result.success) {
        setPatients(result.patients);
      }
    }
  };

  const handlePatientSelect = (patient) => {
    if (patient) {
      setFormData(prev => ({
        ...prev,
        patientName: patient.name,
        patientBirth: patient.birth || '',
        patientGender: patient.gender || '',
        chartNumber: patient.chartNumber || '',
        patientPhone: patient.phone || ''
      }));
    }
  };

  const handleSave = async () => {
    try {
      const orderData = {
        ...formData,
        toothSelections,
        clinicId: auth.currentUser?.uid,
        deliveryDate: formData.deliveryDate.toISOString(),
        status: 'pending'
      };

      const result = await createLabOrder(orderData);
      
      if (result.success) {
        // 기공소에게 알림 전송
        if (formData.labId) {
          await createNotification(formData.labId, {
            title: 'New Lab Order',
            message: `New order from ${formData.clinicName} for patient ${formData.patientName}`,
            type: 'order',
            link: `/lab-order/${result.orderId}`
          });
        }
        
        setSaveStatus({ 
          show: true, 
          type: 'success', 
          message: '의뢰서가 저장되었습니다!' 
        });
        
        setTimeout(() => {
          navigate('/dashboard');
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

  const prosthesisOptions = [
    '임플란트', '크라운', '인레이', '온레이', '브릿지',
    '덴쳐', '파셜덴쳐', '교정장치', '스플린트', '임시크라운'
  ];

  const materials = [
    '지르코니아', 'PFM', 'Gold', 'E-max', 
    'Composite', 'Temp', 'Metal', 'Hybrid'
  ];

  const shades = [
    'A1', 'A2', 'A3', 'A3.5', 'A4',
    'B1', 'B2', 'B3', 'B4',
    'C1', 'C2', 'C3', 'C4',
    'D2', 'D3', 'D4'
  ];

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Autocomplete
                options={labs}
                getOptionLabel={(option) => option.name || ''}
                onChange={(e, value) => handleLabSelect(value)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="기공소 선택"
                    variant="outlined"
                    fullWidth
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} />,
                    }}
                  />
                )}
              />
            </Grid>
            {formData.labName && (
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {formData.labName}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      전화: {formData.labPhone}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      주소: {formData.labAddress}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Autocomplete
                freeSolo
                options={patients}
                getOptionLabel={(option) => 
                  typeof option === 'string' ? option : `${option.name} (${option.chartNumber})`
                }
                onInputChange={(e, value) => {
                  setFormData(prev => ({ ...prev, patientName: value }));
                  handlePatientSearch(value);
                }}
                onChange={(e, value) => {
                  if (typeof value === 'object') {
                    handlePatientSelect(value);
                  }
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="환자명 또는 차트번호"
                    variant="outlined"
                    fullWidth
                    required
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="차트 번호"
                value={formData.chartNumber}
                onChange={(e) => setFormData({...formData, chartNumber: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="생년월일"
                type="date"
                value={formData.patientBirth}
                onChange={(e) => setFormData({...formData, patientBirth: e.target.value})}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>성별</InputLabel>
                <Select
                  value={formData.patientGender}
                  onChange={(e) => setFormData({...formData, patientGender: e.target.value})}
                  label="성별"
                >
                  <MenuItem value="male">남성</MenuItem>
                  <MenuItem value="female">여성</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
                <DateTimePicker
                  label="납품 요청일"
                  value={formData.deliveryDate}
                  onChange={(newValue) => setFormData({...formData, deliveryDate: newValue})}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <ModernToothChart
            selections={toothSelections}
            onUpdate={setToothSelections}
          />
        );

      case 3:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                추가 보철물 선택 (중복 가능)
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {prosthesisOptions.map(option => (
                  <Chip
                    key={option}
                    label={option}
                    onClick={() => {
                      const current = formData.additionalProsthesis;
                      if (current.includes(option)) {
                        setFormData({
                          ...formData,
                          additionalProsthesis: current.filter(p => p !== option)
                        });
                      } else {
                        setFormData({
                          ...formData,
                          additionalProsthesis: [...current, option]
                        });
                      }
                    }}
                    color={formData.additionalProsthesis.includes(option) ? 'primary' : 'default'}
                    variant={formData.additionalProsthesis.includes(option) ? 'filled' : 'outlined'}
                  />
                ))}
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>재료</InputLabel>
                <Select
                  value={formData.material}
                  onChange={(e) => setFormData({...formData, material: e.target.value})}
                  label="재료"
                >
                  {materials.map(material => (
                    <MenuItem key={material} value={material}>{material}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Shade</InputLabel>
                <Select
                  value={formData.shade}
                  onChange={(e) => setFormData({...formData, shade: e.target.value})}
                  label="Shade"
                >
                  {shades.map(shade => (
                    <MenuItem key={shade} value={shade}>{shade}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.isRemake}
                    onChange={(e) => setFormData({...formData, isRemake: e.target.checked})}
                  />
                }
                label="리메이크"
              />
              {formData.isRemake && (
                <TextField
                  fullWidth
                  label="리메이크 사유"
                  value={formData.remakeReason}
                  onChange={(e) => setFormData({...formData, remakeReason: e.target.value})}
                  sx={{ mt: 2 }}
                  multiline
                  rows={2}
                />
              )}
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="특이사항"
                value={formData.specialNotes}
                onChange={(e) => setFormData({...formData, specialNotes: e.target.value})}
                multiline
                rows={3}
                placeholder="제작 시 참고사항을 입력해주세요..."
              />
            </Grid>
            
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.urgentOrder}
                    onChange={(e) => setFormData({...formData, urgentOrder: e.target.checked})}
                    color="error"
                  />
                }
                label={
                  <Typography color={formData.urgentOrder ? 'error' : 'textPrimary'}>
                    긴급 제작
                  </Typography>
                }
              />
            </Grid>
          </Grid>
        );

      case 4:
        return (
          <Box>
            <Alert severity="info" sx={{ mb: 3 }}>
              의뢰서 내용을 확인하고 전송해주세요.
            </Alert>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle2" color="textSecondary">
                      기공소
                    </Typography>
                    <Typography variant="h6">
                      {formData.labName}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle2" color="textSecondary">
                      환자
                    </Typography>
                    <Typography variant="h6">
                      {formData.patientName} ({formData.chartNumber})
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                      선택된 치아
                    </Typography>
                    {toothSelections.map((sel, idx) => (
                      <Chip
                        key={idx}
                        label={`${sel.prosthesisType} - #${sel.teeth.join(', ')}`}
                        sx={{ mr: 1, mb: 1 }}
                      />
                    ))}
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12}>
                <Card variant="outlined" sx={{ bgcolor: formData.urgentOrder ? '#ffebee' : 'transparent' }}>
                  <CardContent>
                    <Typography variant="subtitle2" color="textSecondary">
                      납품 요청일
                    </Typography>
                    <Typography variant="h6" color={formData.urgentOrder ? 'error' : 'textPrimary'}>
                      {dayjs(formData.deliveryDate).format('YYYY년 MM월 DD일 HH:mm')}
                      {formData.urgentOrder && ' (긴급)'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: '1px solid #e0e0e0' }}>
        <Typography variant="h4" gutterBottom align="center" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
          기공 의뢰서 작성
        </Typography>
        
        {saveStatus.show && (
          <Alert 
            severity={saveStatus.type} 
            sx={{ mb: 3 }}
            onClose={() => setSaveStatus({ show: false, type: '', message: '' })}
          >
            {saveStatus.message}
          </Alert>
        )}
        
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        
        <Box sx={{ minHeight: 400 }}>
          {getStepContent(activeStep)}
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            disabled={activeStep === 0}
            onClick={() => setActiveStep(prev => prev - 1)}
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
                  sx={{ bgcolor: '#1a237e' }}
                >
                  기공소 전송
                </Button>
              </>
            ) : (
              <Button
                variant="contained"
                onClick={() => setActiveStep(prev => prev + 1)}
                sx={{ bgcolor: '#1a237e' }}
              >
                다음
              </Button>
            )}
          </Box>
        </Box>
      </Paper>
      
      <Box sx={{ display: 'none' }}>
        <Box ref={printRef}>
          {/* 인쇄용 뷰 */}
        </Box>
      </Box>
    </Container>
  );
}

export default ModernLabOrderForm;
