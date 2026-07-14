import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Grid, Paper, Typography, TextField, Button, MenuItem,
  Select, FormControl, InputLabel, Chip, Alert, CircularProgress,
  Snackbar, Divider, Avatar
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import SearchIcon from '@mui/icons-material/Search';
import RecommendIcon from '@mui/icons-material/Recommend';
import VerifiedIcon from '@mui/icons-material/Verified';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import EventNoteIcon from '@mui/icons-material/EventNote';
import ChatPanel from '../components/ChatPanel';
import { createInteraction, searchHCPs, getFollowup, checkCompliance } from '../store/interactionSlice';

const INTERACTION_TYPES = ['Meeting', 'Phone Call', 'Email', 'Conference', 'Virtual Meeting'];

const initialForm = {
  hcp_name: '', hcp_specialty: '', interaction_type: 'Meeting',
  date: new Date().toISOString().split('T')[0], time: '',
  location: '', notes: '', follow_up: '',
  materials_shared: '', samples_distributed: '',
};

const SectionLabel = ({ icon, label }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
    <Box sx={{ color: '#2563eb', display: 'flex' }}>{icon}</Box>
    <Typography sx={{ fontWeight: 700, fontSize: '0.8rem', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.6px', fontFamily: 'Inter' }}>
      {label}
    </Typography>
  </Box>
);

export default function LogInteraction() {
  const dispatch = useDispatch();
  const { hcpResults, followup, compliance } = useSelector(s => s.interactions);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ open: false, msg: '', severity: 'success' });
  const [hcpQuery, setHcpQuery] = useState('');
  const [showHCPResults, setShowHCPResults] = useState(false);

  const handle = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  const onExtracted = (data) => {
    setForm(p => ({ ...p, ...Object.fromEntries(Object.entries(data).filter(([, v]) => v)) }));
    setToast({ open: true, msg: '✨ Form auto-filled from your conversation!', severity: 'success' });
  };

  const searchHCP = async () => {
    if (!hcpQuery.trim()) return;
    await dispatch(searchHCPs(hcpQuery));
    setShowHCPResults(true);
  };

  const selectHCP = (hcp) => {
    setForm(p => ({ ...p, hcp_name: hcp.name, hcp_specialty: hcp.specialty, location: hcp.hospital }));
    setShowHCPResults(false);
    setHcpQuery('');
  };

  const handleFollowup = async () => {
    if (!form.hcp_name || !form.notes) {
      setToast({ open: true, msg: 'Fill in HCP Name and Notes first', severity: 'warning' });
      return;
    }
    await dispatch(getFollowup({ hcp_name: form.hcp_name, notes: form.notes }));
  };

  const handleCompliance = async () => {
    if (!form.notes) {
      setToast({ open: true, msg: 'Fill in Notes first', severity: 'warning' });
      return;
    }
    const result = await dispatch(checkCompliance({ notes: form.notes }));
    if (result.payload) {
      setForm(p => ({ ...p, compliance_status: result.payload.status }));
    }
  };

  const handleSave = async () => {
    if (!form.hcp_name || !form.notes) {
      setToast({ open: true, msg: 'HCP Name and Notes are required', severity: 'error' });
      return;
    }
    setSaving(true);
    const result = await dispatch(createInteraction(form));
    setSaving(false);
    if (result.payload?.success) {
      setToast({ open: true, msg: `✅ Interaction logged! ID: #${result.payload.id}`, severity: 'success' });
      setForm(initialForm);
    } else {
      setToast({ open: true, msg: 'Failed to save. Check backend connection.', severity: 'error' });
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1440, mx: 'auto' }}>
      {/* Page Header */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 0.5 }}>
          <Box sx={{
            width: 42, height: 42, borderRadius: '12px',
            background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <EventNoteIcon sx={{ color: 'white', fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontFamily: 'Inter', color: '#0f172a', fontWeight: 800, lineHeight: 1.1 }}>
              Log HCP Interaction
            </Typography>
            <Typography sx={{ color: '#64748b', fontSize: '0.82rem', fontFamily: 'Inter' }}>
              Use the structured form or describe your visit to the AI
            </Typography>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* ── LEFT: Form ── */}
        <Grid item xs={12} lg={7}>
          <Paper sx={{ p: 0, borderRadius: 3, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
            {/* Form Header */}
            <Box sx={{ px: 3, py: 2, background: 'linear-gradient(135deg, #f8faff, #f1f5ff)', borderBottom: '1px solid #e8edf8' }}>
              <Typography sx={{ fontWeight: 700, fontFamily: 'Inter', color: '#1e293b', fontSize: '0.95rem' }}>
                Interaction Details
              </Typography>
              <Typography sx={{ color: '#94a3b8', fontFamily: 'Inter', fontSize: '0.75rem' }}>
                Fill manually or auto-fill using the AI chat
              </Typography>
            </Box>

            <Box sx={{ p: 3 }}>
              {/* HCP Search */}
              <Box sx={{
                mb: 3, p: 2.5, borderRadius: 2,
                background: 'linear-gradient(135deg, #eff6ff, #f5f3ff)',
                border: '1px solid #dbeafe',
              }}>
                <SectionLabel icon={<PersonSearchIcon sx={{ fontSize: 16 }} />} label="HCP Search" />
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField
                    size="small" fullWidth
                    placeholder="Search by name or specialty..."
                    value={hcpQuery}
                    onChange={e => setHcpQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && searchHCP()}
                  />
                  <Button
                    variant="contained" startIcon={<SearchIcon />}
                    onClick={searchHCP}
                    sx={{ whiteSpace: 'nowrap', px: 2, background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>
                    Search
                  </Button>
                </Box>

                {showHCPResults && hcpResults?.length > 0 && (
                  <Box sx={{ mt: 1.5, borderRadius: 2, border: '1px solid #dbeafe', overflow: 'hidden', background: 'white' }}>
                    {hcpResults.map((h, i) => (
                      <Box key={h.id} onClick={() => selectHCP(h)} sx={{
                        px: 2, py: 1.5, cursor: 'pointer',
                        borderBottom: i < hcpResults.length - 1 ? '1px solid #f1f5f9' : 'none',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        transition: 'all 0.1s',
                        '&:hover': { background: '#eff6ff' },
                      }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ width: 30, height: 30, fontSize: '0.75rem', background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
                            {h.name.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography sx={{ fontWeight: 600, fontFamily: 'Inter', fontSize: '0.83rem', color: '#1e293b' }}>{h.name}</Typography>
                            <Typography sx={{ fontFamily: 'Inter', fontSize: '0.72rem', color: '#64748b' }}>{h.hospital}</Typography>
                          </Box>
                        </Box>
                        <Chip label={h.specialty} size="small" sx={{ backgroundColor: '#dbeafe', color: '#1d4ed8', fontSize: '0.7rem' }} />
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>

              {/* Form Fields */}
              <Grid container spacing={2}>
                <Grid item xs={12} sm={8}>
                  <TextField label="HCP Name *" fullWidth size="small" value={form.hcp_name} onChange={handle('hcp_name')} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Type</InputLabel>
                    <Select value={form.interaction_type} label="Type" onChange={handle('interaction_type')}
                      sx={{ borderRadius: '10px', fontSize: '0.875rem', backgroundColor: 'white' }}>
                      {INTERACTION_TYPES.map(t => <MenuItem key={t} value={t} sx={{ fontFamily: 'Inter', fontSize: '0.875rem' }}>{t}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Specialty" fullWidth size="small" value={form.hcp_specialty} onChange={handle('hcp_specialty')} />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField label="Date" type="date" fullWidth size="small" value={form.date} onChange={handle('date')} InputLabelProps={{ shrink: true }} />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField label="Time" type="time" fullWidth size="small" value={form.time} onChange={handle('time')} InputLabelProps={{ shrink: true }} />
                </Grid>
                <Grid item xs={12}>
                  <TextField label="Location / Hospital" fullWidth size="small" value={form.location} onChange={handle('location')} />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Interaction Notes *" fullWidth multiline rows={4} size="small"
                    value={form.notes} onChange={handle('notes')}
                    placeholder="What was discussed during the interaction..."
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Materials Shared" fullWidth size="small" value={form.materials_shared} onChange={handle('materials_shared')} placeholder="e.g. Brochure, Clinical Study" />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Samples Distributed" fullWidth size="small" value={form.samples_distributed} onChange={handle('samples_distributed')} placeholder="e.g. 5 units of Drug X" />
                </Grid>
                <Grid item xs={12}>
                  <TextField label="Follow-up Actions" fullWidth multiline rows={2} size="small" value={form.follow_up} onChange={handle('follow_up')} placeholder="Next steps planned..." />
                </Grid>
              </Grid>

              <Divider sx={{ my: 2.5 }} />

              {/* Action Buttons */}
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                <Button
                  variant="contained" startIcon={saving ? <CircularProgress size={15} color="inherit" /> : <SaveIcon />}
                  onClick={handleSave} disabled={saving}
                  sx={{
                    px: 3, py: 1,
                    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                    '&:hover': { background: 'linear-gradient(135deg, #1d4ed8, #1e40af)' },
                    boxShadow: '0 4px 12px rgba(37,99,235,0.3)',
                  }}>
                  {saving ? 'Saving...' : 'Log Interaction'}
                </Button>
                <Button
                  variant="outlined" startIcon={<RecommendIcon />}
                  onClick={handleFollowup}
                  sx={{ px: 2, py: 1, color: '#7c3aed', borderColor: '#c4b5fd', '&:hover': { borderColor: '#7c3aed', background: '#f5f3ff' } }}>
                  Get Follow-up
                </Button>
                <Button
                  variant="outlined" startIcon={<VerifiedIcon />}
                  onClick={handleCompliance}
                  sx={{ px: 2, py: 1, color: '#059669', borderColor: '#a7f3d0', '&:hover': { borderColor: '#059669', background: '#ecfdf5' } }}>
                  Check Compliance
                </Button>
              </Box>

              {/* Follow-up Result */}
              {followup && (
                <Box sx={{
                  mt: 2.5, p: 2.5, borderRadius: 2,
                  background: 'linear-gradient(135deg, #f5f3ff, #ede9fe)',
                  border: '1px solid #c4b5fd',
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <RecommendIcon sx={{ color: '#7c3aed', fontSize: 18 }} />
                    <Typography sx={{ fontWeight: 700, color: '#5b21b6', fontFamily: 'Inter', fontSize: '0.85rem' }}>
                      AI Follow-up Recommendations
                    </Typography>
                  </Box>
                  <Typography sx={{ color: '#4c1d95', fontFamily: 'Inter', fontSize: '0.82rem', whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
                    {followup.recommendations}
                  </Typography>
                </Box>
              )}

              {/* Compliance Result */}
              {compliance && (
                <Box sx={{
                  mt: 2, p: 2.5, borderRadius: 2,
                  background: compliance.status === 'Approved' ? 'linear-gradient(135deg, #ecfdf5, #d1fae5)' : 'linear-gradient(135deg, #fffbeb, #fef3c7)',
                  border: `1px solid ${compliance.status === 'Approved' ? '#6ee7b7' : '#fcd34d'}`,
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <VerifiedIcon sx={{ color: compliance.status === 'Approved' ? '#059669' : '#d97706', fontSize: 18 }} />
                    <Typography sx={{ fontWeight: 700, fontFamily: 'Inter', fontSize: '0.85rem', color: compliance.status === 'Approved' ? '#065f46' : '#92400e' }}>
                      Compliance Check
                    </Typography>
                    <Chip label={compliance.status} size="small"
                      sx={{
                        ml: 1, fontSize: '0.7rem', fontWeight: 700,
                        backgroundColor: compliance.status === 'Approved' ? '#059669' : '#d97706',
                        color: 'white',
                      }} />
                  </Box>
                  <Typography sx={{ fontFamily: 'Inter', fontSize: '0.8rem', color: '#374151', lineHeight: 1.6 }}>
                    {compliance.details}
                  </Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* ── RIGHT: Chat ── */}
        <Grid item xs={12} lg={5}>
          <Paper sx={{
            borderRadius: 3, border: '1px solid #e2e8f0',
            height: { xs: 600, lg: '100%' }, minHeight: 600,
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
          }}>
            <ChatPanel onExtracted={onExtracted} />
          </Paper>
        </Grid>
      </Grid>

      <Snackbar
        open={toast.open} autoHideDuration={4000}
        onClose={() => setToast(p => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={toast.severity} sx={{ borderRadius: 2, fontFamily: 'Inter', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
          {toast.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
