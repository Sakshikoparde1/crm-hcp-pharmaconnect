import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Chip } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import AddIcon from '@mui/icons-material/Add';
import ListAltIcon from '@mui/icons-material/ListAlt';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <AppBar position="sticky" elevation={0} sx={{
      background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)',
      borderBottom: '1px solid rgba(255,255,255,0.1)',
      backdropFilter: 'blur(10px)',
    }}>
      <Toolbar sx={{ px: { xs: 2, md: 4 }, minHeight: '64px !important' }}>
        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mr: 4 }}>
          <Box sx={{
            width: 36, height: 36, borderRadius: '10px',
            background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <MedicalServicesIcon sx={{ color: 'white', fontSize: 20 }} />
          </Box>
          <Box>
            <Typography sx={{
              fontWeight: 800, fontSize: '1.1rem', color: 'white',
              letterSpacing: '-0.3px', lineHeight: 1.1, fontFamily: 'Inter',
            }}>
              PharmaConnect
            </Typography>
            <Typography sx={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.6)', fontFamily: 'Inter', letterSpacing: '0.5px' }}>
              CRM · HCP MODULE
            </Typography>
          </Box>
        </Box>

        <Chip label="AI-Powered" size="small" sx={{
          backgroundColor: 'rgba(124,58,237,0.3)', color: '#c4b5fd',
          border: '1px solid rgba(124,58,237,0.4)', fontFamily: 'Inter',
          fontSize: '0.7rem', mr: 'auto',
        }} />

        {/* Nav Links */}
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            startIcon={<AddIcon />}
            onClick={() => navigate('/log')}
            sx={{
              color: location.pathname === '/log' ? 'white' : 'rgba(255,255,255,0.7)',
              backgroundColor: location.pathname === '/log' ? 'rgba(255,255,255,0.15)' : 'transparent',
              px: 2, py: 0.8, fontSize: '0.85rem',
              '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' },
            }}>
            Log Interaction
          </Button>
          <Button
            startIcon={<ListAltIcon />}
            onClick={() => navigate('/interactions')}
            sx={{
              color: location.pathname === '/interactions' ? 'white' : 'rgba(255,255,255,0.7)',
              backgroundColor: location.pathname === '/interactions' ? 'rgba(255,255,255,0.15)' : 'transparent',
              px: 2, py: 0.8, fontSize: '0.85rem',
              '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' },
            }}>
            All Interactions
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
