import React from 'react';
import { Upload } from 'lucide-react';
import { AICreationFormData } from '../../../types/drafting';
import './Step2AICreation.css';

interface Step2AICreationProps {
  formData: AICreationFormData;
  onChange: (updated: Partial<AICreationFormData>) => void;
  onGenerateAI: () => void;
}

export const Step2AICreation: React.FC<Step2AICreationProps> = ({
  formData,
  onChange,
  onGenerateAI,
}) => {
  return (
    <div className="step2-container">
      <div className="prompt-field-group">
        <div className="prompt-label-row">
          <span>1. Tên tổ chức/cá nhân ban hành *</span>
        </div>
        <textarea
          className="prompt-textarea"
          placeholder="VD: Tổ chức D"
          value={formData.organizationName}
          onChange={(e) => onChange({ organizationName: e.target.value })}
        />
      </div>

      <div className="prompt-field-group">
        <div className="prompt-label-row">
          <span>2. Mục đích và nội dung chính *</span>
        </div>
        <textarea
          className="prompt-textarea"
          placeholder="VD: Tổ chức Hội nghị sơ kết hoạt động quý III năm 2026"
          value={formData.purposeAndMainContent}
          onChange={(e) => onChange({ purposeAndMainContent: e.target.value })}
        />
      </div>

      <div className="prompt-field-group">
        <div className="prompt-label-row">
          <span>3. Đối tượng tiếp nhận (tuỳ chọn)</span>
        </div>
        <textarea
          className="prompt-textarea"
          placeholder="VD: Toàn thể các phòng ban"
          value={formData.targetAudience}
          onChange={(e) => onChange({ targetAudience: e.target.value })}
        />
      </div>

      <div className="prompt-field-group">
        <div className="prompt-label-row">
          <span>4. Căn cứ pháp lý và thực tiễn (tuỳ chọn)</span>
        </div>
        <textarea
          className="prompt-textarea"
          placeholder="VD: Kế hoạch công tác năm 2026"
          value={formData.legalBasis}
          onChange={(e) => onChange({ legalBasis: e.target.value })}
        />
        <span className="field-hint-text">
          Thông tin sẽ được AI tham khảo và lồng ghép vào nội dung văn bản
        </span>
      </div>

      <div className="prompt-field-group">
        <div className="prompt-label-row">
          <span>5. Mô tả cấu trúc văn bản (tuỳ chọn)</span>
        </div>
        <textarea
          className="prompt-textarea"
          placeholder="VD: Gồm 4 mục chính"
          value={formData.structureDescription}
          onChange={(e) => onChange({ structureDescription: e.target.value })}
        />
      </div>

      <div className="prompt-field-group">
        <div className="prompt-label-row">
          <span>Tài liệu tham khảo</span>
        </div>
        <span className="field-hint-text">
          Tối đa 5 file, 50MB/file • .docx, .doc, .pdf, .txt, .xlsx, .xls, .csv, .mp3, .wav, .m4a
        </span>
        <div className="upload-drop-zone">
          <Upload size={24} color="#64748b" />
          <span style={{ fontSize: '13px', color: '#475569' }}>
            Nhấn để chọn hoặc kéo thả file
          </span>
        </div>
      </div>

      <button type="button" className="btn-generate-ai" onClick={onGenerateAI}>
        Tạo nội dung
      </button>
    </div>
  );
};
