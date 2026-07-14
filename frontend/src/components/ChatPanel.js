import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, TextField, IconButton, Typography, Paper,
  CircularProgress, Chip, Tooltip, Avatar
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import axios from 'axios';
import { addChatMessage, extractFromText } from '../store/interactionSlice';

const suggestions = [
  "Met Dr. Patel at Apollo today, discussed Cardivex cardiac drug",
  "Phone call with Dr. Mehta about oncology drug pipeline",
  "Email follow-up sent to Dr. Sharma regarding clinical trial data",
];

export default function ChatPanel({ onExtracted }) {
  const dispatch = useDispatch();
  const { chatHistory } = useSelector(s => s.interactions);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, loading]);

  const send = async (text) => {
    const msg = text || input;
    if (!msg.trim()) return;
    dispatch(addChatMessage({ role: 'user', content: msg }));
    setInput('');
    setLoading(true);
    try {
      const history = chatHistory.map(m => ({ role: m.role, content: m.content }));
      const res = await axios.post('http://localhost:8000/api/chat', { message: msg, history });
      dispatch(addChatMessage({ role: 'assistant', content: res.data.response }));
    } catch {
      dispatch(addChatMessage({ role: 'assistant', content: 'Connection error. Please check the backend is running.' }));
    }
    setLoading(false);
  };

  const autoFill = async () => {
    const allText = chatHistory.map(m => m.content).join('\n');
    const result = await dispatch(extractFromText(allText));
    if (result.payload?.data) onExtracted(result.payload.data);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#fff', borderRadius: 2 }}>

      {/* Header */}
      <Box sx={{
        p: 2.5,
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        borderRadius: '16px 16px 0 0',
        position: 'relative', overflow: 'hidden',
      }}>
        <Box sx={{
          position: 'absolute', top: -20, right: -20, width: 100, height: 100,
          borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.05)',
        }} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
          <Box sx={{
            width: 36, height: 36, borderRadius: '10px',
            background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <SmartToyIcon sx={{ color: 'white', fontSize: 20 }} />
          </Box>
          <Box>
            <Typography sx={{ color: 'white', fontWeight: 700, fontFamily: 'Inter', fontSize: '0.95rem' }}>
              AI Assistant
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#4ade80', animation: 'pulse 2s infinite' }} />
              <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.7rem', fontFamily: 'Inter' }}>
                Gemma2-9B via Groq
              </Typography>
            </Box>
          </Box>
          <Chip label="LangGraph" size="small" sx={{
            ml: 'auto', backgroundColor: 'rgba(255,255,255,0.15)',
            color: 'white', fontSize: '0.65rem', height: 22,
          }} />
        </Box>
        <Typography sx={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.75rem', fontFamily: 'Inter' }}>
          Describe your interaction — AI will extract and fill the form
        </Typography>
      </Box>

      {/* Messages */}
      <Box sx={{
        flex: 1, overflowY: 'auto', p: 2,
        display: 'flex', flexDirection: 'column', gap: 2,
        background: 'linear-gradient(180deg, #fafbff 0%, #f8faff 100%)',
        minHeight: 0,
      }}>
        {chatHistory.length === 0 && (
          <Box sx={{ mt: 2 }}>
            <Box sx={{
              textAlign: 'center', mb: 3, p: 3,
              background: 'rgba(79,70,229,0.05)', borderRadius: 3,
              border: '1px dashed rgba(79,70,229,0.2)',
            }}>
              <SmartToyIcon sx={{ fontSize: 40, color: '#a5b4fc', mb: 1 }} />
              <Typography sx={{ color: '#6366f1', fontWeight: 600, fontFamily: 'Inter', fontSize: '0.85rem', mb: 0.5 }}>
                Chat with your AI Assistant
              </Typography>
              <Typography sx={{ color: '#94a3b8', fontFamily: 'Inter', fontSize: '0.75rem' }}>
                Describe your HCP interaction in natural language
              </Typography>
            </Box>
            <Typography sx={{ color: '#94a3b8', fontFamily: 'Inter', fontSize: '0.72rem', mb: 1, px: 0.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Try these examples
            </Typography>
            {suggestions.map((s, i) => (
              <Box key={i} onClick={() => send(s)} sx={{
                p: 1.5, mb: 1, borderRadius: 2, cursor: 'pointer',
                background: 'white', border: '1px solid #e2e8f0',
                fontSize: '0.78rem', color: '#475569', fontFamily: 'Inter',
                transition: 'all 0.15s',
                '&:hover': { borderColor: '#6366f1', color: '#4f46e5', background: '#f5f3ff', transform: 'translateX(4px)' },
              }}>
                💬 {s}
              </Box>
            ))}
          </Box>
        )}

        {chatHistory.map((msg, i) => (
          <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {msg.role === 'assistant' && (
              <Avatar sx={{ width: 28, height: 28, background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', fontSize: 14 }}>
                <SmartToyIcon sx={{ fontSize: 16 }} />
              </Avatar>
            )}
            <Paper elevation={0} sx={{
              p: '10px 14px',
              maxWidth: '82%',
              borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
              background: msg.role === 'user'
                ? 'linear-gradient(135deg, #2563eb, #1d4ed8)'
                : 'white',
              color: msg.role === 'user' ? 'white' : '#1e293b',
              border: msg.role === 'user' ? 'none' : '1px solid #e2e8f0',
              boxShadow: msg.role === 'user' ? '0 2px 8px rgba(37,99,235,0.25)' : '0 1px 4px rgba(0,0,0,0.05)',
            }}>
              <Typography sx={{ fontFamily: 'Inter', fontSize: '0.83rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {msg.content}
              </Typography>
            </Paper>
            {msg.role === 'user' && (
              <Avatar sx={{ width: 28, height: 28, background: 'linear-gradient(135deg, #0ea5e9, #2563eb)', fontSize: 14 }}>
                <PersonIcon sx={{ fontSize: 16 }} />
              </Avatar>
            )}
          </Box>
        ))}

        {loading && (
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
            <Avatar sx={{ width: 28, height: 28, background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', fontSize: 14 }}>
              <SmartToyIcon sx={{ fontSize: 16 }} />
            </Avatar>
            <Paper elevation={0} sx={{
              p: '12px 16px', borderRadius: '4px 16px 16px 16px',
              border: '1px solid #e2e8f0', background: 'white',
              display: 'flex', alignItems: 'center', gap: 1,
            }}>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {[0, 1, 2].map(i => (
                  <Box key={i} sx={{
                    width: 7, height: 7, borderRadius: '50%', backgroundColor: '#a5b4fc',
                    animation: `bounce 1.2s ${i * 0.2}s infinite`,
                    '@keyframes bounce': {
                      '0%, 80%, 100%': { transform: 'scale(0.7)', opacity: 0.4 },
                      '40%': { transform: 'scale(1)', opacity: 1 },
                    },
                  }} />
                ))}
              </Box>
              <Typography sx={{ color: '#94a3b8', fontSize: '0.75rem', fontFamily: 'Inter' }}>Thinking...</Typography>
            </Paper>
          </Box>
        )}
        <div ref={bottomRef} />
      </Box>

      {/* Auto-fill button */}
      {chatHistory.length > 0 && (
        <Box sx={{ px: 2, py: 1, background: '#fafbff', borderTop: '1px solid #f1f5f9' }}>
          <Box onClick={autoFill} sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1,
            p: 1.2, borderRadius: 2, cursor: 'pointer',
            background: 'linear-gradient(135deg, rgba(79,70,229,0.08), rgba(124,58,237,0.08))',
            border: '1px solid rgba(99,102,241,0.2)',
            transition: 'all 0.15s',
            '&:hover': { background: 'linear-gradient(135deg, rgba(79,70,229,0.15), rgba(124,58,237,0.15))', borderColor: '#6366f1' },
          }}>
            <AutoFixHighIcon sx={{ fontSize: 16, color: '#6366f1' }} />
            <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#4f46e5', fontFamily: 'Inter' }}>
              Auto-fill form from conversation
            </Typography>
          </Box>
        </Box>
      )}

      {/* Input */}
      <Box sx={{ p: 2, borderTop: '1px solid #f1f5f9', backgroundColor: 'white', borderRadius: '0 0 16px 16px', display: 'flex', gap: 1 }}>
        <TextField
          fullWidth size="small"
          placeholder="Describe your interaction..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
          multiline maxRows={3}
        />
        <IconButton onClick={() => send()} disabled={loading || !input.trim()} sx={{
          width: 40, height: 40, alignSelf: 'flex-end',
          background: input.trim() ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' : '#e2e8f0',
          color: input.trim() ? 'white' : '#94a3b8',
          borderRadius: '10px', transition: 'all 0.15s',
          '&:hover': { background: input.trim() ? 'linear-gradient(135deg, #1d4ed8, #1e40af)' : '#e2e8f0', transform: input.trim() ? 'scale(1.05)' : 'none' },
          '&:disabled': { background: '#e2e8f0', color: '#cbd5e1' },
        }}>
          <SendIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>
    </Box>
  );
}
