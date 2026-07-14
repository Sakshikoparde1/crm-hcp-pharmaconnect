from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from database import get_db, init_db, Interaction, HCP
from agent import run_agent, log_interaction, edit_interaction, hcp_search, followup_recommendation, compliance_checker
from datetime import datetime

app = FastAPI(title="CRM HCP API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    init_db()

# ─── Schemas ──────────────────────────────────────────────────────────────
class ChatMessage(BaseModel):
    message: str
    history: Optional[List[dict]] = []

class InteractionCreate(BaseModel):
    hcp_name: str
    hcp_specialty: Optional[str] = ""
    interaction_type: str
    date: str
    time: Optional[str] = ""
    location: Optional[str] = ""
    notes: str
    follow_up: Optional[str] = ""
    materials_shared: Optional[str] = ""
    samples_distributed: Optional[str] = ""

class InteractionUpdate(BaseModel):
    field: str
    value: str

class ExtractRequest(BaseModel):
    text: str

# ─── Chat Endpoint ────────────────────────────────────────────────────────
@app.post("/api/chat")
def chat(body: ChatMessage):
    from langchain_core.messages import HumanMessage, AIMessage
    history = []
    for msg in body.history:
        if msg.get("role") == "user":
            history.append(HumanMessage(content=msg["content"]))
        else:
            history.append(AIMessage(content=msg["content"]))
    response = run_agent(body.message, history)
    return {"response": response}

# ─── Extract Form Data from Text ──────────────────────────────────────────
@app.post("/api/extract")
def extract(body: ExtractRequest):
    from langchain_groq import ChatGroq
    from langchain_core.messages import HumanMessage
    import os, json
    llm = ChatGroq(api_key=os.getenv("GROQ_API_KEY"), model="llama-3.3-70b-versatile", temperature=0)
    prompt = f"""Extract interaction details from this text and return ONLY valid JSON:
"{body.text}"

Return this exact JSON structure:
{{
  "hcp_name": "",
  "hcp_specialty": "",
  "interaction_type": "Meeting",
  "date": "",
  "location": "",
  "notes": "",
  "follow_up": "",
  "materials_shared": "",
  "samples_distributed": ""
}}
Only return the JSON, nothing else."""
    response = llm.invoke([HumanMessage(content=prompt)])
    try:
        text = response.content.strip()
        if "```" in text:
            text = text.split("```")[1].replace("json", "").strip()
        data = json.loads(text)
        return {"success": True, "data": data}
    except:
        return {"success": False, "data": {}}

# ─── Interactions CRUD ────────────────────────────────────────────────────
@app.get("/api/interactions")
def get_interactions(db: Session = Depends(get_db)):
    interactions = db.query(Interaction).order_by(Interaction.created_at.desc()).all()
    return interactions

@app.post("/api/interactions")
def create_interaction(body: InteractionCreate, db: Session = Depends(get_db)):
    result = log_interaction.invoke({
        "hcp_name": body.hcp_name,
        "hcp_specialty": body.hcp_specialty,
        "interaction_type": body.interaction_type,
        "date": body.date,
        "location": body.location,
        "notes": body.notes,
        "follow_up": body.follow_up,
        "materials_shared": body.materials_shared,
        "samples_distributed": body.samples_distributed,
    })
    return result

@app.put("/api/interactions/{interaction_id}")
def update_interaction(interaction_id: int, body: InteractionUpdate):
    result = edit_interaction.invoke({"interaction_id": interaction_id, "field": body.field, "value": body.value})
    return result

@app.delete("/api/interactions/{interaction_id}")
def delete_interaction(interaction_id: int, db: Session = Depends(get_db)):
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(interaction)
    db.commit()
    return {"success": True}

# ─── HCP Search ───────────────────────────────────────────────────────────
@app.get("/api/hcps/search")
def search_hcps(q: str):
    return hcp_search.invoke({"query": q})

@app.get("/api/hcps")
def get_hcps(db: Session = Depends(get_db)):
    return db.query(HCP).all()

# ─── Follow-up Recommendation ─────────────────────────────────────────────
@app.post("/api/followup")
def get_followup(body: dict):
    return followup_recommendation.invoke({
        "hcp_name": body.get("hcp_name"),
        "last_interaction_notes": body.get("notes")
    })

# ─── Compliance Check ─────────────────────────────────────────────────────
@app.post("/api/compliance")
def check_compliance(body: dict):
    return compliance_checker.invoke({"interaction_notes": body.get("notes")})

@app.get("/")
def root():
    return {"status": "CRM HCP API running"}
