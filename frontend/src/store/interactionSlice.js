import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API = 'http://localhost:8000/api';

export const fetchInteractions = createAsyncThunk('interactions/fetchAll', async () => {
  const res = await axios.get(`${API}/interactions`);
  return res.data;
});

export const createInteraction = createAsyncThunk('interactions/create', async (data) => {
  const res = await axios.post(`${API}/interactions`, data);
  return res.data;
});

export const extractFromText = createAsyncThunk('interactions/extract', async (text) => {
  const res = await axios.post(`${API}/extract`, { text });
  return res.data;
});

export const searchHCPs = createAsyncThunk('interactions/searchHCP', async (q) => {
  const res = await axios.get(`${API}/hcps/search?q=${q}`);
  return res.data;
});

export const getFollowup = createAsyncThunk('interactions/followup', async (data) => {
  const res = await axios.post(`${API}/followup`, data);
  return res.data;
});

export const checkCompliance = createAsyncThunk('interactions/compliance', async (data) => {
  const res = await axios.post(`${API}/compliance`, data);
  return res.data;
});

const interactionSlice = createSlice({
  name: 'interactions',
  initialState: {
    list: [],
    loading: false,
    extractedData: null,
    hcpResults: [],
    followup: null,
    compliance: null,
    chatHistory: [],
  },
  reducers: {
    setExtractedData: (state, action) => { state.extractedData = action.payload; },
    addChatMessage: (state, action) => { state.chatHistory.push(action.payload); },
    clearChat: (state) => { state.chatHistory = []; },
    clearExtracted: (state) => { state.extractedData = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInteractions.fulfilled, (state, action) => { state.list = action.payload; })
      .addCase(extractFromText.fulfilled, (state, action) => { state.extractedData = action.payload.data; })
      .addCase(searchHCPs.fulfilled, (state, action) => { state.hcpResults = action.payload.hcps || []; })
      .addCase(getFollowup.fulfilled, (state, action) => { state.followup = action.payload; })
      .addCase(checkCompliance.fulfilled, (state, action) => { state.compliance = action.payload; });
  },
});

export const { setExtractedData, addChatMessage, clearChat, clearExtracted } = interactionSlice.actions;
export default interactionSlice.reducer;
