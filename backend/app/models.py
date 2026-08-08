import uuid
from datetime import datetime, timezone
from typing import List, Optional
from sqlalchemy import String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)

class Template(Base):
    __tablename__ = "templates"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    category: Mapped[str] = mapped_column(String(100), default="Hành chính")
    default_abstract: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, onupdate=utcnow)

    view_config: Mapped["TemplateViewConfig"] = relationship("TemplateViewConfig", back_populates="template", uselist=False, cascade="all, delete-orphan")
    header_footer: Mapped["TemplateHeaderFooter"] = relationship("TemplateHeaderFooter", back_populates="template", uselist=False, cascade="all, delete-orphan")
    variables: Mapped[List["TemplateVariable"]] = relationship("TemplateVariable", back_populates="template", cascade="all, delete-orphan")
    prompt: Mapped["TemplatePrompt"] = relationship("TemplatePrompt", back_populates="template", uselist=False, cascade="all, delete-orphan")

    def __init__(self, **kwargs):
        kwargs.setdefault("id", str(uuid.uuid4()))
        kwargs.setdefault("is_active", True)
        kwargs.setdefault("category", "Hành chính")
        kwargs.setdefault("created_at", utcnow())
        kwargs.setdefault("updated_at", utcnow())
        super().__init__(**kwargs)


class TemplateViewConfig(Base):
    __tablename__ = "template_view_configs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    template_id: Mapped[str] = mapped_column(String(36), ForeignKey("templates.id", ondelete="CASCADE"), nullable=False)

    show_national_emblem: Mapped[bool] = mapped_column(Boolean, default=True)
    show_motto: Mapped[bool] = mapped_column(Boolean, default=True)
    show_doc_number: Mapped[bool] = mapped_column(Boolean, default=True)
    show_issuing_body: Mapped[bool] = mapped_column(Boolean, default=True)
    show_location_date: Mapped[bool] = mapped_column(Boolean, default=True)
    show_recipient_top: Mapped[bool] = mapped_column(Boolean, default=False)
    show_legal_basis: Mapped[bool] = mapped_column(Boolean, default=False)
    show_abstract: Mapped[bool] = mapped_column(Boolean, default=True)
    show_recipient_bottom: Mapped[bool] = mapped_column(Boolean, default=True)
    show_signature: Mapped[bool] = mapped_column(Boolean, default=True)

    template: Mapped["Template"] = relationship("Template", back_populates="view_config")

    def __init__(self, **kwargs):
        kwargs.setdefault("id", str(uuid.uuid4()))
        kwargs.setdefault("show_national_emblem", True)
        kwargs.setdefault("show_motto", True)
        kwargs.setdefault("show_doc_number", True)
        kwargs.setdefault("show_issuing_body", True)
        kwargs.setdefault("show_location_date", True)
        kwargs.setdefault("show_recipient_top", False)
        kwargs.setdefault("show_legal_basis", False)
        kwargs.setdefault("show_abstract", True)
        kwargs.setdefault("show_recipient_bottom", True)
        kwargs.setdefault("show_signature", True)
        super().__init__(**kwargs)


class TemplateHeaderFooter(Base):
    __tablename__ = "template_header_footers"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    template_id: Mapped[str] = mapped_column(String(36), ForeignKey("templates.id", ondelete="CASCADE"), nullable=False)

    doc_type: Mapped[str] = mapped_column(String(100), default="THÔNG BÁO")
    doc_type_custom_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    parent_agency: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    issuing_agency: Mapped[str] = mapped_column(String(255), default="[CƠ QUAN BAN HÀNH]")
    national_name: Mapped[str] = mapped_column(String(255), default="CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM")
    motto: Mapped[str] = mapped_column(String(255), default="Độc lập - Tự do - Hạnh phúc")
    signer_title: Mapped[str] = mapped_column(String(255), default="[CHỨC VỤ]")
    signer_name: Mapped[str] = mapped_column(String(255), default="[Họ và tên]")
    default_recipients: Mapped[str] = mapped_column(Text, default="- Như trên;\n- Lưu: VT.")

    template: Mapped["Template"] = relationship("Template", back_populates="header_footer")

    def __init__(self, **kwargs):
        kwargs.setdefault("id", str(uuid.uuid4()))
        kwargs.setdefault("doc_type", "THÔNG BÁO")
        kwargs.setdefault("issuing_agency", "[CƠ QUAN BAN HÀNH]")
        kwargs.setdefault("national_name", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM")
        kwargs.setdefault("motto", "Độc lập - Tự do - Hạnh phúc")
        kwargs.setdefault("signer_title", "[CHỨC VỤ]")
        kwargs.setdefault("signer_name", "[Họ và tên]")
        kwargs.setdefault("default_recipients", "- Như trên;\n- Lưu: VT.")
        super().__init__(**kwargs)


class TemplateVariable(Base):
    __tablename__ = "template_variables"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    template_id: Mapped[str] = mapped_column(String(36), ForeignKey("templates.id", ondelete="CASCADE"), nullable=False)

    variable_key: Mapped[str] = mapped_column(String(100), nullable=False)
    label: Mapped[str] = mapped_column(String(255), nullable=False)
    data_type: Mapped[str] = mapped_column(String(50), default="long_text")
    is_required: Mapped[bool] = mapped_column(Boolean, default=True)

    template: Mapped["Template"] = relationship("Template", back_populates="variables")

    def __init__(self, **kwargs):
        kwargs.setdefault("id", str(uuid.uuid4()))
        kwargs.setdefault("data_type", "long_text")
        kwargs.setdefault("is_required", True)
        super().__init__(**kwargs)


class TemplatePrompt(Base):
    __tablename__ = "template_prompts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    template_id: Mapped[str] = mapped_column(String(36), ForeignKey("templates.id", ondelete="CASCADE"), nullable=False)

    system_prompt: Mapped[str] = mapped_column(Text, default="")
    enable_custom_instructions: Mapped[bool] = mapped_column(Boolean, default=True)

    template: Mapped["Template"] = relationship("Template", back_populates="prompt")

    def __init__(self, **kwargs):
        kwargs.setdefault("id", str(uuid.uuid4()))
        kwargs.setdefault("system_prompt", "")
        kwargs.setdefault("enable_custom_instructions", True)
        super().__init__(**kwargs)
