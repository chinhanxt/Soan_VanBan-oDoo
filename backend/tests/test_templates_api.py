import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from app.main import app
from app.database import get_db, Base

TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"
test_engine = create_async_engine(TEST_DATABASE_URL, echo=False)
TestingSessionLocal = async_sessionmaker(test_engine, class_=AsyncSession, expire_on_commit=False)

async def override_get_db():
    async with TestingSessionLocal() as session:
        yield session

app.dependency_overrides[get_db] = override_get_db

@pytest_asyncio.fixture(autouse=True)
async def prepare_database():
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest.mark.asyncio
async def test_create_and_get_template():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post("/api/v1/templates", json={
            "name": "Mẫu Thông báo họp demo",
            "category": "TBKL",
            "default_abstract": "Về việc phân công lịch trực",
            "view_config": {
                "show_national_emblem": True,
                "show_motto": True
            },
            "header_footer": {
                "doc_type": "THÔNG BÁO",
                "issuing_agency": "VĂN PHÒNG CHÍNH PHỦ"
            },
            "variables": [
                {
                    "variable_key": "meeting_date",
                    "label": "Ngày họp",
                    "data_type": "short_text",
                    "is_required": True
                }
            ],
            "prompt": {
                "system_prompt": "Soạn thảo thông báo chuyên nghiệp",
                "enable_custom_instructions": True
            }
        })
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == "Mẫu Thông báo họp demo"
        assert data["category"] == "TBKL"
        assert data["header_footer"]["issuing_agency"] == "VĂN PHÒNG CHÍNH PHỦ"
        assert len(data["variables"]) == 1
        assert data["variables"][0]["variable_key"] == "meeting_date"
        template_id = data["id"]

        get_resp = await ac.get(f"/api/v1/templates/{template_id}")
        assert get_resp.status_code == 200
        assert get_resp.json()["id"] == template_id
        assert get_resp.json()["name"] == "Mẫu Thông báo họp demo"

@pytest.mark.asyncio
async def test_list_templates():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        await ac.post("/api/v1/templates", json={"name": "Mẫu 1", "category": "TBKL"})
        await ac.post("/api/v1/templates", json={"name": "Mẫu 2", "category": "QĐ"})

        res = await ac.get("/api/v1/templates")
        assert res.status_code == 200
        items = res.json()
        assert len(items) == 2

        res_filtered = await ac.get("/api/v1/templates?category=TBKL")
        assert res_filtered.status_code == 200
        assert len(res_filtered.json()) == 1
        assert res_filtered.json()[0]["name"] == "Mẫu 1"

@pytest.mark.asyncio
async def test_update_template():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        res = await ac.post("/api/v1/templates", json={"name": "Mẫu Cũ", "category": "TBKL"})
        template_id = res.json()["id"]

        update_res = await ac.put(f"/api/v1/templates/{template_id}", json={
            "name": "Mẫu Mới Đã Sửa",
            "header_footer": {
                "doc_type": "QUYẾT ĐỊNH",
                "issuing_agency": "UBND TỈNH"
            }
        })
        assert update_res.status_code == 200
        updated_data = update_res.json()
        assert updated_data["name"] == "Mẫu Mới Đã Sửa"
        assert updated_data["header_footer"]["doc_type"] == "QUYẾT ĐỊNH"
        assert updated_data["header_footer"]["issuing_agency"] == "UBND TỈNH"

@pytest.mark.asyncio
async def test_delete_template():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        res = await ac.post("/api/v1/templates", json={"name": "Mẫu Xóa", "category": "TBKL"})
        template_id = res.json()["id"]

        del_res = await ac.delete(f"/api/v1/templates/{template_id}")
        assert del_res.status_code == 200

        get_res = await ac.get(f"/api/v1/templates/{template_id}")
        assert get_res.status_code == 404

@pytest.mark.asyncio
async def test_test_prompt_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        res = await ac.post("/api/v1/templates", json={"name": "Mẫu Test Prompt", "category": "TBKL"})
        template_id = res.json()["id"]

        prompt_res = await ac.post(f"/api/v1/templates/{template_id}/test-prompt", json={
            "variables_input": {
                "leader_name": "Nguyễn Văn A",
                "date": "07/08/2026"
            }
        })
        assert prompt_res.status_code == 200
        text = prompt_res.json()["generated_text"]
        assert "Nguyễn Văn A" in text
        assert "07/08/2026" in text
