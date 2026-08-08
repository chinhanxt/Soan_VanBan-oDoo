# 📄 Admin Document Template Designer & AI Drafting System

Hệ thống Quản lý Mẫu & Soạn thảo Văn bản Hành chính AI theo chuẩn **Nghị định 30/2020/NĐ-CP**.

---

## ✨ Tính Năng Nổi Bật

### 🏛️ 1. Quản Lý Mẫu Văn Bản Hành Chính (Template Management)
- **10 Mẫu Hành chính Chuẩn**: Tích hợp sẵn 10 mẫu văn bản hành chính theo Nghị định 30/2020 (Nghị quyết, Quyết định cá biệt/gián tiếp, Kế hoạch, Công văn, Công điện, Giấy mời, Giấy giới thiệu, Biên bản, Giấy nghỉ phép).
- **Cấu Hình 10 Thành Phần Thể Thức**: Tùy chỉnh bật/tắt hiển thị Quốc hiệu, Quốc huy, Số ký hiệu, Cơ quan ban hành, Căn cứ pháp lý, Trích yếu, Kính gửi, Nơi nhận, Chức danh & Người ký với chỉ số tích đỏ trực quan.
- **Xem Trước Giấy A4 Tương Tác**: Xem trước tờ giấy A4 chuẩn tỷ lệ 580px, hỗ trợ kéo rê di chuyển (`Drag-to-Pan`), cuộn chuột thu phóng (`Ctrl + Wheel`) và xem 100% vừa màn hình.

### 📝 2. Trình Soạn Thảo Văn Bản AI (Document Drafting Editor)
- **Quy Trình 3 Bước**:
  1. **Bước 1: Thiết lập ban đầu**: Chọn mẫu từ Database API, tự động đồng bộ Cơ quan chủ quản, Cơ quan ban hành, Số ký hiệu, Địa danh, Nơi nhận và Người ký.
  2. **Bước 2: Tạo nội dung AI**: Nhập các thông tin mục đích, căn cứ, đối tượng tiếp nhận, cấu trúc văn bản và tải lên tài liệu tham khảo (.docx, .pdf, .txt, .mp3, .wav,...).
  3. **Bước 3: Tinh chỉnh AI**: Trò chuyện tương tác với Trợ lý AI để tinh chỉnh từng câu chữ trực tiếp trên tờ giấy A4.
- **Thanh Định Dạng Kiểu MS Word**: Thanh ribbon nằm ngang màu trắng thiết kế theo giao diện Microsoft Word (In đậm `B`, In nghiêng `I`, Gạch chân `U`, Căn lề, Danh sách, Bảng, Thêm/Bớt lề, Undo/Redo).
- **Xuất Tệp**: Hỗ trợ xuất file Microsoft Word (`.docx`) và PDF (`.pdf`) chuẩn thể thức với biểu tượng Word & PDF chuẩn.

---

## 🛠️ Công Nghệ Sử Dụng (Tech Stack)

### **Frontend**
- **Framework**: React 18, TypeScript, Vite
- **Styling**: Vanilla CSS (CSS Modules & Custom Properties, Micro-animations)
- **Icons**: Lucide Icons & Official MS Word / PDF SVGs

### **Backend**
- **Framework**: FastAPI (Python 3.10+)
- **Database**: SQLite / SQLAlchemy ORM
- **API**: RESTful API (/api/v1/templates)

---

## 🚀 Hướng Dẫn Cài Đặt & Khởi Chạy

### 1. Yêu Cầu Tiền Đề
- Node.js (v18+) & `npm`
- Python (v3.10+) & `pip`

### 2. Cấu Hình & Chạy Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Trên Linux/macOS
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Backend sẽ khởi chạy tại: `http://localhost:8000` (Swagger UI: `http://localhost:8000/docs`).

### 3. Cấu Hình & Chạy Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend sẽ khởi chạy tại: `http://localhost:5173`.

### 4. Build Production Frontend
```bash
cd frontend
npm run build
```

---

## 📂 Cấu Trúc Thư Mục Dự Án

```
admin-doc-template-designer/
├── backend/
│   ├── app/
│   │   ├── api/          # Endpoints API RESTful
│   │   ├── models.py     # Schema cơ sở dữ liệu SQLAlchemy
│   │   └── main.py       # Khởi tạo FastAPI & dữ liệu seed 10 mẫu
│   └── requirements.txt  # Thư viện Python
├── frontend/
│   ├── src/
│   │   ├── components/   # Các Component A4 Canvas, Ribbon Toolbar, Steps
│   │   ├── pages/        # DocumentDraftingPage, TemplateEditorPage, TemplateLibraryPage
│   │   ├── services/     # API Client Services
│   │   └── types/        # TypeScript Interfaces
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

---

## 📄 Giấy Phép (License)
Dự án được phát triển cho hệ thống quản lý và soạn thảo văn bản hành chính doanh nghiệp / cơ quan nhà nước.
