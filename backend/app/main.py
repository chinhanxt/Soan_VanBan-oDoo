from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.endpoints.templates import router as templates_router
from app.database import engine, Base

from sqlalchemy.future import select
from app.database import engine, Base, AsyncSessionLocal
from app.models import Template, TemplateViewConfig, TemplateHeaderFooter, TemplateVariable, TemplatePrompt

@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)

        async with AsyncSessionLocal() as session:
            result = await session.execute(select(Template))
            if not result.scalars().first():
                templates_data = [
                    {
                        'name': 'Mẫu 1.1 - Nghị quyết (cá biệt)',
                        'description': 'Mẫu Nghị quyết cá biệt do Hội đồng nhân dân hoặc cơ quan, tổ chức có thẩm quyền ban hành.',
                        'category': 'Nghị quyết',
                        'default_abstract': 'Về việc thông qua Kế hoạch phát triển và bổ sung dự toán ngân sách',
                        'view_config': {'show_national_emblem': True, 'show_motto': True, 'show_doc_number': True, 'show_issuing_body': True, 'show_location_date': True, 'show_recipient_top': False, 'show_legal_basis': True, 'show_abstract': True, 'show_recipient_bottom': True, 'show_signature': True},
                        'header_footer': {'doc_type': 'NGHỊ QUYẾT', 'parent_agency': 'HỘI ĐỒNG NHÂN DÂN', 'issuing_agency': 'THÀNH PHỐ', 'national_name': 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 'motto': 'Độc lập - Tự do - Hạnh phúc', 'signer_title': 'CHỦ TỊCH', 'signer_name': 'Nguyễn Văn A', 'default_recipients': '- Thường trực HĐND;\n- UBND Thành phố;\n- Lưu: VT.'},
                        'variables': [
                            {'variable_key': '1', 'label': 'Tên/Trích yếu Nghị quyết', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '2', 'label': 'Các căn cứ ban hành', 'data_type': 'long_text', 'is_required': True},
                            {'variable_key': '3', 'label': 'Nội dung các Điều quyết nghị', 'data_type': 'long_text', 'is_required': True}
                        ],
                        'prompt': {'system_prompt': 'Soạn thảo Nghị quyết cá biệt chuẩn Nghị định 30/2020/NĐ-CP dựa trên [1], [2], [3].', 'enable_custom_instructions': True}
                    },
                    {
                        'name': 'Mẫu 1.2 - Quyết định (cá biệt) quy định trực tiếp',
                        'description': 'Mẫu Quyết định cá biệt quy định trực tiếp nội dung quản lý, điều hành nhân sự hoặc công việc.',
                        'category': 'Quyết định',
                        'default_abstract': 'Về việc bổ nhiệm cán bộ quản lý phụ trách đơn vị',
                        'view_config': {'show_national_emblem': True, 'show_motto': True, 'show_doc_number': True, 'show_issuing_body': True, 'show_location_date': True, 'show_recipient_top': False, 'show_legal_basis': True, 'show_abstract': True, 'show_recipient_bottom': True, 'show_signature': True},
                        'header_footer': {'doc_type': 'QUYẾT ĐỊNH', 'parent_agency': 'BỘ THÔNG TIN VÀ TRUYỀN THÔNG', 'issuing_agency': 'VĂN PHÒNG BỘ', 'national_name': 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 'motto': 'Độc lập - Tự do - Hạnh phúc', 'signer_title': 'THỦ TRƯỞNG CƠ QUAN', 'signer_name': 'Trần Văn B', 'default_recipients': '- Như Điều 3;\n- Ban Lãnh đạo;\n- Lưu: VT, TCCB.'},
                        'variables': [
                            {'variable_key': '1', 'label': 'Trích yếu Quyết định (Về việc...)', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '2', 'label': 'Các căn cứ pháp lý ban hành', 'data_type': 'long_text', 'is_required': True},
                            {'variable_key': '3', 'label': 'Nội dung chi tiết Điều 1, Điều 2, Điều 3', 'data_type': 'long_text', 'is_required': True}
                        ],
                        'prompt': {'system_prompt': 'Soạn thảo Quyết định cá biệt quy định trực tiếp nội dung dựa trên [1], [2], [3].', 'enable_custom_instructions': True}
                    },
                    {
                        'name': 'Mẫu 1.3 - Quyết định (quy định gián tiếp)',
                        'description': 'Mẫu Quyết định ban hành kèm theo Quy chế, Quy định hoặc Đề án gián tiếp.',
                        'category': 'Quyết định',
                        'default_abstract': 'Về việc ban hành Quy chế làm việc và quản lý nội bộ',
                        'view_config': {'show_national_emblem': True, 'show_motto': True, 'show_doc_number': True, 'show_issuing_body': True, 'show_location_date': True, 'show_recipient_top': False, 'show_legal_basis': True, 'show_abstract': True, 'show_recipient_bottom': True, 'show_signature': True},
                        'header_footer': {'doc_type': 'QUYẾT ĐỊNH', 'parent_agency': 'ỦY BÀN NHÂN DÂN', 'issuing_agency': 'SỞ NỘI VỤ', 'national_name': 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 'motto': 'Độc lập - Tự do - Hạnh phúc', 'signer_title': 'GIÁM ĐỐC SỞ', 'signer_name': 'Lê Thị C', 'default_recipients': '- Như Điều 2;\n- Cơ quan liên quan;\n- Lưu: VT, VP.'},
                        'variables': [
                            {'variable_key': '1', 'label': 'Tên Quy chế / Quy định / Đề án ban hành kèm theo', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '2', 'label': 'Căn cứ ban hành', 'data_type': 'long_text', 'is_required': True},
                            {'variable_key': '3', 'label': 'Đối tượng áp dụng và hiệu lực thi hành', 'data_type': 'long_text', 'is_required': True}
                        ],
                        'prompt': {'system_prompt': 'Soạn thảo Quyết định ban hành Quy chế/Quy định gián tiếp dựa trên [1], [2], [3].', 'enable_custom_instructions': True}
                    },
                    {
                        'name': 'Mẫu 1.4 - Văn bản có tên loại',
                        'description': 'Mẫu chung cho các văn bản có tên loại như Thông báo, Báo cáo, Kế hoạch, Tờ trình, Quy chế.',
                        'category': 'Tài liệu hành chính',
                        'default_abstract': 'Kế hoạch triển khai công tác cải cách hành chính năm 2026',
                        'view_config': {'show_national_emblem': True, 'show_motto': True, 'show_doc_number': True, 'show_issuing_body': True, 'show_location_date': True, 'show_recipient_top': False, 'show_legal_basis': False, 'show_abstract': True, 'show_recipient_bottom': True, 'show_signature': True},
                        'header_footer': {'doc_type': 'KẾ HOẠCH', 'parent_agency': 'BỘ NỘI VỤ', 'issuing_agency': 'CỤC VĂN THƯ VÀ LƯU TRỮ', 'national_name': 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 'motto': 'Độc lập - Tự do - Hạnh phúc', 'signer_title': 'CỤC TRƯỞNG', 'signer_name': 'Phạm Văn D', 'default_recipients': '- Các đơn vị thuộc Cục;\n- Lưu: VT, NV.'},
                        'variables': [
                            {'variable_key': '1', 'label': 'Tên loại văn bản (Thông báo, Báo cáo, Kế hoạch,...)', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '2', 'label': 'Trích yếu nội dung văn bản', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '3', 'label': 'Nội dung chính của văn bản', 'data_type': 'long_text', 'is_required': True}
                        ],
                        'prompt': {'system_prompt': 'Soạn thảo văn bản có tên loại dựa trên dữ liệu {1}, {2}, {3}.', 'enable_custom_instructions': True}
                    },
                    {
                        'name': 'Mẫu 1.5 - Công văn',
                        'description': 'Mẫu Công văn hành chính trao đổi, đề nghị, hướng dẫn hoặc trả lời giữa các cơ quan, đơn vị.',
                        'category': 'Công văn',
                        'default_abstract': 'Về việc phối hợp cung cấp số liệu báo cáo quý III/2026',
                        'view_config': {'show_national_emblem': True, 'show_motto': True, 'show_doc_number': True, 'show_issuing_body': True, 'show_location_date': True, 'show_recipient_top': True, 'show_legal_basis': False, 'show_abstract': True, 'show_recipient_bottom': True, 'show_signature': True},
                        'header_footer': {'doc_type': 'CÔNG VĂN', 'parent_agency': 'ỦY BÀN NHÂN DÂN', 'issuing_agency': 'SỞ KẾ HOẠCH VÀ ĐẦU TƯ', 'national_name': 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 'motto': 'Độc lập - Tự do - Hạnh phúc', 'signer_title': 'GIÁM ĐỐC SỞ', 'signer_name': 'Hoàng Văn E', 'default_recipients': '- Như trên;\n- UBND Thành phố (để b/c);\n- Lưu: VT, TH.'},
                        'variables': [
                            {'variable_key': '1', 'label': 'Cơ quan / Đơn vị kính gửi', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '2', 'label': 'Trích yếu nội dung Công văn (Về việc...)', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '3', 'label': 'Nội dung trao đổi, đề nghị hoặc hướng dẫn', 'data_type': 'long_text', 'is_required': True}
                        ],
                        'prompt': {'system_prompt': 'Soạn thảo Công văn trao đổi dựa trên {1}, {2}, {3}.', 'enable_custom_instructions': True}
                    },
                    {
                        'name': 'Mẫu 1.6 - Công điện',
                        'description': 'Mẫu Công điện chỉ đạo khẩn cấp của Thủ trưởng cơ quan đối với các đơn vị trực thuộc.',
                        'category': 'Công điện',
                        'default_abstract': 'Về việc chủ động ứng phó khẩn cấp tình hình thiên tai mưa lũ',
                        'view_config': {'show_national_emblem': True, 'show_motto': True, 'show_doc_number': True, 'show_issuing_body': True, 'show_location_date': True, 'show_recipient_top': True, 'show_legal_basis': False, 'show_abstract': True, 'show_recipient_bottom': True, 'show_signature': True},
                        'header_footer': {'doc_type': 'CÔNG ĐIỆN', 'parent_agency': 'BAN CHỈ ĐẠO QUỐC GIA', 'issuing_agency': 'BAN CHỈ ĐẠO PHÒNG CHỐNG THIÊN TAI', 'national_name': 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 'motto': 'Độc lập - Tự do - Hạnh phúc', 'signer_title': 'TRƯỞNG BAN', 'signer_name': 'Vũ Văn F', 'default_recipients': '- Như trên;\n- Văn phòng Chính phủ (để b/c);\n- Lưu: VT, PCTT.'},
                        'variables': [
                            {'variable_key': '1', 'label': 'Kính gửi (Các đơn vị, địa phương)', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '2', 'label': 'Nội dung sự việc khẩn cấp / Mức độ điện', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '3', 'label': 'Các chỉ đạo và biện pháp triển khai gấp', 'data_type': 'long_text', 'is_required': True}
                        ],
                        'prompt': {'system_prompt': 'Soạn thảo Công điện khẩn dựa trên {1}, {2}, {3}.', 'enable_custom_instructions': True}
                    },
                    {
                        'name': 'Mẫu 1.7 - Giấy mời',
                        'description': 'Mẫu Giấy mời trân trọng tham dự cuộc họp, hội nghị, buổi làm việc hoặc lễ kỷ niệm.',
                        'category': 'Giấy mời',
                        'default_abstract': 'Mời tham dự Hội nghị đánh giá kết quả công tác 6 tháng đầu năm 2026',
                        'view_config': {'show_national_emblem': True, 'show_motto': True, 'show_doc_number': True, 'show_issuing_body': True, 'show_location_date': True, 'show_recipient_top': False, 'show_legal_basis': False, 'show_abstract': True, 'show_recipient_bottom': True, 'show_signature': True},
                        'header_footer': {'doc_type': 'GIẤY MỜI', 'parent_agency': 'SỞ TÀI CHÍNH', 'issuing_agency': 'VĂN PHÒNG SỞ', 'national_name': 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 'motto': 'Độc lập - Tự do - Hạnh phúc', 'signer_title': 'CHÁNH VĂN PHÒNG', 'signer_name': 'Đặng Thị G', 'default_recipients': '- Như trên;\n- Lưu: VT, VP.'},
                        'variables': [
                            {'variable_key': '1', 'label': 'Đại biểu / Khách mời trân trọng kính mời', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '2', 'label': 'Nội dung dự họp / hội nghị', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '3', 'label': 'Thời gian và địa điểm tổ chức', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '4', 'label': 'Người chủ trì cuộc họp', 'data_type': 'text', 'is_required': False}
                        ],
                        'prompt': {'system_prompt': 'Soạn thảo Giấy mời dựa trên {1}, {2}, {3}, {4}.', 'enable_custom_instructions': True}
                    },
                    {
                        'name': 'Mẫu 1.8 - Giấy giới thiệu',
                        'description': 'Mẫu Giấy giới thiệu cán bộ, công chức, viên chức đi liên hệ công tác tại các đơn vị.',
                        'category': 'Giấy giới thiệu',
                        'default_abstract': 'Giấy giới thiệu liên hệ công tác và thu thập thông tin',
                        'view_config': {'show_national_emblem': True, 'show_motto': True, 'show_doc_number': True, 'show_issuing_body': True, 'show_location_date': True, 'show_recipient_top': False, 'show_legal_basis': False, 'show_abstract': False, 'show_recipient_bottom': False, 'show_signature': True},
                        'header_footer': {'doc_type': 'GIẤY GIỚI THIỆU', 'parent_agency': 'BỘ XÂY DỰNG', 'issuing_agency': 'VĂN PHÒNG BỘ', 'national_name': 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 'motto': 'Độc lập - Tự do - Hạnh phúc', 'signer_title': 'THỦ TRƯỞNG CƠ QUAN', 'signer_name': 'Bùi Văn H', 'default_recipients': '- Như trên;\n- Lưu: VT.'},
                        'variables': [
                            {'variable_key': '1', 'label': 'Họ và tên cán bộ được giới thiệu', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '2', 'label': 'Chức vụ / Đơn vị công tác', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '3', 'label': 'Nơi được cử đến liên hệ công tác', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '4', 'label': 'Mục đích nội dung làm việc', 'data_type': 'text', 'is_required': True}
                        ],
                        'prompt': {'system_prompt': 'Soạn thảo Giấy giới thiệu dựa trên {1}, {2}, {3}, {4}.', 'enable_custom_instructions': True}
                    },
                    {
                        'name': 'Mẫu 1.9 - Biên bản',
                        'description': 'Mẫu Biên bản ghi nhận diễn biến cuộc họp, hội nghị, bàn giao hoặc làm việc.',
                        'category': 'Biên bản',
                        'default_abstract': 'Biên bản cuộc họp thống nhất phương án triển khai dự án',
                        'view_config': {'show_national_emblem': True, 'show_motto': True, 'show_doc_number': True, 'show_issuing_body': True, 'show_location_date': True, 'show_recipient_top': False, 'show_legal_basis': False, 'show_abstract': False, 'show_recipient_bottom': True, 'show_signature': True},
                        'header_footer': {'doc_type': 'BIÊN BẢN', 'parent_agency': 'SỞ TÀI NGUYÊN VÀ MÔI TRƯỜNG', 'issuing_agency': 'VĂN PHÒNG SỞ', 'national_name': 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 'motto': 'Độc lập - Tự do - Hạnh phúc', 'signer_title': 'CHỦ TRÌ / THƯ KÝ', 'signer_name': 'Ngô Văn I', 'default_recipients': '- Các thành phần dự họp;\n- Lưu: VT.'},
                        'variables': [
                            {'variable_key': '1', 'label': 'Tên biên bản (Về việc...)', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '2', 'label': 'Thời gian bắt đầu và địa điểm', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '3', 'label': 'Thành phần tham dự, Chủ tọa, Thư ký', 'data_type': 'long_text', 'is_required': True},
                            {'variable_key': '4', 'label': 'Diễn biến và nội dung chi tiết cuộc họp', 'data_type': 'long_text', 'is_required': True}
                        ],
                        'prompt': {'system_prompt': 'Soạn thảo Biên bản dựa trên {1}, {2}, {3}, {4}.', 'enable_custom_instructions': True}
                    },
                    {
                        'name': 'Mẫu 1.10 - Giấy nghỉ phép',
                        'description': 'Mẫu Giấy nghỉ phép ban hành cấp cho cán bộ, công chức, viên chức và người lao động.',
                        'category': 'Giấy nghỉ phép',
                        'default_abstract': 'Giấy nghỉ phép năm của cán bộ nhân viên',
                        'view_config': {'show_national_emblem': True, 'show_motto': True, 'show_doc_number': True, 'show_issuing_body': True, 'show_location_date': True, 'show_recipient_top': False, 'show_legal_basis': False, 'show_abstract': False, 'show_recipient_bottom': True, 'show_signature': True},
                        'header_footer': {'doc_type': 'GIẤY NGHỈ PHÉP', 'parent_agency': 'BỘ Y TẾ', 'issuing_agency': 'VĂN PHÒNG BỘ', 'national_name': 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 'motto': 'Độc lập - Tự do - Hạnh phúc', 'signer_title': 'THỦ TRƯỞNG CƠ QUAN', 'signer_name': 'Đỗ Văn K', 'default_recipients': '- Người nghỉ phép;\n- Phòng Kế toán;\n- Lưu: VT, TCCB.'},
                        'variables': [
                            {'variable_key': '1', 'label': 'Họ và tên người nghỉ phép', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '2', 'label': 'Chức vụ, đơn vị công tác', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '3', 'label': 'Thời gian nghỉ (Từ ngày... Đến ngày...)', 'data_type': 'text', 'is_required': True},
                            {'variable_key': '4', 'label': 'Nơi nghỉ phép và lý do', 'data_type': 'text', 'is_required': True}
                        ],
                        'prompt': {'system_prompt': 'Soạn thảo Giấy nghỉ phép dựa trên {1}, {2}, {3}, {4}.', 'enable_custom_instructions': True}
                    }
                ]
                for item in templates_data:
                    t = Template(
                        name=item['name'],
                        description=item['description'],
                        category=item['category'],
                        default_abstract=item['default_abstract']
                    )
                    session.add(t)
                    await session.flush()
                    session.add(TemplateViewConfig(template_id=t.id, **item['view_config']))
                    session.add(TemplateHeaderFooter(template_id=t.id, **item['header_footer']))
                    for var in item['variables']:
                        session.add(TemplateVariable(template_id=t.id, **var))
                    session.add(TemplatePrompt(template_id=t.id, **item['prompt']))
                await session.commit()
    except Exception as e:
        print(f"Startup DB init warning: {e}")
    yield

app = FastAPI(
    title="AI Admin Document Template Designer API", 
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(templates_router, prefix="/api/v1/templates", tags=["templates"])
