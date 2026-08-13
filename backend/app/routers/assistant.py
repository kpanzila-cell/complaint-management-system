from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import Complaint
from ..schemas import AssistantMessageRequest, AssistantResponse, ComplaintState
from ..agent.tools import log_complaint, edit_complaint, extract_from_document
import pypdf, io

router = APIRouter(prefix="/assistant")

def get_or_create_complaint(db: Session, session_id: str) -> Complaint:
    complaint = db.query(Complaint).filter(Complaint.session_id == session_id).first()
    if not complaint:
        complaint = Complaint(session_id=session_id)
        db.add(complaint)
        db.commit()
        db.refresh(complaint)
    return complaint

def state_to_dict(c: Complaint) -> dict:
    return {k: getattr(c, k) for k in ComplaintState.model_fields if hasattr(c, k)}

def apply_patch(db: Session, complaint: Complaint, patch: dict, risk: dict):
    for k, v in patch.items():
        if hasattr(complaint, k):
            setattr(complaint, k, v)
    complaint.risk_assessment = risk
    db.commit()
    db.refresh(complaint)

@router.post("/message", response_model=AssistantResponse)
def message(req: AssistantMessageRequest, db: Session = Depends(get_db)):
    complaint = get_or_create_complaint(db, req.session_id)
    current_state = state_to_dict(complaint)

    # Decide which tool to use ourselves, using the REAL current_state we
    # already have from the DB — don't let the LLM try to reproduce it.
    has_existing_data = any(
        current_state.get(k) for k in ["product_name", "batch_number", "description"]
    )

    if has_existing_data:
        result = edit_complaint.invoke({"instruction": req.text, "current_state": current_state})
        reply_text = "I've updated the complaint."
    else:
        result = log_complaint.invoke({"natural_language_text": req.text})
        reply_text = "I've logged the new complaint."

    patch = result["patch"]
    risk = result["risk_assessment"]
    print("DEBUG patch:", patch)
    print("DEBUG risk:", risk)
    apply_patch(db, complaint, patch, risk)

    return AssistantResponse(reply=reply_text, state=ComplaintState(**state_to_dict(complaint)))

@router.post("/upload", response_model=AssistantResponse)
async def upload(session_id: str, file: UploadFile = File(...), db: Session = Depends(get_db)):
    complaint = get_or_create_complaint(db, session_id)

    contents = await file.read()
    if file.filename.endswith(".pdf"):
        reader = pypdf.PdfReader(io.BytesIO(contents))
        text = "\n".join(page.extract_text() or "" for page in reader.pages)
    else:
        text = contents.decode("utf-8", errors="ignore")

    result = extract_from_document.invoke({"document_text": text})
    print("DEBUG patch:", result["patch"])
    print("DEBUG risk:", result["risk_assessment"])
    apply_patch(db, complaint, result["patch"], result["risk_assessment"])

    return AssistantResponse(
        reply="Extracted complaint details from the document.",
        state=ComplaintState(**state_to_dict(complaint)),
    )