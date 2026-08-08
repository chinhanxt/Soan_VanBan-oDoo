import pytest
from app.models import Template, TemplateViewConfig

def test_template_instantiation():
    tmpl = Template(name="Thông báo kết luận", category="TBKL")
    assert tmpl.name == "Thông báo kết luận"
    assert tmpl.category == "TBKL"
    assert tmpl.is_active is True
