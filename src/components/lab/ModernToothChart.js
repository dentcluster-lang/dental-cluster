import React, { useState } from 'react';
import {
  Box, Typography, ToggleButton, ToggleButtonGroup,
  Chip, Card, IconButton, Tooltip, Paper
} from '@mui/material';
import { styled } from '@mui/material/styles';
import DeleteIcon from '@mui/icons-material/Delete';
import ChildCareIcon from '@mui/icons-material/ChildCare';

// 치아 SVG 컴포넌트
const ToothSVG = ({ type, selected, status }) => {
  const getFillColor = () => {
    if (!selected) return '#f5f5f5';
    if (status === 'implant') return '#e91e63';
    if (status === 'crown') return '#2196f3';
    if (status === 'bridge') return '#ff9800';
    if (status === 'inlay') return '#4caf50';
    return '#9c27b0';
  };

  // 어금니
  if (type === 'molar') {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <path
          d="M20 5 C10 5, 5 10, 5 20 C5 30, 10 35, 20 35 C30 35, 35 30, 35 20 C35 10, 30 5, 20 5"
          fill={getFillColor()}
          stroke="#333"
          strokeWidth="1.5"
        />
        {selected && (
          <path
            d="M15 15 L25 15 L25 25 L15 25 Z"
            fill="rgba(255,255,255,0.3)"
          />
        )}
      </svg>
    );
  }
  
  // 앞니
  return (
    <svg width="32" height="40" viewBox="0 0 32 40">
      <ellipse
        cx="16"
        cy="20"
        rx="12"
        ry="16"
        fill={getFillColor()}
        stroke="#333"
        strokeWidth="1.5"
      />
      {selected && (
        <ellipse
          cx="16"
          cy="20"
          rx="6"
          ry="8"
          fill="rgba(255,255,255,0.3)"
        />
      )}
    </svg>
  );
};

const ToothButton = styled(Box)(({ theme, selected }) => ({
  cursor: 'pointer',
  padding: '4px',
  borderRadius: '8px',
  transition: 'all 0.3s',
  position: 'relative',
  '&:hover': {
    transform: 'scale(1.1)',
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
  },
}));

