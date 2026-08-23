"""
app/routers/support.py – Support Tickets API Router
"""

try:
    from fastapi import APIRouter, Depends, HTTPException
    from sqlalchemy.orm import Session
except ImportError:
    class APIRouter:
        def __init__(self, **kwargs): pass
        def get(self, *a, **kw): return lambda f: f
        def post(self, *a, **kw): return lambda f: f
    def Depends(x): return None
    class HTTPException(Exception):
        def __init__(self, status_code=500, detail=""): pass
    class Session: pass
from app.database import get_db
from app.schemas.support import SupportTicketCreate, SupportTicketResponse, SupportTicketListResponse
from app.models.sql_models import SupportTicket
from app.services.db_service import init_db_seed

router = APIRouter(prefix="/support", tags=["Support"])

@router.get("/tickets", response_model=SupportTicketListResponse)
def get_tickets(db: Session = Depends(get_db)):
    """
    GET /api/support/tickets: List customer support tickets.
    """
    init_db_seed(db)
    tickets = db.query(SupportTicket).all()
    return {
        "success": True,
        "count": len(tickets),
        "data": tickets
    }

@router.post("/tickets", response_model=SupportTicketResponse)
def create_ticket(ticket_in: SupportTicketCreate, db: Session = Depends(get_db)):
    """
    POST /api/support/tickets: Submit a new support ticket.
    """
    ticket = SupportTicket(
        customer_id=ticket_in.customer_id or 1,
        subject=ticket_in.subject,
        category=ticket_in.category or "General",
        priority=ticket_in.priority or "medium",
        status="open"
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket
