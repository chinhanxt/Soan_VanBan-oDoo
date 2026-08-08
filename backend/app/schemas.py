from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime

class ViewConfigSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    show_national_emblem: bool = True
    show_motto: bool = True
    show_doc_number: bool = True
    show_issuing_body: bool = True
    show_location_date: bool = True
    show_recipient_top: bool = False
    show_legal_basis: bool = False
    show_abstract: bool = True
    show_recipient_bottom: bool = True
    show_signature: bool = True

class HeaderFooterSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    doc_type: str = "THÔNG BÁO"
    doc_type_custom_name: Optional[str] = None
    parent_agency: Optional[str] = None
    issuing_agency: str = "[CƠ QUAN BAN HÀNH]"
    national_name: str = "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"
    motto: str = "Độc lập - Tự do - Hạnh phúc"
    signer_title: str = "[CHỨC VỤ]"
    signer_name: str = "[Họ và tên]"
    default_recipients: str = "- Như trên;\n- Lưu: VT."

class VariableSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: Optional[str] = None
    variable_key: str
    label: str
    data_type: str = "long_text"
    is_required: bool = True

class PromptSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    system_prompt: str = ""
    enable_custom_instructions: bool = True

class TemplateCreate(BaseModel):
    name: str
    description: Optional[str] = None
    category: str = "Hành chính"
    default_abstract: Optional[str] = None
    view_config: Optional[ViewConfigSchema] = None
    header_footer: Optional[HeaderFooterSchema] = None
    variables: Optional[List[VariableSchema]] = []
    prompt: Optional[PromptSchema] = None

class TemplateUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    default_abstract: Optional[str] = None
    view_config: Optional[ViewConfigSchema] = None
    header_footer: Optional[HeaderFooterSchema] = None
    variables: Optional[List[VariableSchema]] = None
    prompt: Optional[PromptSchema] = None

class TemplateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: str
    name: str
    description: Optional[str] = None
    category: str
    default_abstract: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    view_config: Optional[ViewConfigSchema] = None
    header_footer: Optional[HeaderFooterSchema] = None
    variables: List[VariableSchema] = []
    prompt: Optional[PromptSchema] = None

class TestPromptRequest(BaseModel):
    variables_input: dict
