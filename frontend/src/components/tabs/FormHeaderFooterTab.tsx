import React, { useState, useRef, useEffect } from 'react';
import { Template, HeaderFooter } from '../../types/template';
import { ChevronDown, Check } from 'lucide-react';
import { AutoResizeTextarea } from '../AutoResizeTextarea';

interface FormHeaderFooterTabProps {
  template: Template;
  onChange: (updated: Template) => void;
}

const DEFAULT_HEADER_FOOTER: HeaderFooter = {
  doc_type: 'THÔNG BÁO',
  doc_type_custom_name: '',
  parent_agency: '',
  issuing_agency: '[CƠ QUAN BAN HÀNH]',
  national_name: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
  motto: 'Độc lập - Tự do - Hạnh phúc',
  signer_title: '[CHỨC VỤ]',
  signer_name: '[Họ và tên]',
  default_recipients: '- Như trên;\n- Lưu: VT.',
};

const DOC_TYPE_OPTIONS = [
  'THÔNG BÁO',
  'QUYẾT ĐỊNH',
  'NGHỊ QUYẾT',
  'TỜ TRÌNH',
  'KẾ HOẠCH',
  'BÁO CÁO',
  'CÔNG VĂN',
  'CÔNG ĐIỆN',
  'GIẤY MỜI',
  'GIẤY GIỚI THIỆU',
  'BIÊN BẢN',
  'GIẤY NGHỈ PHÉP',
  'CHỈ THỊ',
  'HƯỚNG DẪN',
  '(Tùy chỉnh)',
];

export const FormHeaderFooterTab: React.FC<FormHeaderFooterTabProps> = ({ template, onChange }) => {
  const currentHeaderFooter = { ...DEFAULT_HEADER_FOOTER, ...(template.header_footer || {}) };
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleChange = (field: keyof HeaderFooter, value: string) => {
    onChange({
      ...template,
      header_footer: {
        ...currentHeaderFooter,
        [field]: value,
      },
    });
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto expand textarea height according to content lines
  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(48, textareaRef.current.scrollHeight)}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [currentHeaderFooter.default_recipients]);

  const handleRecipientsChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    handleChange('default_recipients', e.target.value);
  };

  return (
    <div className="tab-content">
      {/* Section Title */}
      <div className="section-header">
        <h3 className="section-title">Loại văn bản & Cơ quan ban hành</h3>
      </div>

      <div className="form-vertical-stack">
        {/* Row 1: Document Type & Custom Name */}
        <div className="form-row-group">
          <div className="form-group flex-1" ref={dropdownRef}>
            <label className="form-label">
              Loại văn bản <span className="required">*</span>
            </label>

            {/* Custom Interactive Redesigned Dropdown Menu */}
            <div className="custom-dropdown-container">
              <button
                type="button"
                className="custom-dropdown-trigger"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <span>{currentHeaderFooter.doc_type || 'THÔNG BÁO'}</span>
                <ChevronDown size={14} className={`arrow-icon ${isDropdownOpen ? 'open' : ''}`} />
              </button>

              {isDropdownOpen && (
                <div className="custom-dropdown-menu">
                  {DOC_TYPE_OPTIONS.map((opt) => {
                    const isSelected = currentHeaderFooter.doc_type === opt;
                    return (
                      <div
                        key={opt}
                        className={`custom-dropdown-item ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          handleChange('doc_type', opt);
                          setIsDropdownOpen(false);
                        }}
                      >
                        <span>{opt}</span>
                        {isSelected && <Check size={13} className="check-mark" />}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {currentHeaderFooter.doc_type === '(Tùy chỉnh)' ? (
            <div className="form-group flex-1">
              <label className="form-label">
                Tên loại tùy chỉnh <span className="required">*</span>
              </label>
              <input
                type="text"
                className="form-input auto-grow-input"
                value={currentHeaderFooter.doc_type_custom_name || ''}
                onChange={(e) => handleChange('doc_type_custom_name', e.target.value)}
                placeholder="VD: GIẤY XÁC NHẬN, ĐỀ ÁN..."
              />
            </div>
          ) : (
            <div className="form-group flex-1">
              <label className="form-label">Tên hiển thị thực tế</label>
              <input
                type="text"
                className="form-input readonly-input"
                value={currentHeaderFooter.doc_type}
                readOnly
              />
            </div>
          )}
        </div>

        {/* Row 2: Parent Agency & Issuing Agency */}
        <div className="form-row-group">
          <div className="form-group flex-1">
            <label className="form-label">Cơ quan cấp trên (nếu có)</label>
            <input
              type="text"
              className="form-input auto-grow-input"
              value={currentHeaderFooter.parent_agency || ''}
              onChange={(e) => handleChange('parent_agency', e.target.value)}
              placeholder="VD: BỘ THÔNG TIN VÀ TRUYỀN THÔNG"
            />
          </div>

          <div className="form-group flex-1">
            <label className="form-label">
              Cơ quan ban hành <span className="required">*</span>
            </label>
            <input
              type="text"
              className="form-input auto-grow-input"
              value={currentHeaderFooter.issuing_agency || ''}
              onChange={(e) => handleChange('issuing_agency', e.target.value)}
              placeholder="VD: VĂN PHÒNG BỘ, ỦY BAN NHÂN DÂN..."
            />
          </div>
        </div>

        {/* Row 3: National Name & Motto */}
        <div className="form-row-group">
          <div className="form-group flex-1">
            <label className="form-label">Quốc hiệu</label>
            <input
              type="text"
              className="form-input auto-grow-input"
              value={currentHeaderFooter.national_name || ''}
              onChange={(e) => handleChange('national_name', e.target.value)}
              placeholder="CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"
            />
          </div>

          <div className="form-group flex-1">
            <label className="form-label">Tiêu ngữ</label>
            <input
              type="text"
              className="form-input auto-grow-input"
              value={currentHeaderFooter.motto || ''}
              onChange={(e) => handleChange('motto', e.target.value)}
              placeholder="Độc lập - Tự do - Hạnh phúc"
            />
          </div>
        </div>

        <div className="section-divider" />

        {/* Short Title: Signer Info */}
        <div className="section-header">
          <h3 className="section-title">Thẩm quyền ký & Nơi nhận</h3>
        </div>

        {/* Row 4: Signer Title & Name */}
        <div className="form-row-group">
          <div className="form-group flex-1">
            <label className="form-label">Chức danh người ký</label>
            <input
              type="text"
              className="form-input auto-grow-input"
              value={currentHeaderFooter.signer_title || ''}
              onChange={(e) => handleChange('signer_title', e.target.value)}
              placeholder="VD: GIÁM ĐỐC SỞ, CHÁNH VĂN PHÒNG"
            />
          </div>

          <div className="form-group flex-1">
            <label className="form-label">Họ và tên người ký</label>
            <input
              type="text"
              className="form-input auto-grow-input"
              value={currentHeaderFooter.signer_name || ''}
              onChange={(e) => handleChange('signer_name', e.target.value)}
              placeholder="VD: Nguyễn Văn A"
            />
          </div>
        </div>

        {/* Row 5: Recipients with Auto-Height Expansion (No scrollbars) */}
        <div className="form-group full-width">
          <label className="form-label">Danh sách nơi nhận (mỗi đơn vị một dòng)</label>
          <AutoResizeTextarea
            value={currentHeaderFooter.default_recipients || ''}
            onValueChange={(val) => handleChange('default_recipients', val)}
            placeholder="- Như trên;&#10;- Các đơn vị trực thuộc;&#10;- Lưu: VT."
            minHeight={54}
          />
        </div>
      </div>
    </div>
  );
};
