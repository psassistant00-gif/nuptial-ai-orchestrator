"""
FastAPI routes for the agent approval webhook.
Mount this router in the main Nuptial AI app under /api/agent/

Pankhury taps Approve or Reject in WhatsApp → link hits this route →
pending_approvals.json updated → waiting agent action proceeds.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from .permission_gate import process_approval_webhook, list_actions, PENDING_APPROVALS
import json

router = APIRouter(prefix="/api/agent", tags=["agent-permissions"])


class ApprovalDecision(BaseModel):
    execution_id: str
    approved: bool


@router.post("/approve/{execution_id}")
def approve_action(execution_id: str, action: str = "approve"):
    """
    Called by WhatsApp approval link.
    ?action=approve or ?action=reject
    """
    approved = action.lower() == "approve"
    result = process_approval_webhook(execution_id, approved)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result


@router.post("/decision")
def decision(body: ApprovalDecision):
    """Programmatic approval decision (for testing / internal use)."""
    result = process_approval_webhook(body.execution_id, body.approved)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result


@router.get("/pending")
def get_pending():
    """List all pending approval requests."""
    if not PENDING_APPROVALS.exists():
        return {"pending": []}
    all_items = json.loads(PENDING_APPROVALS.read_text())
    return {"pending": [i for i in all_items if i.get("status") == "pending"]}


@router.get("/actions")
def get_actions(agent: str = None):
    """List all registered agent actions with their permission levels."""
    return {"actions": list_actions(agent)}
