from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from typing import List, Optional

from app.database import get_db
from app.models import Template, TemplateViewConfig, TemplateHeaderFooter, TemplateVariable, TemplatePrompt
from app.schemas import TemplateCreate, TemplateUpdate, TemplateResponse, TestPromptRequest

router = APIRouter()

@router.get("", response_model=List[TemplateResponse])
async def list_templates(
    category: Optional[str] = None, 
    search: Optional[str] = None, 
    db: AsyncSession = Depends(get_db)
):
    query = select(Template).options(
        selectinload(Template.view_config),
        selectinload(Template.header_footer),
        selectinload(Template.variables),
        selectinload(Template.prompt)
    )
    if category and category != "Tất cả":
        query = query.where(Template.category == category)
    if search:
        query = query.where(Template.name.ilike(f"%{search}%"))
    
    result = await db.execute(query)
    templates = result.scalars().all()
    return templates

@router.post("", response_model=TemplateResponse, status_code=status.HTTP_201_CREATED)
async def create_template(data: TemplateCreate, db: AsyncSession = Depends(get_db)):
    template = Template(
        name=data.name,
        description=data.description,
        category=data.category,
        default_abstract=data.default_abstract
    )
    db.add(template)
    await db.flush()

    vc_data = data.view_config.model_dump() if data.view_config else {}
    view_config = TemplateViewConfig(template_id=template.id, **vc_data)
    db.add(view_config)

    hf_data = data.header_footer.model_dump() if data.header_footer else {}
    header_footer = TemplateHeaderFooter(template_id=template.id, **hf_data)
    db.add(header_footer)

    if data.variables:
        for var in data.variables:
            var_dict = var.model_dump(exclude={"id"})
            variable = TemplateVariable(
                template_id=template.id,
                **var_dict
            )
            db.add(variable)

    pr_data = data.prompt.model_dump() if data.prompt else {}
    prompt = TemplatePrompt(template_id=template.id, **pr_data)
    db.add(prompt)

    await db.commit()

    res = await db.execute(
        select(Template).where(Template.id == template.id).options(
            selectinload(Template.view_config),
            selectinload(Template.header_footer),
            selectinload(Template.variables),
            selectinload(Template.prompt)
        )
    )
    return res.scalar_one()

@router.get("/{template_id}", response_model=TemplateResponse)
async def get_template(template_id: str, db: AsyncSession = Depends(get_db)):
    query = select(Template).where(Template.id == template_id).options(
        selectinload(Template.view_config),
        selectinload(Template.header_footer),
        selectinload(Template.variables),
        selectinload(Template.prompt)
    )
    result = await db.execute(query)
    template = result.scalar_one_or_none()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    return template

@router.put("/{template_id}", response_model=TemplateResponse)
async def update_template(template_id: str, data: TemplateUpdate, db: AsyncSession = Depends(get_db)):
    query = select(Template).where(Template.id == template_id).options(
        selectinload(Template.view_config),
        selectinload(Template.header_footer),
        selectinload(Template.variables),
        selectinload(Template.prompt)
    )
    result = await db.execute(query)
    template = result.scalar_one_or_none()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")

    if data.name is not None:
        template.name = data.name
    if data.description is not None:
        template.description = data.description
    if data.category is not None:
        template.category = data.category
    if data.default_abstract is not None:
        template.default_abstract = data.default_abstract

    if data.view_config is not None:
        if template.view_config:
            for k, v in data.view_config.model_dump().items():
                setattr(template.view_config, k, v)
        else:
            template.view_config = TemplateViewConfig(template_id=template.id, **data.view_config.model_dump())

    if data.header_footer is not None:
        if template.header_footer:
            for k, v in data.header_footer.model_dump().items():
                setattr(template.header_footer, k, v)
        else:
            template.header_footer = TemplateHeaderFooter(template_id=template.id, **data.header_footer.model_dump())

    if data.prompt is not None:
        if template.prompt:
            for k, v in data.prompt.model_dump().items():
                setattr(template.prompt, k, v)
        else:
            template.prompt = TemplatePrompt(template_id=template.id, **data.prompt.model_dump())

    if data.variables is not None:
        template.variables.clear()
        for var in data.variables:
            var_dict = var.model_dump(exclude={"id"})
            template.variables.append(TemplateVariable(template_id=template.id, **var_dict))

    await db.commit()

    res = await db.execute(
        select(Template).where(Template.id == template_id).options(
            selectinload(Template.view_config),
            selectinload(Template.header_footer),
            selectinload(Template.variables),
            selectinload(Template.prompt)
        )
    )
    return res.scalar_one()

@router.delete("/{template_id}")
async def delete_template(template_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Template).where(Template.id == template_id))
    template = result.scalar_one_or_none()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")

    await db.delete(template)
    await db.commit()
    return {"message": "Template deleted successfully"}

@router.post("/{template_id}/test-prompt")
async def test_prompt(template_id: str, request: TestPromptRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Template).where(Template.id == template_id))
    template = result.scalar_one_or_none()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")

    simulated_content = (
        f"[Nội dung mô phỏng do AI tạo ra cho mẫu '{template.name}']\n\n"
        f"Căn cứ trên các thông tin đã cung cấp:\n"
    )
    for k, v in request.variables_input.items():
        simulated_content += f"- {k}: {v}\n"
    
    simulated_content += (
        "\n1. Thông báo kết luận ý kiến chỉ đạo của Lãnh đạo về các nội dung trọng tâm.\n"
        "2. Yêu cầu các đơn vị trực thuộc nghiêm túc triển khai thực hiện đúng tiến độ.\n"
        "3. Văn phòng Tổng hợp chịu trách nhiệm đôn đốc, kiểm tra và báo cáo kết quả."
    )
    return {"generated_text": simulated_content}
