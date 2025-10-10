import React, { useState } from 'react';
import {
  Box, Paper, Typography, Chip, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, IconButton,
  Divider, Grid, Switch, FormControlLabel, Tabs, Tab,
  ToggleButton, ToggleButtonGroup
} from '@mui/material';
import { styled } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SettingsIcon from '@mui/icons-material/Settings';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';

// 치아 버튼 스타일
const ToothBox = styled(Box)(({ theme, selected, isBridge, isStart, isEnd, hasData }) => ({
  width: 38,
  height: 44,
  border: '2px solid',
  borderRadius: '6px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  fontSize: '13px',
  fontWeight: 'bold',
  transition: 'all 0.2s',
  userSelect: 'none',
  position: 'relative',
  
  // 색상 로직
  backgroundColor: hasData ? '#e8f5e9' :
                  isStart || isEnd ? '#ff9800' :
                  isBridge ? '#ffcc80' :
                  selected ? '#667eea' : 
                  'white',
  
  color: (selected || isBridge || isStart || isEnd || hasData) ? 
         (hasData ? '#2e7d32' : 'white') : '#666',
  
  borderColor: hasData ? '#4caf50' :
               isStart || isEnd ? '#ff9800' :
               isBridge ? '#ff9800' :
               selected ? '#667eea' : 
               '#ddd',
  
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  },
  
  // 브릿지 연결선
  ...(isBridge && !isEnd && {
    '&::after': {
      content: '""',
      position: 'absolute',
      top: '50%',
      right: '-4px',
      width: '4px',
      height: '3px',
      backgroundColor: '#ff9800',
      zIndex: 1,
    }
  }),
  
  // 데이터가 있을 때 체크 표시
  ...(hasData && {
    '&::before': {
      content: '"✓"',
      position: 'absolute',
      top: '-8px',
      right: '-8px',
      width: '18px',
      height: '18px',
      borderRadius: '50%',
      backgroundColor: '#4caf50',
      color: 'white',
      fontSize: '11px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 'bold',
    }
  })
}));

// 선택 그룹 카드
const SelectionGroupCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(1.5),
  marginBottom: theme.spacing(1),
  backgroundColor: '#f5f5f5',
  borderRadius: 8,
}));

