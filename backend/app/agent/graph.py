from langgraph.prebuilt import create_react_agent
from .groq_client import llm
from .tools import log_complaint, edit_complaint, extract_from_document

SYSTEM_PROMPT = """You are a pharmaceutical customer complaint intake co-pilot.
Decide which tool to call based on the user's message:
- New complaint described in plain language -> log_complaint
- A correction/update to an existing complaint -> edit_complaint (always pass current_state)
- Document text was extracted from an upload -> extract_from_document
After calling a tool, briefly confirm what you did in plain English."""

agent = create_react_agent(llm, tools=[log_complaint, edit_complaint, extract_from_document])

def run_agent_turn(user_text: str, current_state: dict):
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": f"Current complaint state: {current_state}\n\nUser: {user_text}"},
    ]
    result = agent.invoke({"messages": messages})
    return result