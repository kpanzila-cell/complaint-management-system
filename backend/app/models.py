from sqlalchemy import Column, Integer, String, JSON, DateTime
from sqlalchemy.sql import func
from .db import Base

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True)  # groups a conversation to one draft complaint

    complaint_source = Column(String, nullable=True)
    customer_name = Column(String, nullable=True)
    product_name = Column(String, nullable=True)
    product_strength_grade = Column(String, nullable=True)
    batch_number = Column(String, nullable=True)
    manufacturing_date = Column(String, nullable=True)
    expiry_date = Column(String, nullable=True)
    quantity_affected = Column(String, nullable=True)
    complaint_type = Column(String, nullable=True)
    complaint_date = Column(String, nullable=True)
    description = Column(String, nullable=True)
    initial_severity = Column(String, nullable=True)
    priority = Column(String, nullable=True)

    risk_assessment = Column(JSON, nullable=True)  # {severity, priority, suggested_actions, rationale}

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())