import os
import json
from typing import TypedDict, Annotated
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from langchain_core.tools import tool
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from dotenv import load_dotenv
from database import SessionLocal, Interaction, HCP
from datetime import datetime

load_dotenv()

llm = ChatGroq(
    api_key=os.getenv("GROQ_API_KEY"),
    model="llama-3.3-70b-versatile",
    temperature=0.2,
)

# ── Tool 1: Log Interaction ─────────────────────────────────────────────
@tool
def log_interaction(
    hcp_name: str,
    interaction_type: str,
    date: str,
    notes: str,
    location: str = "",
    hcp_specialty: str = "",
    materials_shared: str = "",
    samples_distributed: str = "",
    follow_up: str = "",
) -> dict:
    """Log a new interaction with an HCP. Summarizes and saves to database."""
    db = SessionLocal()
    try:
        summary_response = llm.invoke([HumanMessage(content=f"Summarize this medical sales interaction in 1-2 sentences: {notes}")])
        summary = summary_response.content
        interaction = Interaction(
            hcp_name=hcp_name, hcp_specialty=hcp_specialty,
            interaction_type=interaction_type, date=date,
            location=location, notes=notes, summary=summary,
            follow_up=follow_up, materials_shared=materials_shared,
            samples_distributed=samples_distributed, compliance_status="Approved",
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        return {"success": True, "id": interaction.id, "summary": summary, "message": f"Interaction with {hcp_name} logged successfully."}
    except Exception as e:
        db.rollback()
        return {"success": False, "error": str(e)}
    finally:
        db.close()

# ── Tool 2: Edit Interaction ────────────────────────────────────────────
@tool
def edit_interaction(interaction_id: int, field: str, value: str) -> dict:
    """Edit a specific field of an existing logged interaction by its ID."""
    db = SessionLocal()
    try:
        interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if not interaction:
            return {"success": False, "error": f"Interaction {interaction_id} not found."}
        setattr(interaction, field, value)
        interaction.updated_at = datetime.utcnow()
        db.commit()
        return {"success": True, "message": f"Updated {field} for interaction {interaction_id}."}
    except Exception as e:
        db.rollback()
        return {"success": False, "error": str(e)}
    finally:
        db.close()

# ── Tool 3: HCP Search ──────────────────────────────────────────────────
@tool
def hcp_search(query: str) -> dict:
    """Search for Healthcare Professionals by name or specialty."""
    db = SessionLocal()
    try:
        results = db.query(HCP).filter(
            (HCP.name.ilike(f"%{query}%")) | (HCP.specialty.ilike(f"%{query}%"))
        ).limit(5).all()
        hcps = [{"id": h.id, "name": h.name, "specialty": h.specialty, "hospital": h.hospital, "location": h.location} for h in results]
        return {"success": True, "hcps": hcps, "count": len(hcps)}
    except Exception as e:
        return {"success": False, "error": str(e)}
    finally:
        db.close()

# ── Tool 4: Follow-up Recommendation ───────────────────────────────────
@tool
def followup_recommendation(hcp_name: str, last_interaction_notes: str) -> dict:
    """Generate AI follow-up recommendations based on last interaction."""
    prompt = f"""You are a medical sales AI. Based on this interaction with {hcp_name}:
"{last_interaction_notes}"
Provide 3 specific, actionable follow-up recommendations for the sales rep."""
    response = llm.invoke([HumanMessage(content=prompt)])
    return {"success": True, "hcp_name": hcp_name, "recommendations": response.content}

# ── Tool 5: Compliance Checker ──────────────────────────────────────────
@tool
def compliance_checker(interaction_notes: str) -> dict:
    """Check if interaction notes comply with pharmaceutical sales regulations."""
    prompt = f"""You are a pharmaceutical compliance officer. Review these notes:
"{interaction_notes}"
Check for off-label promotion, inappropriate claims, missing disclosures.
Respond with STATUS (Approved/Flagged/Rejected) and brief reason."""
    response = llm.invoke([HumanMessage(content=prompt)])
    content = response.content
    if "approved" in content.lower():
        status = "Approved"
    elif "rejected" in content.lower():
        status = "Rejected"
    else:
        status = "Flagged"
    return {"success": True, "status": status, "details": content}

# ── LangGraph Agent ─────────────────────────────────────────────────────
tools = [log_interaction, edit_interaction, hcp_search, followup_recommendation, compliance_checker]
llm_with_tools = llm.bind_tools(tools)

class AgentState(TypedDict):
    messages: list

def agent_node(state: AgentState):
    system = SystemMessage(content="""You are an AI assistant for a medical CRM.
Help sales reps log interactions with Healthcare Professionals (HCPs).
When a user describes an interaction, extract: HCP name, specialty, interaction type (Meeting/Call/Email/Conference), date, location, notes, materials shared, samples distributed, follow-up actions.
Use tools to help. Be professional and concise.""")
    messages = [system] + state["messages"]
    response = llm_with_tools.invoke(messages)
    return {"messages": state["messages"] + [response]}

def should_continue(state: AgentState):
    last = state["messages"][-1]
    if hasattr(last, "tool_calls") and last.tool_calls:
        return "tools"
    return END

tool_node = ToolNode(tools)
graph = StateGraph(AgentState)
graph.add_node("agent", agent_node)
graph.add_node("tools", tool_node)
graph.set_entry_point("agent")
graph.add_conditional_edges("agent", should_continue, {"tools": "tools", END: END})
graph.add_edge("tools", "agent")
app_graph = graph.compile()

def run_agent(user_message: str, history: list = []):
    messages = history + [HumanMessage(content=user_message)]
    result = app_graph.invoke({"messages": messages})
    last = result["messages"][-1]
    return last.content
