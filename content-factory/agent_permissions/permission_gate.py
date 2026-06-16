"""
PSPL Permissioned Agent Action Framework
=========================================
Every agent action runs through a permission gate before execution.

Permission levels (ascending trust):
  VIEW        — read data, return to human. Nothing changes.
  DRAFT       — generate output, write to draft folder. Nothing sent/published.
  SUGGEST     — analyse + recommend next step with reasoning. Human decides.
  APPROVE     — prepare full execution plan, require explicit approval, then execute.
  AUTO        — execute autonomously within defined safe parameters.

Each action declares its level. The runtime enforces it.
Approval flows via WhatsApp webhook (or CLI fallback).
Full audit log written for every action — view, draft, suggest, approve, execute.
"""

from __future__ import annotations

import json
import logging
import os
import time
import uuid
from dataclasses import dataclass, field, asdict
from datetime import datetime
from enum import Enum
from pathlib import Path
from typing import Any, Callable, Optional

logger = logging.getLogger(__name__)

AUDIT_LOG = Path(__file__).parent.parent / "output" / "audit_log.jsonl"
PENDING_APPROVALS = Path(__file__).parent.parent / "output" / "pending_approvals.json"


# ---------------------------------------------------------------------------
# Permission level definitions
# ---------------------------------------------------------------------------

class PermissionLevel(Enum):
    VIEW    = 1   # Read only. Nothing written or sent.
    DRAFT   = 2   # Write to draft folder. Nothing sent.
    SUGGEST = 3   # Recommend action with reasoning. Human decides.
    APPROVE = 4   # Execute after explicit human approval.
    AUTO    = 5   # Execute autonomously (low-risk, reversible actions only).


# Risk assessment for AUTO actions — anything outside these bounds escalates to APPROVE
AUTO_SAFE_PARAMETERS = {
    "max_cost_inr": 0,            # No spend without approval
    "reversible": True,           # Must be reversible (draft, not send)
    "blast_radius": "local",      # Only affects local files or internal systems
    "external_publish": False,    # Never publish to external platform without approval
    "data_write": "internal",     # Only write to internal PSPL systems
}


# ---------------------------------------------------------------------------
# Action registry — all agent actions declared here
# ---------------------------------------------------------------------------

@dataclass
class AgentAction:
    agent: str                           # e.g. "content", "pr", "sales", "ceo"
    action_id: str                       # unique snake_case identifier
    description: str                     # human-readable one-liner
    permission_level: PermissionLevel
    reversible: bool = True
    estimated_cost_inr: int = 0
    blast_radius: str = "local"         # local | internal | external
    tags: list[str] = field(default_factory=list)


