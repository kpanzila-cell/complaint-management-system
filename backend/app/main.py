from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .db import Base, engine
from .routers import assistant

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Pharma Complaint AI Co-Pilot")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.include_router(assistant.router)