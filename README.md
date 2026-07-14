# PharmaConnect CRM – AI-First HCP Interaction Module

An AI-powered CRM system for medical sales representatives to log, manage, and analyze interactions with Healthcare Professionals (HCPs) using conversational AI and structured forms.

> **Built for Round 1 Technical Assignment**
> LangGraph + Groq LLM are mandatory and fully integrated.

---

## Live Demo

![PharmaConnect CRM](https://img.shields.io/badge/Status-Working-brightgreen)
![LangGraph](https://img.shields.io/badge/AI-LangGraph-purple)
![Groq](https://img.shields.io/badge/LLM-Llama%203.3%2070B-orange)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Redux Toolkit |
| Backend | Python + FastAPI |
| AI Framework | LangGraph |
| LLM | Groq — Llama 3.3 70B Versatile |
| Database | PostgreSQL |
| Font | Google Inter |

---

## Features

- **Dual Input Mode** — Log interactions via structured form or conversational AI chat
- **AI Auto-fill** — Describe your visit in plain English, AI extracts and fills the form
- **5 LangGraph Tools** — Full AI agent workflow with tool calling
- **Real-time Compliance Check** — AI reviews interaction notes for regulatory compliance
- **Smart Follow-up** — AI generates personalized next-step recommendations
- **HCP Search** — Search healthcare professionals by name or specialty
- **Interaction History** — View, edit, and delete all logged interactions

---

## Project Structure

```
crm-hcp/
├── backend/
│   ├── main.py          # FastAPI app, all API routes
│   ├── agent.py         # LangGraph agent + 5 tools
│   ├── database.py      # SQLAlchemy models, PostgreSQL setup
│   ├── requirements.txt
│   └── .env
└── frontend/
    ├── src/
    │   ├── App.js
    │   ├── pages/
    │   │   ├── LogInteraction.js   # Main form + chat screen
    │   │   └── InteractionList.js  # All interactions table
    │   ├── components/
    │   │   ├── ChatPanel.js        # AI chat interface
    │   │   └── Navbar.js
    │   └── store/
    │       ├── index.js            # Redux store
    │       └── interactionSlice.js # Redux actions + thunks
    └── package.json
```

---

## LangGraph AI Agent — 5 Tools

### Tool 1: `log_interaction` (Mandatory)
Captures interaction data, uses LLM to summarize conversation, extracts entities, and saves to PostgreSQL.
```
Input  → HCP name, notes, date, type, location
Process → Groq LLM summarizes notes in 1-2 sentences
Output → Saved interaction with summary + ID
```

### Tool 2: `edit_interaction` (Mandatory)
Modifies any field of a previously logged interaction by ID.
```
Input  → interaction_id, field name, new value
Process → SQLAlchemy UPDATE query
Output → Confirmation of update
```

### Tool 3: `hcp_search`
Searches the HCP database by name or specialty using fuzzy matching.
```
Input  → search query string
Process → PostgreSQL ILIKE query
Output → List of matching HCPs with hospital and specialty
```

### Tool 4: `followup_recommendation`
Generates AI-powered follow-up action recommendations based on last interaction notes.
```
Input  → HCP name, last interaction notes
Process → Groq LLM generates 3 actionable recommendations
Output → Personalized follow-up plan
```

### Tool 5: `compliance_checker`
Reviews interaction notes for pharmaceutical regulatory compliance.
```
Input  → Interaction notes text
Process → Groq LLM checks for off-label promotion, missing disclosures
Output → Status (Approved/Flagged/Rejected) + detailed reason
```

---

## How the LangGraph Agent Works

```
User Message
     │
     ▼
┌─────────────┐
│ agent_node  │ ◄─────────────────┐
│ Llama 3.3   │                   │
└──────┬──────┘                   │
       │                          │
  Has tool_calls?                 │
       │                          │
   YES │              NO          │
       ▼               ▼          │
┌─────────────┐   Return final    │
│  tool_node  │   response to     │
│  executes   │   user            │
│  the tool   │                   │
└──────┬──────┘                   │
       └──────────────────────────┘
```

---

## Setup & Installation

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 16
- Groq API Key (free at console.groq.com)

### Backend Setup

```bash
cd crm-hcp/backend

# Create virtual environment
py -3.11 -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env with your credentials
```

**.env file:**
```
GROQ_API_KEY=your_groq_api_key_here
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/crm_hcp
```

**Create the database:**
```bash
psql -U postgres -c "CREATE DATABASE crm_hcp;"
```

**Start the backend:**
```bash
venv\Scripts\uvicorn main:app --reload --port 8000
```

Backend runs at: `http://localhost:8000`
API docs at: `http://localhost:8000/docs`

---

### Frontend Setup

```bash
cd crm-hcp/frontend

npm install --legacy-peer-deps
npm start
```

Frontend runs at: `http://localhost:3000`

---

## API Endpoints

| Method | Endpoint | Description | LangGraph Tool |
|--------|----------|-------------|----------------|
| POST | `/api/chat` | AI conversational chat | Agent |
| POST | `/api/extract` | Extract form data from text | LLM |
| GET | `/api/interactions` | Get all interactions | — |
| POST | `/api/interactions` | Log new interaction | Tool 1 |
| PUT | `/api/interactions/{id}` | Edit interaction | Tool 2 |
| DELETE | `/api/interactions/{id}` | Delete interaction | — |
| GET | `/api/hcps/search?q=` | Search HCPs | Tool 3 |
| POST | `/api/followup` | Get follow-up recommendations | Tool 4 |
| POST | `/api/compliance` | Check compliance | Tool 5 |

---

## How to Use

### Method 1 — Structured Form
1. Search for an HCP or type their name directly
2. Fill in interaction type, date, location, notes
3. Add materials shared and samples distributed
4. Click **Log Interaction** — AI auto-summarizes and saves

### Method 2 — AI Chat
1. Type your interaction description in the chat panel
2. Example: *"Met Dr. Patel at Apollo today, discussed Cardivex cardiac drug, she was interested and asked for clinical data"*
3. Click **Auto-fill form from conversation**
4. Form gets populated automatically
5. Review and click **Log Interaction**

---

## Database Schema

**interactions**
```
id, hcp_name, hcp_specialty, interaction_type, date, time,
location, notes, summary, follow_up, materials_shared,
samples_distributed, compliance_status, created_at, updated_at
```

**hcps**
```
id, name, specialty, hospital, location, email, phone
```

---

## Seeded HCP Data

The database auto-seeds with these HCPs on first run:
- Dr. Aisha Patel — Cardiologist, Apollo Hospital, Mumbai
- Dr. Raj Mehta — Oncologist, Tata Memorial, Mumbai
- Dr. Priya Sharma — Neurologist, AIIMS, Delhi
- Dr. Suresh Kumar — Diabetologist, Fortis, Bangalore
- Dr. Neha Singh — Pulmonologist, Max Hospital, Delhi
