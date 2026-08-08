import React, { useState } from 'react';
import { Info, Edit3, Sparkles, History, Save } from 'lucide-react';
import './DraftingGuidanceModal.css';

interface DraftingGuidanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DraftingGuidanceModal: React.FC<DraftingGuidanceModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  if (!isOpen) return null;

  const handleStart = () => {
    if (dontShowAgain) {
      localStorage.setItem('hide_drafting_guidance', 'true');
    }
    onClose();
  };

  return (
    <div className="guidance-modal-backdrop" onClick={onClose}>
      <div className="guidance-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="guidance-header">
          <div className="guidance-icon-badge">
            <Info size={20} />
          </div>
          <h2 className="guidance-title">HƯỚNG DẪN TINH CHỈNH VĂN BẢN</h2>
        </div>

        <p className="guidance-subtitle">
          Bước hoàn thiện văn bản trước khi ban hành với các công cụ hỗ trợ:
        </p>

        <div className="guidance-feature-grid">
          <div className="guidance-feature-card">
            <div className="feature-card-icon" style={{ color: '#dc2626' }}>
              <Edit3 size={18} />
            </div>
            <div>
              <h4 className="feature-card-title">Biên tập & Chỉnh sửa</h4>
              <p className="feature-card-desc">
                Sửa lỗi chính tả, định dạng lại cấu trúc hoặc thêm nội dung thủ công trực tiếp.
              </p>
            </div>
          </div>

          <div className="guidance-feature-card">
            <div className="feature-card-icon" style={{ color: '#ec4899' }}>
              <Sparkles size={18} />
            </div>
            <div>
              <h4 className="feature-card-title">Trợ lý AI Tinh chỉnh</h4>
              <p className="feature-card-desc">
                Sử dụng lệnh AI để viết lại câu văn, mở rộng ý hoặc điều chỉnh giọng văn.
              </p>
            </div>
          </div>

          <div className="guidance-feature-card">
            <div className="feature-card-icon" style={{ color: '#f59e0b' }}>
              <History size={18} />
            </div>
            <div>
              <h4 className="feature-card-title">Xem lịch sử chỉnh sửa với AI</h4>
              <p className="feature-card-desc">
                Xem lại các thay đổi do AI thực hiện, so sánh và khôi phục phiên bản cũ dễ dàng.
              </p>
            </div>
          </div>

          <div className="guidance-feature-card">
            <div className="feature-card-icon" style={{ color: '#10b981' }}>
              <Save size={18} />
            </div>
            <div>
              <h4 className="feature-card-title">Xuất bản & Lưu trữ</h4>
              <p className="feature-card-desc">
                Lưu lại phiên bản hoàn chỉnh vào hệ thống hoặc xuất ra file Word/PDF.
              </p>
            </div>
          </div>
        </div>

        <div className="guidance-footer">
          <label className="dont-show-checkbox">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
            />
            <span>Không hiển thị lại hướng dẫn này</span>
          </label>

          <button type="button" className="btn-start-guidance" onClick={handleStart}>
            Đã hiểu và Bắt đầu
          </button>
        </div>
      </div>
    </div>
  );
};

export default DraftingGuidanceModal;