# Master registry of all PSPL agent actions
ACTION_REGISTRY: dict[str, AgentAction] = {

    # ── CONTENT AGENT ─────────────────────────────────────────────────────
    "content.read_calendar":        AgentAction("content", "content.read_calendar",
        "Read today's row from PSPL Media Operating System",
        PermissionLevel.VIEW, reversible=True, blast_radius="local"),

    "content.generate_caption":     AgentAction("content", "content.generate_caption",
        "Generate Instagram caption and hashtag set",
        PermissionLevel.DRAFT, reversible=True, blast_radius="local"),

    "content.generate_reel_script": AgentAction("content", "content.generate_reel_script",
        "Generate Reel script and shot list",
        PermissionLevel.DRAFT, reversible=True, blast_radius="local"),

    "content.generate_linkedin":    AgentAction("content", "content.generate_linkedin",
        "Generate PS LinkedIn post (hook + body + ending)",
        PermissionLevel.DRAFT, reversible=True, blast_radius="local"),

    "content.generate_pinterest":   AgentAction("content", "content.generate_pinterest",
        "Generate Pinterest pin copy batch",
        PermissionLevel.DRAFT, reversible=True, blast_radius="local"),

    "content.create_canva_asset":   AgentAction("content", "content.create_canva_asset",
        "Create visual asset from PSPL brand template in Canva",
        PermissionLevel.DRAFT, reversible=True, blast_radius="internal",
        tags=["canva", "visual"]),

    "content.schedule_post":        AgentAction("content", "content.schedule_post",
        "Schedule approved post in Buffer",
        PermissionLevel.APPROVE, reversible=False, blast_radius="external",
        tags=["buffer", "publish"]),

    "content.publish_post":         AgentAction("content", "content.publish_post",
        "Publish post immediately to Instagram / LinkedIn / Pinterest",
        PermissionLevel.APPROVE, reversible=False, blast_radius="external",
        tags=["publish", "live"]),

    "content.auto_save_draft":      AgentAction("content", "content.auto_save_draft",
        "Save generated assets to output folder",
        PermissionLevel.AUTO, reversible=True, blast_radius="local"),

    # ── PR AGENT ──────────────────────────────────────────────────────────
    "pr.research_targets":          AgentAction("pr", "pr.research_targets",
        "Research and identify target publications and contacts",
        PermissionLevel.VIEW, reversible=True, blast_radius="local"),

    "pr.draft_pitch":               AgentAction("pr", "pr.draft_pitch",
        "Draft PR pitch email for target publication",
        PermissionLevel.DRAFT, reversible=True, blast_radius="local"),

    "pr.suggest_angle":             AgentAction("pr", "pr.suggest_angle",
        "Suggest strongest PR angle and publication match",
        PermissionLevel.SUGGEST, reversible=True, blast_radius="local"),

    "pr.send_pitch":                AgentAction("pr", "pr.send_pitch",
        "Send pitch email to target publication",
        PermissionLevel.APPROVE, reversible=False, blast_radius="external",
        tags=["email", "external"]),

    "pr.send_follow_up":            AgentAction("pr", "pr.send_follow_up",
        "Send follow-up email to previously pitched publication",
        PermissionLevel.APPROVE, reversible=False, blast_radius="external",
        tags=["email", "external"]),

    # ── CEO / SOL AGENT ───────────────────────────────────────────────────
    "ceo.read_dashboard":           AgentAction("ceo", "ceo.read_dashboard",
        "Read and summarise CEO dashboard metrics",
        PermissionLevel.VIEW, reversible=True, blast_radius="local"),

    "ceo.draft_response":           AgentAction("ceo", "ceo.draft_response",
        "Draft email or message response for CEO review",
        PermissionLevel.DRAFT, reversible=True, blast_radius="local"),

    "ceo.suggest_priority":         AgentAction("ceo", "ceo.suggest_priority",
        "Analyse situation and suggest highest-priority next action",
        PermissionLevel.SUGGEST, reversible=True, blast_radius="local"),

    "ceo.send_client_email":        AgentAction("ceo", "ceo.send_client_email",
        "Send approved email to client",
        PermissionLevel.APPROVE, reversible=False, blast_radius="external",
        tags=["email", "client", "external"]),

    "ceo.update_crm":               AgentAction("ceo", "ceo.update_crm",
        "Update CRM record (lead stage, notes, tags)",
        PermissionLevel.APPROVE, reversible=True, blast_radius="internal"),

    "ceo.auto_categorise_lead":     AgentAction("ceo", "ceo.auto_categorise_lead",
        "Auto-tag and categorise inbound lead from inquiry form",
        PermissionLevel.AUTO, reversible=True, blast_radius="internal",
        tags=["crm", "auto"]),

    # ── SALES AGENT ───────────────────────────────────────────────────────
    "sales.read_pipeline":          AgentAction("sales", "sales.read_pipeline",
        "Read and summarise current sales pipeline",
        PermissionLevel.VIEW, reversible=True, blast_radius="local"),

    "sales.draft_proposal":         AgentAction("sales", "sales.draft_proposal",
        "Draft wedding planning proposal for prospect",
        PermissionLevel.DRAFT, reversible=True, blast_radius="local"),

    "sales.suggest_follow_up":      AgentAction("sales", "sales.suggest_follow_up",
        "Suggest optimal follow-up action for stalled lead",
        PermissionLevel.SUGGEST, reversible=True, blast_radius="local"),

    "sales.send_proposal":          AgentAction("sales", "sales.send_proposal",
        "Send approved proposal to prospect",
        PermissionLevel.APPROVE, reversible=False, blast_radius="external",
        tags=["email", "proposal", "external"]),

    "sales.auto_send_reminder":     AgentAction("sales", "sales.auto_send_reminder",
        "Auto-send pre-approved follow-up reminder to warm lead",
        PermissionLevel.AUTO, reversible=False, blast_radius="external",
        tags=["auto", "email"]),

    # ── HOSPITALITY / GUEST AGENT ─────────────────────────────────────────
    "guest.read_guestlist":         AgentAction("guest", "guest.read_guestlist",
        "Read guest list and flag outstanding RSVPs or dietary needs",
        PermissionLevel.VIEW, reversible=True, blast_radius="local"),

    "guest.draft_communication":    AgentAction("guest", "guest.draft_communication",
        "Draft guest communication (arrival instructions, schedules)",
        PermissionLevel.DRAFT, reversible=True, blast_radius="local"),

    "guest.send_guest_message":     AgentAction("guest", "guest.send_guest_message",
        "Send approved message to guest or guest group",
        PermissionLevel.APPROVE, reversible=False, blast_radius="external",
        tags=["whatsapp", "guest"]),

    "guest.auto_send_rsvp_reminder":AgentAction("guest", "guest.auto_send_rsvp_reminder",
        "Auto-send RSVP reminder to non-responding guests (pre-approved template)",
        PermissionLevel.AUTO, reversible=False, blast_radius="external",
        tags=["auto", "whatsapp"]),

    # ── FINANCE AGENT ─────────────────────────────────────────────────────
    "finance.read_expenses":        AgentAction("finance", "finance.read_expenses",
        "Read and summarise current expense records",
        PermissionLevel.VIEW, reversible=True, blast_radius="local"),

    "finance.flag_anomaly":         AgentAction("finance", "finance.flag_anomaly",
        "Flag unusual expense or budget variance for review",
        PermissionLevel.SUGGEST, reversible=True, blast_radius="local"),

    "finance.auto_weekly_report":   AgentAction("finance", "finance.auto_weekly_report",
        "Auto-generate weekly P&L summary and save to output folder",
        PermissionLevel.AUTO, reversible=True, blast_radius="local",
        tags=["auto", "report"]),

    # ── RESEARCH AGENT ────────────────────────────────────────────────────
    "research.collect_data":        AgentAction("research", "research.collect_data",
        "Collect and structure data for PSPL knowledge products",
        PermissionLevel.VIEW, reversible=True, blast_radius="local"),

    "research.draft_report_section":AgentAction("research", "research.draft_report_section",
        "Draft a section of the PSPL annual research report",
        PermissionLevel.DRAFT, reversible=True, blast_radius="local"),

    "research.suggest_insight":     AgentAction("research", "research.suggest_insight",
        "Surface a counterintuitive insight from PSPL operational data",
        PermissionLevel.SUGGEST, reversible=True, blast_radius="local"),
}


