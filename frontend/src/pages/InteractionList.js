import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, TextField, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, Button, MenuItem,
  Select, FormControl, InputLabel, Avatar, InputAdornment, Grid, Card, CardContent
} from '@mui/material';
import ListAltIcon from '@mui/icons-material/ListAlt';
import GroupIcon from '@mui/icons-material/Group';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingActionsIcon from '@mui/icons-material/AccessTime';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';
import { fetchInteractions } from '../store/interactionSlice';

const API = 'http://localhost:8000/api';

const typeColors = {
  'Meeting': { bg: '#dbeafe', color: '#1d4ed8' },
  'Phone Call': { bg: '#dcfce7', color: '#15803d' },
  'Email': { bg: '#fef3c7', color: '#b45309' },
  'Conference': { bg: '#f3e8ff', color: '#7e22ce' },
  'Virtual Meeting': { bg: '#e0f2fe', color: '#0369a1' },
};

export default function InteractionList() {
  const dispatch = useDispatch();
  const { list } = useSelector(s => s.interactions);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [editDialog, setEditDialog] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [editField, setEditField] = useState('notes');
  const [editValue, setEditValue] = useState('');

  useEffect(() => {
    setLoading(true);
    dispatch(fetchInteractions()).finally(() => setLoading(false));
  }, [dispatch]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this interaction?')) return;
    await axios.delete(`${API}/interactions/${id}`);
    dispatch(fetchInteractions());
  };

  const openEdit = (row) => {
    setEditTarget(row);
    setEditField('notes');
    setEditValue(row.notes || '');
    setEditDialog(true);
  };

  const handleEdit = async () => {
    await axios.put(`${API}/interactions/${editTarget.id}`, { field: editField, value: editValue });
    setEditDialog(false);
    dispatch(fetchInteractions());
  };

  const filtered = list.filter(i =>
    i.hcp_name?.toLowerCase().includes(search.toLowerCase()) ||
    i.interaction_type?.toLowerCase().includes(search.toLowerCase()) ||
    i.location?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: list.length,
    approved: list.filter(i => i.compliance_status === 'Approved').length,
    pending: list.filter(i => i.compliance_status === 'Pending').length,
    hcps: [...new Set(list.map(i => i.hcp_name))].length,
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1440, mx: 'auto' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Box sx={{
          width: 42, height: 42, borderRadius: '12px',
          background: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <ListAltIcon sx={{ color: 'white', fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="h5" sx={{ fontFamily: 'Inter', color: '#0f172a', fontWeight: 800, lineHeight: 1.1 }}>
            All Interactions
          </Typography>
          <Typography sx={{ color: '#64748b', fontSize: '0.82rem', fontFamily: 'Inter' }}>
            {list.length} total interactions logged
          </Typography>
        </Box>
      </Box>

      {/* Stats */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Total Logged', value: stats.total, icon: <ListAltIcon />, gradient: 'linear-gradient(135deg, #2563eb, #1d4ed8)', bg: '#eff6ff' },
          { label: 'Unique HCPs', value: stats.hcps, icon: <GroupIcon />, gradient: 'linear-gradient(135deg, #7c3aed, #6d28d9)', bg: '#f5f3ff' },
          { label: 'Compliant', value: stats.approved, icon: <CheckCircleIcon />, gradient: 'linear-gradient(135deg, #059669, #047857)', bg: '#ecfdf5' },
          { label: 'Pending Review', value: stats.pending, icon: <PendingActionsIcon />, gradient: 'linear-gradient(135deg, #d97706, #b45309)', bg: '#fffbeb' },
        ].map((s, i) => (
          <Grid item xs={6} sm={3} key={i}>
            <Card sx={{ background: s.bg, border: 'none', boxShadow: 'none', borderRadius: 2 }}>
              <CardContent sx={{ p: '16px !important' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{
                    width: 36, height: 36, borderRadius: '10px',
                    background: s.gradient,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Box sx={{ color: 'white', display: 'flex', fontSize: 18 }}>{s.icon}</Box>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 800, fontSize: '1.4rem', fontFamily: 'Inter', lineHeight: 1, color: '#0f172a' }}>
                      {s.value}
                    </Typography>
                    <Typography sx={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'Inter' }}>
                      {s.label}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Search */}
      <Paper sx={{ p: 2, mb: 2, borderRadius: 2, border: '1px solid #e2e8f0' }}>
        <TextField
          fullWidth size="small"
          placeholder="Search by HCP name, type, or location..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          InputProps={{
            startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#94a3b8', fontSize: 18 }} /></InputAdornment>,
          }}
        />
      </Paper>

      {/* Table */}
      {loading ? (
        <Box sx={{ textAlign: 'center', py: 10 }}>
          <CircularProgress sx={{ color: '#2563eb' }} />
          <Typography sx={{ mt: 2, color: '#94a3b8', fontFamily: 'Inter', fontSize: '0.85rem' }}>Loading interactions...</Typography>
        </Box>
      ) : (
        <Paper sx={{ borderRadius: 3, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ background: 'linear-gradient(135deg, #1e3a5f, #2563eb)' }}>
                  {['HCP', 'Type', 'Date', 'Location', 'Summary', 'Compliance', 'Actions'].map(h => (
                    <TableCell key={h} sx={{
                      color: 'rgba(255,255,255,0.9)', fontWeight: 700,
                      fontFamily: 'Inter', fontSize: '0.75rem', textTransform: 'uppercase',
                      letterSpacing: '0.5px', py: 1.8,
                    }}>
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} sx={{ textAlign: 'center', py: 8 }}>
                      <ListAltIcon sx={{ fontSize: 40, color: '#e2e8f0', display: 'block', mx: 'auto', mb: 1 }} />
                      <Typography sx={{ color: '#94a3b8', fontFamily: 'Inter' }}>No interactions found</Typography>
                    </TableCell>
                  </TableRow>
                ) : filtered.map((row, idx) => (
                  <TableRow key={row.id} sx={{
                    '&:hover': { backgroundColor: '#f8faff' },
                    backgroundColor: idx % 2 === 0 ? '#ffffff' : '#fafbff',
                    transition: 'background 0.1s',
                  }}>
                    <TableCell sx={{ py: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{
                          width: 32, height: 32, fontSize: '0.8rem', fontWeight: 700,
                          background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                        }}>
                          {row.hcp_name?.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography sx={{ fontWeight: 600, fontFamily: 'Inter', fontSize: '0.83rem', color: '#1e293b' }}>
                            {row.hcp_name}
                          </Typography>
                          <Typography sx={{ fontFamily: 'Inter', fontSize: '0.72rem', color: '#94a3b8' }}>
                            {row.hcp_specialty}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 1.5 }}>
                      <Chip label={row.interaction_type} size="small" sx={{
                        backgroundColor: typeColors[row.interaction_type]?.bg || '#f1f5f9',
                        color: typeColors[row.interaction_type]?.color || '#475569',
                        fontFamily: 'Inter', fontSize: '0.72rem', fontWeight: 700,
                      }} />
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'Inter', fontSize: '0.8rem', color: '#475569', py: 1.5 }}>{row.date}</TableCell>
                    <TableCell sx={{ fontFamily: 'Inter', fontSize: '0.8rem', color: '#64748b', py: 1.5 }}>{row.location}</TableCell>
                    <TableCell sx={{ maxWidth: 220, py: 1.5 }}>
                      <Typography noWrap title={row.summary || row.notes} sx={{
                        fontFamily: 'Inter', fontSize: '0.78rem', color: '#475569', maxWidth: 200,
                      }}>
                        {row.summary || row.notes?.substring(0, 60) + '...'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.5 }}>
                      <Chip
                        label={row.compliance_status || 'Pending'} size="small"
                        sx={{
                          fontFamily: 'Inter', fontSize: '0.72rem', fontWeight: 700,
                          backgroundColor:
                            row.compliance_status === 'Approved' ? '#dcfce7' :
                            row.compliance_status === 'Rejected' ? '#fee2e2' : '#fef3c7',
                          color:
                            row.compliance_status === 'Approved' ? '#15803d' :
                            row.compliance_status === 'Rejected' ? '#dc2626' : '#b45309',
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 1.5 }}>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton size="small" onClick={() => openEdit(row)} sx={{
                          color: '#2563eb', backgroundColor: '#eff6ff', borderRadius: '8px', width: 28, height: 28,
                          '&:hover': { backgroundColor: '#dbeafe' },
                        }}>
                          <EditIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleDelete(row.id)} sx={{
                          color: '#dc2626', backgroundColor: '#fef2f2', borderRadius: '8px', width: 28, height: 28,
                          '&:hover': { backgroundColor: '#fee2e2' },
                        }}>
                          <DeleteIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Edit Dialog */}
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: 3, border: '1px solid #e2e8f0' } }}>
        <DialogTitle sx={{
          fontFamily: 'Inter', fontWeight: 700, fontSize: '1rem',
          background: 'linear-gradient(135deg, #f8faff, #f1f5ff)',
          borderBottom: '1px solid #e8edf8',
          display: 'flex', alignItems: 'center', gap: 1.5,
        }}>
          <EditIcon sx={{ color: '#2563eb', fontSize: 20 }} />
          Edit Interaction #{editTarget?.id}
        </DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 0.5 }}>
            <FormControl fullWidth size="small">
              <InputLabel sx={{ fontFamily: 'Inter' }}>Field to Edit</InputLabel>
              <Select
                value={editField}
                label="Field to Edit"
                onChange={e => { setEditField(e.target.value); setEditValue(editTarget?.[e.target.value] || ''); }}
                sx={{ borderRadius: '10px', fontFamily: 'Inter' }}>
                {['notes', 'follow_up', 'location', 'materials_shared', 'samples_distributed', 'hcp_specialty'].map(f => (
                  <MenuItem key={f} value={f} sx={{ fontFamily: 'Inter' }}>
                    {f.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="New Value" multiline rows={4} fullWidth
              value={editValue}
              onChange={e => setEditValue(e.target.value)}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, borderTop: '1px solid #f1f5f9', gap: 1 }}>
          <Button onClick={() => setEditDialog(false)} variant="outlined" sx={{ color: '#64748b', borderColor: '#e2e8f0', px: 3 }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleEdit} sx={{
            px: 3, background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
            boxShadow: '0 4px 12px rgba(37,99,235,0.3)',
          }}>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
