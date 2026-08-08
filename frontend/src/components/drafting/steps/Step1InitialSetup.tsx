import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, ChevronDown, Check } from 'lucide-react';
import { DraftingMetadata, SystemTemplateItem } from '../../../types/drafting';
import { SYSTEM_TEMPLATES } from '../../../data/systemTemplates';
import { api } from '../../../services/api';
import './Step1InitialSetup.css';

interface Step1InitialSetupProps {
  metadata: DraftingMetadata;
  onChange: (updated: Partial<DraftingMetadata>) => void;
  onNext: () => void;
}

export const Step1InitialSetup: React.FC<Step1InitialSetupProps> = ({
  metadata,
  onChange,
  onNext,
}) => {
  const [customInput, setCustomInput] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [templateList, setTemplateList] = useState<SystemTemplateItem[]>(SYSTEM_TEMPLATES);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch live templates directly from API (Database Single Source of Truth)
  const fetchTemplatesFromApi = async () => {
    try {
      const data = await api.getTemplates();
      if (data && data.length > 0) {
        const mappedItems: SystemTemplateItem[] = data.map((tmpl) => {
          const docType = tmpl.header_footer?.doc_type || tmpl.category?.toUpperCase() || 'VĂN BẢN';
          let badge = 'NQ';
          if (docType.includes('QUYẾT ĐỊNH')) badge = 'QU';
          else if (docType.includes('KẾ HOẠCH')) badge = 'KH';
          else if (docType.includes('CÔNG VĂN')) badge = 'CV';
          else if (docType.includes('CÔNG ĐIỆN')) badge = 'CĐ';
          else if (docType.includes('GIẤY MỜI')) badge = 'GM';
          else if (docType.includes('GIẤY GIỚI THIỆU')) badge = 'GGT';
          else if (docType.includes('BIÊN BẢN')) badge = 'BB';
          else if (docType.includes('GIẤY NGHỈ PHÉP')) badge = 'GNP';
          else if (docType.includes('NGHỊ QUYẾT')) badge = 'NQ';
          else badge = docType.substring(0, 2).toUpperCase();

          return {
            id: String(tmpl.id),
            name: tmpl.name,
            category: tmpl.category,
            typeBadge: badge,
            documentType: docType,
            description: tmpl.description || '',
            abstract: tmpl.default_abstract || '',
            parentAgency: tmpl.header_footer?.parent_agency || '',
            issuingAgency: tmpl.header_footer?.issuing_agency || '',
            documentSymbol: `01/${badge}-XXX`,
            signerTitle: tmpl.header_footer?.signer_title || '',
            signerName: tmpl.header_footer?.signer_name || '',
            defaultRecipients: tmpl.header_footer?.default_recipients || '',
            showLegalBasis: tmpl.view_config?.show_legal_basis ?? false,
            showRecipientTop: tmpl.view_config?.show_recipient_top ?? false,
            bodyParagraphs: [],
          };
        });
        setTemplateList(mappedItems);
      }
    } catch (err) {
      console.warn('Using fallback system templates list:', err);
    }
  };

  useEffect(() => {
    fetchTemplatesFromApi();
  }, []);

  const selectedTemplate = templateList.find((t) => t.id === metadata.aiTemplate);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelectTemplate = (template: SystemTemplateItem | null) => {
    if (!template) {
      onChange({
        aiTemplate: '',
        documentType: '',
        typeBadge: '--',
        parentAgency: '',
        issuingAgency: '',
        location: '',
        documentSymbol: '',
        signerTitle: '',
        signerName: '',
        documentAbstract: '',
        documentBodyParagraphs: [],
        defaultRecipientsText: '',
        showLegalBasis: false,
        showRecipientTop: false,
      });
    } else {
      onChange({
        aiTemplate: template.id,
        documentType: template.documentType,
        typeBadge: template.typeBadge,
        parentAgency: template.parentAgency || '',
        issuingAgency: template.issuingAgency || '',
        location: template.location || '',
        documentSymbol: template.documentSymbol || '',
        signerTitle: template.signerTitle || '',
        signerName: template.signerName || '',
        documentAbstract: template.abstract,
        documentBodyParagraphs: template.bodyParagraphs,
        defaultRecipientsText: template.defaultRecipients || '',
        showLegalBasis: template.showLegalBasis ?? false,
        showRecipientTop: template.showRecipientTop ?? false,
      });
    }
    setIsDropdownOpen(false);
  };

  const toggleRecipient = (id: string) => {
    const updated = metadata.recipients.map((r) =>
      r.id === id ? { ...r, selected: !r.selected } : r
    );
    onChange({ recipients: updated });
  };

  const handleAddCustom = () => {
    if (!customInput.trim()) return;
    onChange({ customRecipients: [...metadata.customRecipients, customInput.trim()] });
    setCustomInput('');
  };

  const handleToggleDropdown = () => {
    if (!isDropdownOpen) {
      fetchTemplatesFromApi(); // Refresh latest templates from DB before opening
    }
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <div className="step1-container">
      {/* Custom Template Dropdown Card */}
      <div className="ai-template-card">
        <div className="ai-template-header">
          <span>CHỌN MẪU VĂN BẢN</span>
        </div>
        <div className="custom-select-wrapper" ref={dropdownRef}>
          <div className="custom-select-trigger" onClick={handleToggleDropdown}>
            <div className="selected-template-preview">
              {selectedTemplate ? (
                <span className="selected-template-name">{selectedTemplate.name}</span>
              ) : (
                <span className="selected-template-name" style={{ color: '#9ca3af', fontWeight: 500 }}>
                  Vui lòng chọn mẫu văn bản ({templateList.length} mẫu)...
                </span>
              )}
            </div>
            <ChevronDown
              size={16}
              style={{
                color: '#dc2626',
                transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.15s ease',
              }}
            />
          </div>

          {isDropdownOpen && (
            <div className="custom-select-panel">
              <div
                className="dropdown-reset-option"
                onClick={() => handleSelectTemplate(null)}
              >
                <span>Xóa chọn mẫu (Khung văn bản trống)</span>
              </div>

              {templateList.map((tmpl) => {
                const isSelected = tmpl.id === metadata.aiTemplate;
                return (
                  <div
                    key={tmpl.id}
                    className={`dropdown-template-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectTemplate(tmpl)}
                  >
                    <div className="dropdown-item-content">
                      <div className="dropdown-item-title">
                        <span>{tmpl.name}</span>
                        <span className="dropdown-category-pill">{tmpl.category}</span>
                      </div>
                      <span className="dropdown-item-desc">{tmpl.description}</span>
                    </div>
                    {isSelected && <Check size={16} color="#dc2626" style={{ marginLeft: 'auto' }} />}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid-2-col">
        <div className="form-field">
          <label>Hình thức văn bản</label>
          <select
            className="form-control-select"
            value={metadata.documentForm}
            onChange={(e) => onChange({ documentForm: e.target.value })}
          >
            <option value="Hành chính (NĐ 30/2020/NĐ-CP)">Hành chính (NĐ 30/2020/NĐ-CP)</option>
          </select>
        </div>

        <div className="form-field">
          <label>Loại văn bản</label>
          <input
            type="text"
            className="form-control-input"
            value={metadata.documentType}
            placeholder="VD: QUYẾT ĐỊNH"
            onChange={(e) => onChange({ documentType: e.target.value })}
          />
        </div>
      </div>

      {/* Issuing Agency Group Card */}
      <div className="form-group-card issuing-agency-card">
        <div className="form-card-title">
          <span>Đơn vị ban hành chính</span>
        </div>

        <div className="grid-2-col">
          <div className="form-field">
            <label>CƠ QUAN CHỦ QUẢN</label>
            <input
              type="text"
              className="form-control-input"
              value={metadata.parentAgency}
              placeholder="VD: UBND TỈNH ABC"
              onChange={(e) => onChange({ parentAgency: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label>MÃ ĐƠN VỊ</label>
            <input
              type="text"
              className="form-control-input"
              value={metadata.unitCode}
              placeholder="VD: ABC"
              onChange={(e) => onChange({ unitCode: e.target.value })}
            />
          </div>
        </div>

        <div className="form-field">
          <label>CƠ QUAN BAN HÀNH</label>
          <input
            type="text"
            className="form-control-input"
            value={metadata.issuingAgency}
            placeholder="VD: Tổ chức D"
            onChange={(e) => onChange({ issuingAgency: e.target.value })}
          />
        </div>

        <div className="checkbox-label">
          <input
            type="checkbox"
            id="jointDoc"
            checked={metadata.isJointDocument}
            onChange={(e) => onChange({ isJointDocument: e.target.checked })}
          />
          <label htmlFor="jointDoc">Là văn bản liên tịch (nhiều đơn vị)</label>
        </div>
      </div>

      <div className="grid-2-col">
        <div className="form-field">
          <label>ĐỊA DANH</label>
          <input
            type="text"
            className="form-control-input"
            value={metadata.location}
            placeholder="VD: Tp. Hồ Chí Minh"
            onChange={(e) => onChange({ location: e.target.value })}
          />
        </div>

        <div className="form-field">
          <label>NGÀY BAN HÀNH</label>
          <input
            type="date"
            className="form-control-input"
            value={metadata.issueDate}
            onChange={(e) => onChange({ issueDate: e.target.value })}
          />
        </div>
      </div>

      <div className="grid-2-col">
        <div className="form-field">
          <label>SỐ VĂN BẢN</label>
          <input
            type="text"
            className="form-control-input"
            value={metadata.documentNumber}
            placeholder="VD: 01"
            onChange={(e) => onChange({ documentNumber: e.target.value })}
          />
        </div>

        <div className="form-field">
          <label>SỐ & KÝ HIỆU</label>
          <input
            type="text"
            className="form-control-input"
            value={metadata.documentSymbol}
            placeholder="VD: 01/TB-XXX"
            onChange={(e) => onChange({ documentSymbol: e.target.value })}
          />
        </div>
      </div>

      {/* Header Ratio Slider Card */}
      <div className="form-group-card">
        <div className="form-card-title">
          <span>CĂN CHỈNH HEADER</span>
          <span className="badge-red">{metadata.headerRatio} / {100 - metadata.headerRatio}</span>
        </div>

        <div className="slider-container">
          <div className="slider-labels">
            <span>Cơ quan ({metadata.headerRatio}%)</span>
            <span>Quốc hiệu ({100 - metadata.headerRatio}%)</span>
          </div>
          <input
            type="range"
            min="20"
            max="80"
            className="slider-range-input"
            value={metadata.headerRatio}
            onChange={(e) => onChange({ headerRatio: Number(e.target.value) })}
          />
        </div>
      </div>

      {/* Recipients Card */}
      <div className="form-group-card">
        <div className="form-card-title">
          <span>NƠI NHẬN VĂN BẢN (TUỲ CHỌN)</span>
        </div>

        <div className="recipients-grid">
          {metadata.recipients.map((rec) => (
            <button
              type="button"
              key={rec.id}
              className={`recipient-item-btn ${rec.selected ? 'selected' : ''}`}
              onClick={() => toggleRecipient(rec.id)}
            >
              <span>{rec.label}</span>
              {rec.selected && <Check size={13} color="#dc2626" />}
            </button>
          ))}
        </div>

        <div className="add-custom-recipient-row">
          <input
            type="text"
            className="form-control-input"
            style={{ flex: 1 }}
            placeholder="Thêm nơi nhận khác..."
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddCustom()}
          />
          <button type="button" className="btn-add-recipient" onClick={handleAddCustom}>
            Thêm
          </button>
        </div>

        {metadata.customRecipients.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
            {metadata.customRecipients.map((c, idx) => (
              <span
                key={idx}
                style={{
                  fontSize: '11.5px',
                  fontWeight: 600,
                  backgroundColor: '#f1f5f9',
                  color: '#334155',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  border: '1px solid #cbd5e1',
                }}
              >
                {c}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Signer Info Card */}
      <div className="form-group-card">
        <div className="form-card-title">
          <span>THÔNG TIN NGƯỜI KÝ</span>
        </div>

        <div className="grid-2-col">
          <div className="form-field">
            <label>CHỨC DANH NGƯỜI KÝ</label>
            <input
              type="text"
              className="form-control-input"
              value={metadata.signerTitle}
              placeholder="VD: GIÁM ĐỐC"
              onChange={(e) => onChange({ signerTitle: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label>HỌ VÀ TÊN NGƯỜI KÝ</label>
            <input
              type="text"
              className="form-control-input"
              value={metadata.signerName}
              placeholder="VD: Nguyễn Văn A"
              onChange={(e) => onChange({ signerName: e.target.value })}
            />
          </div>
        </div>
      </div>

      <button type="button" className="btn-next-step" onClick={onNext}>
        <span>Tới bước 2 (Tạo nội dung AI)</span>
        <ArrowRight size={16} />
      </button>
    </div>
  );
};
