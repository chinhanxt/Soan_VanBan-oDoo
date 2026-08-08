import React from 'react';
import { Template, ViewConfig } from '../../types/template';
import { Check } from 'lucide-react';
import { AutoResizeTextarea } from '../AutoResizeTextarea';

interface BasicInfoTabProps {
  template: Template;
  onChange: (updated: Template) => void;
}

const DEFAULT_VIEW_CONFIG: ViewConfig = {
  show_national_emblem: true,
  show_motto: true,
  show_doc_number: true,
  show_issuing_body: true,
  show_location_date: true,
  show_recipient_top: false,
  show_legal_basis: false,
  show_abstract: true,
  show_recipient_bottom: true,
  show_signature: true,
};

export const BasicInfoTab: React.FC<BasicInfoTabProps> = ({ template, onChange }) => {
  const currentViewConfig = { ...DEFAULT_VIEW_CONFIG, ...(template.view_config || {}) };

  const handleToggle = (key: keyof ViewConfig) => {
    onChange({
      ...template,
      view_config: {
        ...currentViewConfig,
        [key]: !currentViewConfig[key],
      },
    });
  };

  const TOGGLE_ITEMS: { key: keyof ViewConfig; label: string; desc: string }[] = [
    { key: 'show_national_emblem', label: 'Quốc hiệu (CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM)', desc: 'Hiển thị dòng Quốc hiệu in hoa ở góc trên bên phải' },
    { key: 'show_motto', label: 'Tiêu ngữ (Độc lập - Tự do - Hạnh phúc)', desc: 'Hiển thị Tiêu ngữ in đậm ở dưới Quốc hiệu' },
    { key: 'show_doc_number', label: 'Số và ký hiệu văn bản', desc: 'Số thứ tự và viết tắt tên cơ quan ban hành' },
    { key: 'show_issuing_body', label: 'Tên cơ quan, đơn vị ban hành', desc: 'Tên cơ quan chủ quản và tên cơ quan trực tiếp ban hành' },
    { key: 'show_location_date', label: 'Địa danh và Ngày tháng năm ban hành', desc: 'Hiển thị địa điểm và ngày ban hành văn bản' },
    { key: 'show_recipient_top', label: 'Nơi nhận / Kính gửi ở đầu văn bản', desc: 'Phù hợp cho Công văn, Tờ trình gửi các cơ quan' },
    { key: 'show_legal_basis', label: 'Căn cứ pháp lý ban hành', desc: 'Liệt kê các văn bản pháp luật căn cứ trước nội dung' },
    { key: 'show_abstract', label: 'Trích yếu nội dung (Về việc...)', desc: 'Tóm tắt ngắn gọn mục đích văn bản' },
    { key: 'show_recipient_bottom', label: 'Nơi nhận ở cuối văn bản', desc: 'Danh sách các đơn vị nhận để thực hiện và lưu giữ' },
    { key: 'show_signature', label: 'Chức vụ, Chữ ký & Đóng dấu', desc: 'Thẩm quyền ký ban hành ở góc dưới bên phải' },
  ];

  return (
    <div className="tab-content">
      {/* Section Header */}
      <div className="section-header">
        <h3 className="section-title">Thông tin cơ bản</h3>
      </div>

      <div className="form-vertical-stack">
        {/* Hàng 1: Tên mẫu (Full Width) */}
        <div className="form-group full-width">
          <label className="form-label">
            Tên mẫu <span className="required">*</span>
          </label>
          <input
            type="text"
            className="form-input auto-grow-input"
            value={template.name || ''}
            onChange={(e) => onChange({ ...template, name: e.target.value })}
            placeholder="VD: Đơn xin nghỉ phép"
          />
        </div>

        {/* Hàng 2: Mô tả ngắn (Auto resize height according to lines, no scrollbar) & Danh mục */}
        <div className="form-row-group">
          <div className="form-group flex-1">
            <label className="form-label">
              Mô tả ngắn <span className="optional-tag">(tùy chọn)</span>
            </label>
            <AutoResizeTextarea
              value={template.description || ''}
              onValueChange={(val) => onChange({ ...template, description: val })}
              placeholder="Mục đích sử dụng mẫu..."
              minHeight={38}
            />
          </div>

          <div className="form-group category-small-group">
            <label className="form-label">Danh mục</label>
            <input
              type="text"
              className="form-input"
              value={template.category || ''}
              onChange={(e) => onChange({ ...template, category: e.target.value })}
              placeholder="VD: Hành chính"
            />
          </div>
        </div>

        {/* Hàng 3: Về việc (Trích yếu mặc định) (Auto resize height according to lines, no scrollbar) */}
        <div className="form-group full-width">
          <label className="form-label">Về việc (Trích yếu mặc định)</label>
          <AutoResizeTextarea
            value={template.default_abstract || ''}
            onValueChange={(val) => onChange({ ...template, default_abstract: val })}
            placeholder="VD: Về việc thông qua Kế hoạch phát triển và bổ sung dự toán ngân sách"
            minHeight={38}
          />
        </div>
      </div>

      <div className="section-divider" />

      {/* Section Header */}
      <div className="section-header">
        <h3 className="section-title">10 thành phần thể thức (Tích đỏ để bật hiển thị)</h3>
      </div>

      {/* Checklist with Red Checkmark Boxes */}
      <div className="toggles-list-stack">
        {TOGGLE_ITEMS.map((item) => {
          const isChecked = !!currentViewConfig[item.key];
          return (
            <div
              key={item.key}
              className={`toggle-row-item ${isChecked ? 'active' : ''}`}
              onClick={() => handleToggle(item.key)}
            >
              {/* Red Checkbox Square */}
              <div className={`red-checkbox-square ${isChecked ? 'checked' : ''}`}>
                {isChecked && <Check size={13} className="check-icon" />}
              </div>

              <div className="toggle-row-text">
                <span className="toggle-row-title">{item.label}</span>
                <span className="toggle-row-sub">{item.desc}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