# ---------------------------------------------------------------------------
# Audit log
# ---------------------------------------------------------------------------

def _write_audit(record: dict):
    AUDIT_LOG.parent.mkdir(parents=True, exist_ok=True)
    with open(AUDIT_LOG, "a", encoding="utf-8") as f:
        f.write(json.dumps(record, ensure_ascii=False, default=str) + "\n")


# ---------------------------------------------------------------------------
# Approval gateway
# ---------------------------------------------------------------------------

class ApprovalRequired(Exception):
    """Raised when an APPROVE-level action needs human sign-off."""
    def __init__(self, action_id: str, execution_id: str, plan: dict):
        self.action_id = action_id
        self.execution_id = execution_id
        self.plan = plan
        super().__init__(f"Approval required for action: {action_id} (execution_id: {execution_id})")


def _request_approval(action: AgentAction, execution_id: str, plan: dict) -> bool:
    """
    Write approval request to pending_approvals.json.
    In production: send WhatsApp message to Pankhury with approve/reject link.
    In development: prompt on CLI.
    Returns True if approved, False if rejected.
    """
    request = {
        "execution_id": execution_id,
        "action_id": action.action_id,
        "agent": action.agent,
        "description": action.description,
        "plan": plan,
        "requested_at": datetime.utcnow().isoformat(),
        "status": "pending",
        "blast_radius": action.blast_radius,
        "reversible": action.reversible,
    }

    PENDING_APPROVALS.parent.mkdir(parents=True, exist_ok=True)
    pending = []
    if PENDING_APPROVALS.exists():
        pending = json.loads(PENDING_APPROVALS.read_text())
    pending.append(request)
    PENDING_APPROVALS.write_text(json.dumps(pending, indent=2, ensure_ascii=False, default=str))

    _write_audit({**request, "event": "approval_requested"})
    logger.info(f"⏳ Approval requested for: {action.action_id} [{execution_id}]")

    if os.environ.get("PSPL_ENV") == "production":
        _send_whatsapp_approval_request(request)
        return False  # Async — approval arrives via webhook, not blocking

    # Development: CLI prompt
    print(f"\n{'='*60}")
    print(f"APPROVAL REQUIRED: {action.description}")
    print(f"Agent: {action.agent} | Blast radius: {action.blast_radius} | Reversible: {action.reversible}")
    print(f"Plan: {json.dumps(plan, indent=2, default=str)}")
    print(f"{'='*60}")
    response = input("Approve? [y/N]: ").strip().lower()
    approved = response == "y"
    _write_audit({**request, "event": "approval_decision", "approved": approved, "decided_at": datetime.utcnow().isoformat()})
    return approved


