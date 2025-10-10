import React, { useState, useEffect } from 'react';
import {
  Container, Grid, Paper, Typography, Box, Card, CardContent,
  CardActions, Button, Chip, TextField, InputAdornment,
  Rating, Dialog, DialogTitle, DialogContent, DialogActions,
  Avatar, List, ListItem, ListItemText, Tab, Tabs
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import { getLabs, registerLab } from '../services/database';

function Labs() {
  const [labs, setLabs] = useState([]);
  const [filteredLabs, setFilteredLabs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLab, setSelectedLab] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);

  useEffect(() => {
    fetchLabs();
  }, []);

  const fetchLabs = async () => {
    const result = await getLabs();
    if (result.success) {
      setLabs(result.labs);
      setFilteredLabs(result.labs);
    }
  };

  const handleSearch = (event) => {
    const term = event.target.value.toLowerCase();
    setSearchTerm(term);
    const filtered = labs.filter(lab => 
      lab.name.toLowerCase().includes(term) ||
      lab.specialties?.some(s => s.toLowerCase().includes(term)) ||
      lab.address?.toLowerCase().includes(term)
    );
    setFilteredLabs(filtered);
  };

  const handleLabClick = (lab) => {
    setSelectedLab(lab);
    setOpenDialog(true);
  };

  const specialtyColors = {
    '지르코니아': 'primary',
    '임플란트': 'secondary',
    'CAD/CAM': 'success',
    '교정': 'warning',
    '의치': 'info'
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 2 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e', mb: 2 }}>
          기공소 디렉토리
        </Typography>
        
        <Paper elevation={0} sx={{ p: 2, border: '1px solid #e0e0e0' }}>
          <TextField
            fullWidth
            placeholder="기공소명, 전문분야, 지역으로 검색..."
            value={searchTerm}
            onChange={handleSearch}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Paper>
      </Box>

      <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }}>
        <Tab label="전체" />
        <Tab label="프리미엄 파트너" />
        <Tab label="신규 기공소" />
        <Tab label="내 즐겨찾기" />
      </Tabs>

      <Grid container spacing={3}>
        {filteredLabs.map((lab) => (
          <Grid item xs={12} md={6} lg={4} key={lab.id}>
            <Card 
              elevation={0} 
              sx={{ 
                height: '100%',
                border: '1px solid #e0e0e0',
                cursor: 'pointer',
                transition: 'all 0.3s',
                '&:hover': {
                  borderColor: '#1a237e',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                }
              }}
              onClick={() => handleLabClick(lab)}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                  <Avatar 
                    sx={{ 
                      width: 60, 
                      height: 60, 
                      bgcolor: '#1a237e',
                      fontSize: '1.5rem',
                      mr: 2
                    }}
                  >
                    {lab.name?.[0]}
                  </Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {lab.name}
                    </Typography>
                    <Rating value={lab.rating || 4.5} readOnly size="small" />
                    <Typography variant="caption" color="textSecondary">
                      ({lab.reviewCount || 12} 리뷰)
                    </Typography>
                  </Box>
                  {lab.verified && (
                    <Chip label="인증" size="small" color="success" />
                  )}
                </Box>

                <Box sx={{ mb: 2 }}>
                  {lab.specialties?.map((specialty, idx) => (
                    <Chip 
                      key={idx}
                      label={specialty}
                      size="small"
                      color={specialtyColors[specialty] || 'default'}
                      sx={{ mr: 0.5, mb: 0.5 }}
                    />
                  ))}
                </Box>

                <Box sx={{ color: 'text.secondary' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <LocationOnIcon sx={{ fontSize: 18, mr: 1 }} />
                    <Typography variant="body2">{lab.address}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <PhoneIcon sx={{ fontSize: 18, mr: 1 }} />
                    <Typography variant="body2">{lab.phone}</Typography>
                  </Box>
                </Box>
              </CardContent>
              
              <CardActions sx={{ px: 2, pb: 2 }}>
                <Button size="small" fullWidth variant="contained" sx={{ bgcolor: '#1a237e' }}>
                  의뢰서 보내기
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* 기공소 상세 다이얼로그 */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        {selectedLab && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ width: 50, height: 50, bgcolor: '#1a237e', mr: 2 }}>
                  {selectedLab.name?.[0]}
                </Avatar>
                <Box>
                  <Typography variant="h6">{selectedLab.name}</Typography>
                  <Rating value={selectedLab.rating || 4.5} readOnly size="small" />
                </Box>
              </Box>
            </DialogTitle>
            <DialogContent>
              <List>
                <ListItem>
                  <ListItemText 
                    primary="전문 분야"
                    secondary={selectedLab.specialties?.join(', ')}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="연락처"
                    secondary={selectedLab.phone}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="이메일"
                    secondary={selectedLab.email}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="주소"
                    secondary={selectedLab.address}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="소개"
                    secondary={selectedLab.description || "30년 전통의 보철 전문 기공소입니다."}
                  />
                </ListItem>
              </List>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenDialog(false)}>닫기</Button>
              <Button variant="contained" sx={{ bgcolor: '#1a237e' }}>
                의뢰서 보내기
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  );
}

export default Labs;
