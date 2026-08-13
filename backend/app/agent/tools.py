from langchain_core.tools import tool
from .groq_client import llm, call_with_retry, extract_json
from .risk_assessment import assess_risk

EXTRACTION_PROMPT = """Extract pharmaceutical complaint details from the text below.
Return ONLY JSON with these keys (use null for anything not mentioned):
complaint_source, customer_name, product_name, product_strength_grade, batch_number,
manufacturing_date, expiry_date, quantity_affected, complaint_type, complaint_date, description.

Text:
{text}
"""

EDIT_PROMPT = """The user wants to update an existing pharma complaint record.
Current record:
{current_state}

User instruction: "{instruction}"

Return ONLY a JSON object containing JUST the fields that should change as a result
of this instruction. Do not include unchanged fields. Example: {{"batch_number": "LOT-4521"}}
"""

@tool
def log_complaint(natural_language_text: str) -> dict:
    """Use this when the user describes a NEW complaint in plain language
    (e.g. 'customer reports discolored amoxicillin capsules, batch AX-2291')."""
    raw = call_with_retry(llm, EXTRACTION_PROMPT.format(text=natural_language_text))
    fields = extract_json(raw)
    risk = assess_risk(fields)
    return {"patch": fields, "risk_assessment": risk}

@tool
def edit_complaint(instruction: str, current_state: dict) -> dict:
    """Use this when the user wants to correct or update ONE OR MORE fields
    of an already-logged complaint (e.g. 'actually the batch number is LOT-4521')."""
    raw = call_with_retry(
        llm, EDIT_PROMPT.format(current_state=current_state, instruction=instruction)
    )
    patch = extract_json(raw)
    merged = {**current_state, **patch}   # server-side merge — LLM never sees/returns untouched fields
    risk = assess_risk(merged)
    return {"patch": patch, "risk_assessment": risk}

@tool
def extract_from_document(document_text: str) -> dict:
    """Use this when the user has uploaded a PDF/email/document containing
    pharmaceutical complaint data that needs to be extracted."""
    raw = call_with_retry(llm, EXTRACTION_PROMPT.format(text=document_text))
    fields = extract_json(raw)
    risk = assess_risk(fields)
    return {"patch": fields, "risk_assessment": risk}