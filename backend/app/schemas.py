from pydantic import BaseModel
from typing import Optional

class ComplaintState(BaseModel):
    complaint_source: Optional[str] = None
    customer_name: Optional[str] = None
    product_name: Optional[str] = None
    product_strength_grade: Optional[str] = None
    batch_number: Optional[str] = None
    manufacturing_date: Optional[str] = None
    expiry_date: Optional[str] = None
    quantity_affected: Optional[str] = None
    complaint_type: Optional[str] = None
    complaint_date: Optional[str] = None
    description: Optional[str] = None
    initial_severity: Optional[str] = None
    priority: Optional[str] = None
    risk_assessment: Optional[dict] = None

class AssistantMessageRequest(BaseModel):
    session_id: str
    text: str

class AssistantResponse(BaseModel):
    reply: str            # what the AI says back in chat
    state: ComplaintState # the full, current form state after this turn