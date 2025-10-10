import React, { useState } from 'react';
import {
  Box, Paper, Typography, Chip, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, IconButton,
  FormGroup, FormControlLabel, Checkbox, Tabs, Tab,
  Divider, Grid, FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import { styled } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SettingsIcon from '@mui/icons-material/Settings';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';

// 치아 버튼 스타일
const ToothBox = styled(Box)(({ theme, selected, isBridge }) => ({
  width: 36,
  height: 42,
  border: '2px solid #ddd',
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  fontSize: '13px',
  fontWeight: 'bold',
  transition: 'all 0.2s',
  userSelect: 'none',
  position: 'relative',
  backgroundColor: isBridge ? '#ffb74d' : selected ? '#667eea' : 'white',
  color: isBridge ? 'white' : selected ? 'white' : '#666',
  borderColor: isBridge ? '#ff9800' : selected ? '#667eea' : '#ddd',
  
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    borderColor: '#667eea',
  },
  '&:active': {
    transform: 'translateY(0)',
  }
}));

function ImprovedToothChart({ selections = [], onUpdate }) {
  // 상태 관리
  const [selectedTeeth, setSelectedTeeth] = useState([]);
  const [selectedProstheses, setSelectedProstheses] = useState([]);
  const [selectedMaterials, setSelectedMaterials] = useState([]);
  const [optionsDialogOpen, setOptionsDialogOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [customInput, setCustomInput] = useState('');
  const [savedSelections, setSavedSelections] = useState([]);
  const [bridgeMode, setBridgeMode] = useState(false);
  const [bridgeStart, setBridgeStart] = useState(null);
  const [bridges, setBridges] = useState([]);

  // 커스터마이징 가능한 옵션들
  const [prosthesisTypes, setProsthesisTypes] = useState([
    '크라운', '임플란트', '인레이', '온레이', 
    '덴쳐', '파셜덴쳐', '교정장치', '스플린트'
  ]);
  
  const [materials, setMaterials] = useState([
    '지르코니아', 'PFM', '골드', 'E-max', 
    '컴포지트', '템포러리', '메탈', '하이브리드', '레진'
  ]);

  // FDI 치아 번호 시스템
  const upperRight = [18, 17, 16, 15, 14, 13, 12, 11];
  const upperLeft = [21, 22, 23, 24, 25, 26, 27, 28];
  const lowerRight = [48, 47, 46, 45, 44, 43, 42, 41];
  const lowerLeft = [31, 32, 33, 34, 35, 36, 37, 38];

  // 치아 선택 핸들러
  const handleToothClick = (toothNumber) => {
    if (bridgeMode) {
      // 브릿지 모드
      if (!bridgeStart) {
        setBridgeStart(toothNumber);
      } else {
        const allTeeth = [...upperRight, ...upperLeft, ...lowerRight, ...lowerLeft];
        const startIdx = allTeeth.indexOf(bridgeStart);
        const endIdx = allTeeth.indexOf(toothNumber);
        
        if (startIdx !== -1 && endIdx !== -1) {
          const minIdx = Math.min(startIdx, endIdx);
          const maxIdx = Math.max(startIdx, endIdx);
          
          if (maxIdx - minIdx <= 5) {
            const bridgeTeeth = allTeeth.slice(minIdx, maxIdx + 1);
            setBridges(prev => [...prev, {
              id: Date.now(),
              teeth: bridgeTeeth,
              type: 'bridge'
            }]);
          }
        }
        setBridgeStart(null);
        setBridgeMode(false);
      }
    } else {
      // 일반 선택 모드
      setSelectedTeeth(prev => {
        if (prev.includes(toothNumber)) {
          return prev.filter(t => t !== toothNumber);
        } else {
          return [...prev, toothNumber];
        }
      });
    }
  };

  // 보철물 선택 핸들러
  const handleProsthesisChange = (prosthesis) => {
    setSelectedProstheses(prev => {
      if (prev.includes(prosthesis)) {
        return prev.filter(p => p !== prosthesis);
      } else {
        return [...prev, prosthesis];
      }
    });
  };

  // 재료 선택 핸들러
  const handleMaterialChange = (material) => {
    setSelectedMaterials(prev => {
      if (prev.includes(material)) {
        return prev.filter(m => m !== material);
      } else {
        return [...prev, material];
      }
    });
  };

  // 선택 추가
  const handleAddSelection = () => {
    if (selectedTeeth.length === 0 || 
        (selectedProstheses.length === 0 && selectedMaterials.length === 0)) {
      return;
    }

    const newSelection = {
      id: Date.now(),
      teeth: [...selectedTeeth],
      prostheses: [...selectedProstheses],
      materials: [...selectedMaterials]
    };

    setSavedSelections(prev => [...prev, newSelection]);
    
    // 선택 초기화
    setSelectedTeeth([]);
    setSelectedProstheses([]);
    setSelectedMaterials([]);
  };

  // 선택 삭제
  const handleDeleteSelection = (id) => {
    setSavedSelections(prev => prev.filter(s => s.id !== id));
  };

  // 브릿지 삭제
  const handleDeleteBridge = (id) => {
    setBridges(prev => prev.filter(b => b.id !== id));
  };

  // 전체 초기화
  const handleClearAll = () => {
    setSelectedTeeth([]);
    setSelectedProstheses([]);
    setSelectedMaterials([]);
    setSavedSelections([]);
    setBridges([]);
    setBridgeStart(null);
    setBridgeMode(false);
  };

  // 옵션 추가
  const handleAddOption = (type) => {
    if (!customInput.trim()) return;
    
    if (type === 'prosthesis') {
      setProsthesisTypes(prev => [...prev, customInput]);
    } else {
      setMaterials(prev => [...prev, customInput]);
    }
    
    setCustomInput('');
  };

  // 옵션 삭제
  const handleDeleteOption = (type, value) => {
    if (type === 'prosthesis') {
      setProsthesisTypes(prev => prev.filter(p => p !== value));
    } else {
      setMaterials(prev => prev.filter(m => m !== value));
    }
  };

  // 최종 확인
  const handleConfirm = () => {
    const allSelections = [
      ...savedSelections.map(sel => ({
        ...sel,
        type: 'selection'
      })),
      ...bridges
    ];
    onUpdate(allSelections);
  };

  // 치아가 선택되었는지 확인
  const isToothSelected = (toothNumber) => {
    return selectedTeeth.includes(toothNumber) || 
           savedSelections.some(sel => sel.teeth.includes(toothNumber));
  };

  // 치아가 브릿지에 포함되는지 확인
  const isToothInBridge = (toothNumber) => {
    return bridges.some(bridge => bridge.teeth.includes(toothNumber));
  };

  return (
    <Paper elevation={0} sx={{ p: 3, backgroundColor: '#fafafa', borderRadius: 2 }}>
      {/* 헤더 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" fontWeight={600}>
          치아 선택 및 보철물 설정
        </Typography>
        <Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={<SettingsIcon />}
            onClick={() => setOptionsDialogOpen(true)}
            sx={{ mr: 1 }}
          >
            옵션 관리
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<ClearAllIcon />}
            onClick={handleClearAll}
            disabled={savedSelections.length === 0 && bridges.length === 0 && selectedTeeth.length === 0}
          >
            전체 초기화
          </Button>
        </Box>
      </Box>

      {/* 보철물 선택 섹션 */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
          1. 보철물 종류 선택 (중복 가능)
        </Typography>
        <FormGroup row>
          {prosthesisTypes.map(type => (
            <FormControlLabel
              key={type}
              control={
                <Checkbox
                  checked={selectedProstheses.includes(type)}
                  onChange={() => handleProsthesisChange(type)}
                />
              }
              label={type}
              sx={{ mr: 2, mb: 1 }}
            />
          ))}
        </FormGroup>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {/* 재료 선택 섹션 */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
          2. 재료 선택 (중복 가능)
        </Typography>
        <FormGroup row>
          {materials.map(material => (
            <FormControlLabel
              key={material}
              control={
                <Checkbox
                  checked={selectedMaterials.includes(material)}
                  onChange={() => handleMaterialChange(material)}
                />
              }
              label={material}
              sx={{ mr: 2, mb: 1 }}
            />
          ))}
        </FormGroup>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {/* 치아 선택 섹션 */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="subtitle2" fontWeight={600}>
            3. 치아 선택
          </Typography>
          <Button
            variant={bridgeMode ? "contained" : "outlined"}
            size="small"
            onClick={() => {
              setBridgeMode(!bridgeMode);
              setBridgeStart(null);
            }}
            sx={{
              bgcolor: bridgeMode ? '#ff9800' : 'transparent',
              color: bridgeMode ? 'white' : '#ff9800',
              borderColor: '#ff9800',
              '&:hover': {
                bgcolor: bridgeMode ? '#f57c00' : 'rgba(255, 152, 0, 0.08)',
              }
            }}
          >
            {bridgeMode ? 
              (bridgeStart ? `브릿지 끝점 선택 (시작: #${bridgeStart})` : '브릿지 시작점 선택') : 
              '브릿지 모드'}
          </Button>
        </Box>

        {/* 치아 차트 */}
        <Box sx={{ 
          backgroundColor: 'white', 
          borderRadius: 2, 
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          {/* 상악 */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {upperRight.map(tooth => (
                <ToothBox
                  key={tooth}
                  selected={isToothSelected(tooth)}
                  isBridge={isToothInBridge(tooth)}
                  onClick={() => handleToothClick(tooth)}
                  sx={{
                    backgroundColor: bridgeStart === tooth ? '#ff5722' : undefined
                  }}
                >
                  {tooth}
                </ToothBox>
              ))}
            </Box>
            <Box sx={{ width: 20, height: 2, bgcolor: '#e0e0e0' }} />
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {upperLeft.map(tooth => (
                <ToothBox
                  key={tooth}
                  selected={isToothSelected(tooth)}
                  isBridge={isToothInBridge(tooth)}
                  onClick={() => handleToothClick(tooth)}
                  sx={{
                    backgroundColor: bridgeStart === tooth ? '#ff5722' : undefined
                  }}
                >
                  {tooth}
                </ToothBox>
              ))}
            </Box>
          </Box>

          <Box sx={{ width: '80%', height: 2, bgcolor: '#e0e0e0', my: 2 }} />

          {/* 하악 */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {lowerRight.map(tooth => (
                <ToothBox
                  key={tooth}
                  selected={isToothSelected(tooth)}
                  isBridge={isToothInBridge(tooth)}
                  onClick={() => handleToothClick(tooth)}
                  sx={{
                    backgroundColor: bridgeStart === tooth ? '#ff5722' : undefined
                  }}
                >
                  {tooth}
                </ToothBox>
              ))}
            </Box>
            <Box sx={{ width: 20, height: 2, bgcolor: '#e0e0e0' }} />
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {lowerLeft.map(tooth => (
                <ToothBox
                  key={tooth}
                  selected={isToothSelected(tooth)}
                  isBridge={isToothInBridge(tooth)}
                  onClick={() => handleToothClick(tooth)}
                  sx={{
                    backgroundColor: bridgeStart === tooth ? '#ff5722' : undefined
                  }}
                >
                  {tooth}
                </ToothBox>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* 현재 선택 상태 */}
      {(selectedTeeth.length > 0 || selectedProstheses.length > 0 || selectedMaterials.length > 0) && (
        <Box sx={{ p: 2, backgroundColor: '#e3f2fd', borderRadius: 1, mb: 2 }}>
          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
            현재 선택
          </Typography>
          <Grid container spacing={1}>
            {selectedTeeth.length > 0 && (
              <Grid item xs={12}>
                <Typography variant="body2">
                  치아: {selectedTeeth.sort((a, b) => a - b).join(', ')}
                </Typography>
              </Grid>
            )}
            {selectedProstheses.length > 0 && (
              <Grid item xs={12}>
                <Typography variant="body2">
                  보철물: {selectedProstheses.join(' + ')}
                </Typography>
              </Grid>
            )}
            {selectedMaterials.length > 0 && (
              <Grid item xs={12}>
                <Typography variant="body2">
                  재료: {selectedMaterials.join(' + ')}
                </Typography>
              </Grid>
            )}
          </Grid>
          <Button
            variant="contained"
            size="small"
            startIcon={<AddCircleOutlineIcon />}
            onClick={handleAddSelection}
            disabled={selectedTeeth.length === 0 || 
                     (selectedProstheses.length === 0 && selectedMaterials.length === 0)}
            sx={{ mt: 2 }}
          >
            선택 추가
          </Button>
        </Box>
      )}

      {/* 저장된 선택들 */}
      {(savedSelections.length > 0 || bridges.length > 0) && (
        <Box sx={{ p: 2, backgroundColor: 'white', borderRadius: 1, mb: 2 }}>
          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
            저장된 선택
          </Typography>
          
          {/* 일반 선택 */}
          {savedSelections.map((sel, idx) => (
            <Chip
              key={sel.id}
              label={
                <Box>
                  <Typography variant="caption" display="block">
                    치아: {sel.teeth.sort((a, b) => a - b).join(', ')}
                  </Typography>
                  {sel.prostheses.length > 0 && (
                    <Typography variant="caption" display="block">
                      보철물: {sel.prostheses.join(' + ')}
                    </Typography>
                  )}
                  {sel.materials.length > 0 && (
                    <Typography variant="caption" display="block">
                      재료: {sel.materials.join(' + ')}
                    </Typography>
                  )}
                </Box>
              }
              onDelete={() => handleDeleteSelection(sel.id)}
              sx={{ 
                m: 0.5,
                height: 'auto',
                py: 1,
                '& .MuiChip-label': {
                  display: 'block',
                  whiteSpace: 'normal',
                }
              }}
            />
          ))}
          
          {/* 브릿지 */}
          {bridges.map(bridge => (
            <Chip
              key={bridge.id}
              label={`브릿지: ${bridge.teeth[0]}-${bridge.teeth[bridge.teeth.length - 1]}`}
              onDelete={() => handleDeleteBridge(bridge.id)}
              sx={{ 
                m: 0.5,
                bgcolor: '#ff9800',
                color: 'white',
                '& .MuiChip-deleteIcon': {
                  color: 'white',
                  '&:hover': {
                    color: '#ffe0b2'
                  }
                }
              }}
            />
          ))}
        </Box>
      )}

      {/* 확인 버튼 */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={savedSelections.length === 0 && bridges.length === 0}
          sx={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
        >
          선택 완료
        </Button>
      </Box>

      {/* 옵션 관리 다이얼로그 */}
      <Dialog 
        open={optionsDialogOpen} 
        onClose={() => setOptionsDialogOpen(false)} 
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle>
          보철물 종류 및 재료 관리
        </DialogTitle>
        <DialogContent>
          <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }}>
            <Tab label="보철물 종류" />
            <Tab label="재료" />
          </Tabs>
          
          {/* 보철물 종류 탭 */}
          {tabValue === 0 && (
            <Box>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  size="small"
                  placeholder="새 보철물 종류 입력"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleAddOption('prosthesis');
                    }
                  }}
                />
                <Button 
                  variant="contained" 
                  startIcon={<AddIcon />}
                  onClick={() => handleAddOption('prosthesis')}
                >
                  추가
                </Button>
              </Box>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {prosthesisTypes.map(type => (
                  <Chip
                    key={type}
                    label={type}
                    onDelete={() => handleDeleteOption('prosthesis', type)}
                  />
                ))}
              </Box>
            </Box>
          )}
          
          {/* 재료 탭 */}
          {tabValue === 1 && (
            <Box>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  size="small"
                  placeholder="새 재료 입력"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleAddOption('material');
                    }
                  }}
                />
                <Button 
                  variant="contained" 
                  startIcon={<AddIcon />}
                  onClick={() => handleAddOption('material')}
                >
                  추가
                </Button>
              </Box>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {materials.map(material => (
                  <Chip
                    key={material}
                    label={material}
                    onDelete={() => handleDeleteOption('material', material)}
                  />
                ))}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOptionsDialogOpen(false)}>닫기</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}

export default ImprovedToothChart;