const ModernToothChart = ({ selections, onUpdate }) => {
  const [toothType, setToothType] = useState('adult'); // adult or child
  const [selectionMode, setSelectionMode] = useState('single');
  const [prosthesisType, setProsthesisType] = useState('crown');
  const [bridgeStart, setBridgeStart] = useState(null);

  // 성인 치아 번호
  const adultTeeth = {
    upper: {
      right: [18, 17, 16, 15, 14, 13, 12, 11],
      left: [21, 22, 23, 24, 25, 26, 27, 28]
    },
    lower: {
      right: [48, 47, 46, 45, 44, 43, 42, 41],
      left: [31, 32, 33, 34, 35, 36, 37, 38]
    }
  };

  // 유치 번호
  const childTeeth = {
    upper: {
      right: [55, 54, 53, 52, 51],
      left: [61, 62, 63, 64, 65]
    },
    lower: {
      right: [85, 84, 83, 82, 81],
      left: [71, 72, 73, 74, 75]
    }
  };

  const currentTeeth = toothType === 'adult' ? adultTeeth : childTeeth;

  const getToothType = (tooth) => {
    const toothStr = tooth.toString();
    const lastDigit = parseInt(toothStr[toothStr.length - 1]);
    if (toothType === 'child') return lastDigit <= 3 ? 'incisor' : 'molar';
    return lastDigit >= 6 ? 'molar' : 'incisor';
  };

  const isToothSelected = (tooth) => {
    return selections.some(sel => sel.teeth.includes(tooth));
  };

  const getToothStatus = (tooth) => {
    const selection = selections.find(sel => sel.teeth.includes(tooth));
    return selection?.prosthesisType || null;
  };

  const handleToothClick = (tooth) => {
    if (selectionMode === 'single') {
      const newSelection = {
        id: Date.now(),
        type: 'single',
        prosthesisType: prosthesisType,
        teeth: [tooth]
      };
      onUpdate([...selections.filter(s => !s.teeth.includes(tooth)), newSelection]);
    } else if (selectionMode === 'bridge') {
      if (!bridgeStart) {
        setBridgeStart(tooth);
      } else {
        // 브릿지 범위 계산
        const allTeeth = [
          ...currentTeeth.upper.right,
          ...currentTeeth.upper.left,
          ...currentTeeth.lower.right,
          ...currentTeeth.lower.left
        ];
        
        const startIdx = allTeeth.indexOf(bridgeStart);
        const endIdx = allTeeth.indexOf(tooth);
        
        if (startIdx !== -1 && endIdx !== -1) {
          const minIdx = Math.min(startIdx, endIdx);
          const maxIdx = Math.max(startIdx, endIdx);
          const bridgeTeeth = allTeeth.slice(minIdx, maxIdx + 1);
          
          const newSelection = {
            id: Date.now(),
            type: 'bridge',
            prosthesisType: 'bridge',
            teeth: bridgeTeeth
          };
          onUpdate([...selections, newSelection]);
        }
        setBridgeStart(null);
      }
    }
  };

  const renderTooth = (tooth) => {
    const type = getToothType(tooth);
    const selected = isToothSelected(tooth);
    const status = getToothStatus(tooth);
    const isBridgeStart = bridgeStart === tooth;

    return (
      <Tooltip key={tooth} title={`#${tooth}`} arrow placement="top">
        <ToothButton
          selected={selected}
          onClick={() => handleToothClick(tooth)}
          sx={{
            outline: isBridgeStart ? '3px solid #ff9800' : 'none',
          }}
        >
          <ToothSVG type={type} selected={selected} status={status} />
          <Typography 
            variant="caption" 
            sx={{ 
              position: 'absolute', 
              bottom: -5,
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '10px',
              fontWeight: 'bold'
            }}
          >
            {tooth}
          </Typography>
        </ToothButton>
      </Tooltip>
    );
  };

  return (
    <Paper elevation={0} sx={{ p: 3, bgcolor: '#fafafa', borderRadius: 3 }}>
      {/* 컨트롤 패널 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <ToggleButtonGroup
          value={toothType}
          exclusive
          onChange={(e, v) => v && setToothType(v)}
          size="small"
        >
          <ToggleButton value="adult">영구치</ToggleButton>
          <ToggleButton value="child">
            <ChildCareIcon sx={{ mr: 0.5, fontSize: 18 }} />
            유치
          </ToggleButton>
        </ToggleButtonGroup>

        <ToggleButtonGroup
          value={selectionMode}
          exclusive
          onChange={(e, v) => v && setSelectionMode(v)}
          size="small"
        >
          <ToggleButton value="single">싱글</ToggleButton>
          <ToggleButton value="bridge">브릿지</ToggleButton>
        </ToggleButtonGroup>

        {selectionMode === 'single' && (
          <ToggleButtonGroup
            value={prosthesisType}
            exclusive
            onChange={(e, v) => v && setProsthesisType(v)}
            size="small"
          >
            <ToggleButton value="crown">크라운</ToggleButton>
            <ToggleButton value="implant">임플란트</ToggleButton>
            <ToggleButton value="inlay">인레이</ToggleButton>
          </ToggleButtonGroup>
        )}
      </Box>

      {/* 치아 차트 */}
      <Box sx={{ bgcolor: 'white', borderRadius: 2, p: 3 }}>
        {/* 상악 */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="caption" color="textSecondary" sx={{ display: 'block', textAlign: 'center', mb: 1 }}>
            상악 (Upper)
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {currentTeeth.upper.right.map(renderTooth)}
            </Box>
            <Box sx={{ width: 16 }} />
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {currentTeeth.upper.left.map(renderTooth)}
            </Box>
          </Box>
        </Box>

        {/* 하악 */}
        <Box>
          <Typography variant="caption" color="textSecondary" sx={{ display: 'block', textAlign: 'center', mb: 1 }}>
            하악 (Lower)
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {currentTeeth.lower.right.map(renderTooth)}
            </Box>
            <Box sx={{ width: 16 }} />
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {currentTeeth.lower.left.map(renderTooth)}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* 선택된 치아 */}
      {selections.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle2" gutterBottom>선택된 치아</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {selections.map((sel) => (
              <Card key={sel.id} sx={{ p: 1.5, minWidth: 120 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Chip
                      label={sel.prosthesisType}
                      size="small"
                      color={sel.type === 'bridge' ? 'warning' : 'primary'}
                    />
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      #{sel.teeth.join(', ')}
                    </Typography>
                  </Box>
                  <IconButton
                    size="small"
                    onClick={() => onUpdate(selections.filter(s => s.id !== sel.id))}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Card>
            ))}
          </Box>
        </Box>
      )}
    </Paper>
  );
};

export default ModernToothChart;