def _send_whatsapp_approval_request(request: dict):
    """
    Send WhatsApp approval message to Pankhury.
    Requires WhatsApp Business API or existing bot integration.
    """
    # Integrate with existing PSPL WhatsApp bot (from WHATSAPP_BOT_WEBHOOK_GUIDE.md)
    # The approval link encodes the execution_id — webhook handler sets status to approved/rejected
    approval_url = f"{os.environ.get('PSPL_BASE_URL', '')}/api/agent/approve/{request['execution_id']}"
    message = (
        f"🤖 PSPL Agent Approval Required\n\n"
        f"Action: {request['description']}\n"
        f"Agent: {request['agent'].upper()}\n"
        f"Risk: {request['blast_radius']} | Reversible: {request['reversible']}\n\n"
        f"✅ Approve: {approval_url}?action=approve\n"
        f"❌ Reject: {approval_url}?action=reject"
    )
    logger.info(f"WhatsApp approval message prepared (send via bot): {message}")


# ---------------------------------------------------------------------------
# Permissioned action executor — the core gate
# ---------------------------------------------------------------------------

def execute(
    action_id: str,
    fn: Callable[[], Any],
    plan: Optional[dict] = None,
    override_level: Optional[PermissionLevel] = None,
) -> Any:
    """
    Execute an agent action through the permission gate.

    action_id:      key in ACTION_REGISTRY
    fn:             the callable to execute if permitted
    plan:           human-readable description of what will happen (for APPROVE level)
    override_level: temporarily lower permission level (e.g. in testing)
    """
    action = ACTION_REGISTRY.get(action_id)
    if not action:
        raise ValueError(f"Unknown action: {action_id}. Register it in ACTION_REGISTRY.")

    level = override_level or action.permission_level
    execution_id = str(uuid.uuid4())[:8]

    audit_base = {
        "execution_id": execution_id,
        "action_id": action_id,
        "agent": action.agent,
        "description": action.description,
        "permission_level": level.name,
        "timestamp": datetime.utcnow().isoformat(),
    }

    # ── VIEW: read only, always allowed
    if level == PermissionLevel.VIEW:
        _write_audit({**audit_base, "event": "view_executed"})
        return fn()

    # ── DRAFT: write to local draft, always allowed
    if level == PermissionLevel.DRAFT:
        result = fn()
        _write_audit({**audit_base, "event": "draft_written"})
        return result

    # ── SUGGEST: generate recommendation, return to human, do not execute
    if level == PermissionLevel.SUGGEST:
        suggestion = fn()
        _write_audit({**audit_base, "event": "suggestion_generated", "suggestion_preview": str(suggestion)[:200]})
        logger.info(f"💡 Suggestion ready for review: {action.description}")
        return {"type": "suggestion", "action_id": action_id, "content": suggestion, "execution_id": execution_id}

    # ── APPROVE: require explicit human approval before executing
    if level == PermissionLevel.APPROVE:
        approved = _request_approval(action, execution_id, plan or {})
        if not approved:
            _write_audit({**audit_base, "event": "approval_rejected"})
            logger.info(f"🚫 Action rejected: {action.description}")
            return {"type": "rejected", "action_id": action_id, "execution_id": execution_id}
        result = fn()
        _write_audit({**audit_base, "event": "approved_executed"})
        logger.info(f"✅ Approved and executed: {action.description}")
        return result

    # ── AUTO: execute autonomously only if within safe parameters
    if level == PermissionLevel.AUTO:
        violations = []
        if action.estimated_cost_inr > AUTO_SAFE_PARAMETERS["max_cost_inr"]:
            violations.append(f"cost {action.estimated_cost_inr} INR exceeds auto limit")
        if action.blast_radius not in ("local", "internal"):
            violations.append(f"blast_radius '{action.blast_radius}' not auto-safe")
        if not action.reversible and action.blast_radius == "external":
            violations.append("irreversible external action not auto-safe")

        if violations:
            logger.warning(f"AUTO escalated to APPROVE for {action_id}: {violations}")
            _write_audit({**audit_base, "event": "auto_escalated_to_approve", "violations": violations})
            return execute(action_id, fn, plan, override_level=PermissionLevel.APPROVE)

        result = fn()
        _write_audit({**audit_base, "event": "auto_executed"})
        logger.info(f"🤖 Auto-executed: {action.description}")
        return result

    raise ValueError(f"Unknown permission level: {level}")


