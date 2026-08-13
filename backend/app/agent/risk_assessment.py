from .groq_client import reasoning_llm, call_with_retry, extract_json

RISK_PROMPT = """You are a pharmaceutical QA risk assessor. Given this complaint data,
classify severity (Critical/Major/Minor), assign a priority (High/Medium/Low),
and suggest 2-3 concrete next actions. Respond ONLY with JSON, no preamble:

{{"severity": "...", "priority": "...", "suggested_actions": ["...", "..."], "rationale": "..."}}

Complaint data:
{complaint_json}
"""

def assess_risk(complaint_state: dict) -> dict:
    prompt = RISK_PROMPT.format(complaint_json=complaint_state)
    raw = call_with_retry(reasoning_llm, prompt)
    return extract_json(raw)