function EasyToothChart({ selections = [], onUpdate }) {
  // 상태 관리
  const [selectedTeeth, setSelectedTeeth] = useState([]); // 현재 선택된 치아들
  const [bridgeMode, setBridgeMode] = useState(false);
  const [bridgeStart, setBridgeStart] = useState(null);
  const [toothGroups, setToothGroups] = useState([]); // 저장된 치아 그룹들
  const [optionsDialogOpen, setOptionsDialogOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [customInput, setCustomInput] = useState('');

  // 커스터마이징 가능한 옵션들
  const [prosthesisTypes, setProsthesisTypes] = useState([
    '크라운', '임플란트', '인레이', '온레이', 
    '덴쳐', '파셜덴쳐', '교정장치', '스플린트', 
    '코핑', '어버트먼트', '브릿지포닉'
  ]);
  
  const [materials, setMaterials] = useState([
    '지르코니아', 'PFM', '골드', 'E-max', 
    '컴포지트', '템포러리', '메탈', '하이브리드', 
    '레진', '세라믹', '플라스틱'
  ]);

  // FDI 치아 번호 시스템
  const upperRight = [18, 17, 16, 15, 14, 13, 12, 11];
  const upperLeft = [21, 22, 23, 24, 25, 26, 27, 28];
  const lowerRight = [48, 47, 46, 45, 44, 43, 42, 41];
  const lowerLeft = [31, 32, 33, 34, 35, 36, 37, 38];
  const allTeeth = [...upperRight, ...upperLeft, ...lowerRight, ...lowerLeft];

  // 치아 클릭 핸들러
  const handleToothClick = (toothNumber) => {
    if (bridgeMode) {
      // 브릿지 모드
      if (!bridgeStart) {
        setBridgeStart(toothNumber);
      } else {
        // 브릿지 범위 계산
        const startIdx = allTeeth.indexOf(bridgeStart);
        const endIdx = allTeeth.indexOf(toothNumber);
        
        if (startIdx !== -1 && endIdx !== -1) {
          const minIdx = Math.min(startIdx, endIdx);
          const maxIdx = Math.max(startIdx, endIdx);
          
          if (maxIdx - minIdx <= 7) { // 최대 8개 치아
            const bridgeTeeth = allTeeth.slice(minIdx, maxIdx + 1);
            
            // 새로운 브릿지 그룹 추가
            const newGroup = {
              id: Date.now(),
              teeth: bridgeTeeth,
              isBridge: true,
              prostheses: [],
              materials: []
            };
            
            setToothGroups(prev => [...prev, newGroup]);
            setBridgeStart(null);
          } else {
            alert('브릿지 범위가 너무 큽니다.');
            setBridgeStart(null);
          }
        }
      }
    } else {
      // 싱글 선택 모드
      setSelectedTeeth(prev => {
        if (prev.includes(toothNumber)) {
          return prev.filter(t => t !== toothNumber);
        } else {
          return [...prev, toothNumber];
        }
      });
    }
  };

  // 싱글 선택을 그룹으로 저장
  const saveSingleSelection = () => {
    if (selectedTeeth.length > 0) {
      const newGroup = {
        id: Date.now(),
        teeth: [...selectedTeeth],
        isBridge: false,
        prostheses: [],
        materials: []
      };
      
      setToothGroups(prev => [...prev, newGroup]);
      setSelectedTeeth([]);
    }
  };

  // 보철물 토글
  const toggleProsthesis = (groupId, prosthesis) => {
    setToothGroups(prev => prev.map(group => {
      if (group.id === groupId) {
        const currentProstheses = group.prostheses || [];
        const newProstheses = currentProstheses.includes(prosthesis)
          ? currentProstheses.filter(p => p !== prosthesis)
          : [...currentProstheses, prosthesis];
        return { ...group, prostheses: newProstheses };
      }
      return group;
    }));
  };

  // 재료 토글
  const toggleMaterial = (groupId, material) => {
    setToothGroups(prev => prev.map(group => {
      if (group.id === groupId) {
        const currentMaterials = group.materials || [];
        const newMaterials = currentMaterials.includes(material)
          ? currentMaterials.filter(m => m !== material)
          : [...currentMaterials, material];
        return { ...group, materials: newMaterials };
      }
      return group;
    }));
  };

  // 그룹 삭제
  const deleteGroup = (groupId) => {
    setToothGroups(prev => prev.filter(g => g.id !== groupId));
  };

  // 전체 초기화
  const handleClearAll = () => {
    setSelectedTeeth([]);
    setToothGroups([]);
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

  // 치아가 어떤 상태인지 확인
  const getToothStatus = (toothNumber) => {
    // 현재 선택 중인지
    if (selectedTeeth.includes(toothNumber)) {
      return { selected: true };
    }
    
    // 브릿지 시작점인지
    if (bridgeStart === toothNumber) {
      return { isStart: true };
    }
    
    // 저장된 그룹에 있는지
    const group = toothGroups.find(g => g.teeth.includes(toothNumber));
    if (group) {
      if (group.isBridge) {
        const isStart = group.teeth[0] === toothNumber;
        const isEnd = group.teeth[group.teeth.length - 1] === toothNumber;
        const hasData = group.prostheses.length > 0 || group.materials.length > 0;
        return { isBridge: true, isStart, isEnd, hasData, groupId: group.id };
      } else {
        const hasData = group.prostheses.length > 0 || group.materials.length > 0;
        return { hasData, groupId: group.id };
      }
    }
    
    return {};
  };

  // 최종 데이터 업데이트
  React.useEffect(() => {
    onUpdate(toothGroups);
  }, [toothGroups]);

  return (
    <Paper elevation={0} sx={{ p: 3, backgroundColor: '#fafafa', borderRadius: 2 }}>
      {/* 헤더 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" fontWeight={600}>
          치아 및 보철물 선택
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
          >
            전체 초기화
          </Button>
        </Box>
      </Box>

      {/* 1단계: 치아 선택 */}
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
        1단계: 치아 선택
      </Typography>
      
      {/* 모드 선택 */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <ToggleButtonGroup
          value={bridgeMode ? 'bridge' : 'single'}
          exclusive
          onChange={(e, value) => {
            setBridgeMode(value === 'bridge');
            setBridgeStart(null);
            if (value === 'single' && selectedTeeth.length > 0) {
              saveSingleSelection();
            }
          }}
          size="small"
        >
          <ToggleButton value="single">
            <LinkOffIcon sx={{ mr: 0.5 }} fontSize="small" />
            싱글 선택
          </ToggleButton>
          <ToggleButton value="bridge">
            <LinkIcon sx={{ mr: 0.5 }} fontSize="small" />
            브릿지 선택
          </ToggleButton>
        </ToggleButtonGroup>
        
        {bridgeMode && bridgeStart && (
          <Typography variant="caption" color="warning.main" sx={{ ml: 2 }}>
            브릿지 끝점을 선택하세요 (시작: #{bridgeStart})
          </Typography>
        )}
        
        {!bridgeMode && selectedTeeth.length > 0 && (
          <Chip 
            label={`선택된 치아: ${selectedTeeth.sort((a,b) => a-b).join(', ')}`}
            size="small"
            color="primary"
            sx={{ ml: 2 }}
          />
        )}
      </Box>

      {/* 치아 차트 */}
      <Box sx={{ 
        backgroundColor: 'white', 
        borderRadius: 2, 
        p: 2,
        mb: 3
      }}>
        {/* 상악 */}
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 2 }}>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {upperRight.map(tooth => {
              const status = getToothStatus(tooth);
              return (
                <ToothBox
                  key={tooth}
                  {...status}
                  onClick={() => handleToothClick(tooth)}
                >
                  <span>{tooth}</span>
                  {status.hasData && (
                    <span style={{ fontSize: '8px' }}>
                      {toothGroups.find(g => g.id === status.groupId)?.prostheses[0]?.substring(0,2)}
                    </span>
                  )}
                </ToothBox>
              );
            })}
          </Box>
          <Divider orientation="vertical" flexItem />
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {upperLeft.map(tooth => {
              const status = getToothStatus(tooth);
              return (
                <ToothBox
                  key={tooth}
                  {...status}
                  onClick={() => handleToothClick(tooth)}
                >
                  <span>{tooth}</span>
                  {status.hasData && (
                    <span style={{ fontSize: '8px' }}>
                      {toothGroups.find(g => g.id === status.groupId)?.prostheses[0]?.substring(0,2)}
                    </span>
                  )}
                </ToothBox>
              );
            })}
          </Box>
        </Box>
        
        <Divider />
        
        {/* 하악 */}
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 2 }}>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {lowerRight.map(tooth => {
              const status = getToothStatus(tooth);
              return (
                <ToothBox
                  key={tooth}
                  {...status}
                  onClick={() => handleToothClick(tooth)}
                >
                  <span>{tooth}</span>
                  {status.hasData && (
                    <span style={{ fontSize: '8px' }}>
                      {toothGroups.find(g => g.id === status.groupId)?.prostheses[0]?.substring(0,2)}
                    </span>
                  )}
                </ToothBox>
              );
            })}
          </Box>
          <Divider orientation="vertical" flexItem />
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {lowerLeft.map(tooth => {
              const status = getToothStatus(tooth);
              return (
                <ToothBox
                  key={tooth}
                  {...status}
                  onClick={() => handleToothClick(tooth)}
                >
                  <span>{tooth}</span>
                  {status.hasData && (
                    <span style={{ fontSize: '8px' }}>
                      {toothGroups.find(g => g.id === status.groupId)?.prostheses[0]?.substring(0,2)}
                    </span>
                  )}
                </ToothBox>
              );
            })}
          </Box>
        </Box>
      </Box>

      {/* 싱글 모드에서 선택 확정 버튼 */}
      {!bridgeMode && selectedTeeth.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <Button
            variant="contained"
            size="small"
            onClick={saveSingleSelection}
          >
            선택한 치아 확정
          </Button>
        </Box>
      )}

      {/* 2단계: 보철물 및 재료 선택 */}
      {toothGroups.length > 0 && (
        <>
          <Divider sx={{ my: 3 }} />
          <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
            2단계: 보철물 및 재료 선택
          </Typography>
          
          {toothGroups.map((group, idx) => (
            <SelectionGroupCard key={group.id} elevation={0}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                <Box>
                  <Typography variant="subtitle2" fontWeight={600}>
                    {group.isBridge ? '🌉 브릿지' : '🦷 싱글'} #{idx + 1}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    치아: {group.teeth.sort((a,b) => a-b).join(', ')}
                  </Typography>
                </Box>
                <IconButton size="small" onClick={() => deleteGroup(group.id)}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
              
              {/* 보철물 선택 */}
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" fontWeight={500} display="block" sx={{ mb: 0.5 }}>
                  보철물 (중복 가능):
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {prosthesisTypes.map(type => (
                    <Chip
                      key={type}
                      label={type}
                      size="small"
                      onClick={() => toggleProsthesis(group.id, type)}
                      color={group.prostheses.includes(type) ? "primary" : "default"}
                      variant={group.prostheses.includes(type) ? "filled" : "outlined"}
                      sx={{ cursor: 'pointer', fontSize: '11px' }}
                    />
                  ))}
                </Box>
              </Box>
              
              {/* 재료 선택 */}
              <Box>
                <Typography variant="caption" fontWeight={500} display="block" sx={{ mb: 0.5 }}>
                  재료 (중복 가능):
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {materials.map(material => (
                    <Chip
                      key={material}
                      label={material}
                      size="small"
                      onClick={() => toggleMaterial(group.id, material)}
                      color={group.materials.includes(material) ? "secondary" : "default"}
                      variant={group.materials.includes(material) ? "filled" : "outlined"}
                      sx={{ cursor: 'pointer', fontSize: '11px' }}
                    />
                  ))}
                </Box>
              </Box>
              
              {/* 선택 요약 */}
              {(group.prostheses.length > 0 || group.materials.length > 0) && (
                <Box sx={{ mt: 1, p: 1, bgcolor: '#e8f5e9', borderRadius: 1 }}>
                  <Typography variant="caption" color="success.dark">
                    {group.prostheses.length > 0 && `보철물: ${group.prostheses.join('+')}`}
                    {group.prostheses.length > 0 && group.materials.length > 0 && ' | '}
                    {group.materials.length > 0 && `재료: ${group.materials.join('+')}`}
                  </Typography>
                </Box>
              )}
            </SelectionGroupCard>
          ))}
        </>
      )}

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

export default EasyToothChart;