# ---------------------------------------------------------------------------
# Approval webhook handler (called from FastAPI/Express route)
# ---------------------------------------------------------------------------

def process_approval_webhook(execution_id: str, approved: bool) -> dict:
    """
    Called when Pankhury approves or rejects via WhatsApp link.
    Updates pending_approvals.json status.
    """
    if not PENDING_APPROVALS.exists():
        return {"error": "No pending approvals found"}

    pending = json.loads(PENDING_APPROVALS.read_text())
    for item in pending:
        if item["execution_id"] == execution_id and item["status"] == "pending":
            item["status"] = "approved" if approved else "rejected"
            item["decided_at"] = datetime.utcnow().isoformat()
            PENDING_APPROVALS.write_text(json.dumps(pending, indent=2, ensure_ascii=False, default=str))
            _write_audit({**item, "event": "webhook_approval", "approved": approved})
            return {"execution_id": execution_id, "status": item["status"]}

    return {"error": f"No pending approval found for execution_id: {execution_id}"}


# ---------------------------------------------------------------------------
# Convenience: list all actions by agent
# ---------------------------------------------------------------------------

def list_actions(agent: Optional[str] = None) -> list[dict]:
    actions = ACTION_REGISTRY.values()
    if agent:
        actions = [a for a in actions if a.agent == agent]
    return [
        {
            "action_id": a.action_id,
            "description": a.description,
            "permission_level": a.permission_level.name,
            "reversible": a.reversible,
            "blast_radius": a.blast_radius,
        }
        for a in sorted(actions, key=lambda x: (x.agent, x.permission_level.value))
    ]
