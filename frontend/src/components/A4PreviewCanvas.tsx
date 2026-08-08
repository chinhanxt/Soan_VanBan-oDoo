import React, { useState, useRef, useEffect } from 'react';
import { Template } from '../types/template';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import './A4PreviewCanvas.css';

interface Props {
  template: Template;
  simulatedText?: string;
}

const DEFAULT_FIT_SCALE = 0.75;
const ZOOMED_IN_SCALE = 1.25;
const MIN_SCALE = 0.45;
const MAX_SCALE = 2.2;

export const A4PreviewCanvas: React.FC<Props> = ({ template, simulatedText }) => {
  const { view_config, header_footer, default_abstract } = template;
  const [scale, setScale] = useState<number>(DEFAULT_FIT_SCALE);
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; y: number; scrollLeft: number; scrollTop: number }>({
    x: 0,
    y: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });

  const docTypeName =
    header_footer?.doc_type === '(Tùy chỉnh)'
      ? header_footer.doc_type_custom_name || 'THÔNG BÁO'
      : header_footer?.doc_type || 'THÔNG BÁO';

  // Wheel zoom handler: ONLY zoom when Ctrl (or Cmd) key is held down!
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.05 : -0.05;
        setScale((prevScale) => {
          const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prevScale + delta));
          return Number(nextScale.toFixed(2));
        });
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, []);

  // Whenever scale returns to <= DEFAULT_FIT_SCALE, reset scroll position to (0, 0)
  useEffect(() => {
    if (scale <= DEFAULT_FIT_SCALE && containerRef.current) {
      containerRef.current.scrollTop = 0;
      containerRef.current.scrollLeft = 0;
    }
  }, [scale]);

  // Press & Hold Drag-to-Pan Handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !containerRef.current) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      scrollLeft: containerRef.current.scrollLeft,
      scrollTop: containerRef.current.scrollTop,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !containerRef.current) return;
    e.preventDefault();
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    containerRef.current.scrollLeft = dragStartRef.current.scrollLeft - dx;
    containerRef.current.scrollTop = dragStartRef.current.scrollTop - dy;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Double click handler: toggle scale
  const handleDoubleClick = () => {
    if (scale > DEFAULT_FIT_SCALE) {
      setScale(DEFAULT_FIT_SCALE);
      if (containerRef.current) {
        containerRef.current.scrollTop = 0;
        containerRef.current.scrollLeft = 0;
      }
    } else {
      setScale(ZOOMED_IN_SCALE);
    }
  };

  const handleResetScale = () => {
    setScale(DEFAULT_FIT_SCALE);
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
      containerRef.current.scrollLeft = 0;
    }
  };

  const isFitted = Math.abs(scale - DEFAULT_FIT_SCALE) < 0.02;
  const showScrollbars = scale > DEFAULT_FIT_SCALE;

  return (
    <div className="a4-container-viewport">
      {/* Floating Interactive Zoom Controls Header Bar */}
      <div className="a4-zoom-control-bar">
        <div className="zoom-left-group">
          <span className="zoom-percentage-badge" title="Tỷ lệ thu phóng hiện tại">
            {Math.round((scale / DEFAULT_FIT_SCALE) * 100)}%
          </span>
          <button
            type="button"
            className="zoom-action-btn"
            onClick={() => setScale((s) => Math.max(MIN_SCALE, Number((s - 0.05).toFixed(2))))}
            title="Thu nhỏ (-)"
          >
            <ZoomOut size={13} />
          </button>
          <button
            type="button"
            className="zoom-action-btn"
            onClick={() => setScale((s) => Math.min(MAX_SCALE, Number((s + 0.05).toFixed(2))))}
            title="Phóng to (+)"
          >
            <ZoomIn size={13} />
          </button>
          <button
            type="button"
            className={`zoom-action-btn reset-btn ${isFitted ? 'disabled' : ''}`}
            onClick={handleResetScale}
            title="Khôi phục 100% mặc định"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {/* Main Interactive A4 Document Area with Press & Hold Drag Pan */}
      <div
        ref={containerRef}
        className={`a4-scroll-area ${showScrollbars ? 'mode-zoom' : 'mode-fit'} ${isDragging ? 'is-dragging' : ''}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onDoubleClick={handleDoubleClick}
      >
        <div
          className="a4-paper-scaler"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
          }}
        >
          <div className="a4-paper">
            {/* Header Section */}
            <div className="a4-header-grid">
              {/* Left Column: Issuing Body & Number */}
              <div className="a4-header-left">
                {view_config?.show_issuing_body && (
                  <>
                    {header_footer?.parent_agency && (
                      <div className="a4-parent-agency">{header_footer.parent_agency.toUpperCase()}</div>
                    )}
                    <div className="a4-issuing-agency">
                      {header_footer?.issuing_agency?.toUpperCase() || '[CƠ QUAN BAN HÀNH]'}
                    </div>
                    <div className="a4-divider-short"></div>
                  </>
                )}
                {view_config?.show_doc_number && (
                  <div className="a4-doc-number">Số: 01/{docTypeName.substring(0, 2).toUpperCase()}-XXX</div>
                )}
              </div>

              {/* Right Column: National Name & Motto & Location */}
              <div className="a4-header-right">
                {view_config?.show_national_emblem && (
                  <div className="a4-national-name">
                    {header_footer?.national_name || 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM'}
                  </div>
                )}
                {view_config?.show_motto && (
                  <div className="a4-motto">{header_footer?.motto || 'Độc lập - Tự do - Hạnh phúc'}</div>
                )}
                {(view_config?.show_national_emblem || view_config?.show_motto) && (
                  <div className="a4-divider-medium"></div>
                )}
                {view_config?.show_location_date && (
                  <div className="a4-location-date">[Địa danh], ngày ... tháng ... năm ...</div>
                )}
              </div>
            </div>

            {/* Top Recipient (Kính gửi) if enabled */}
            {view_config?.show_recipient_top && (
              <div className="a4-recipient-top">
                <strong>Kính gửi:</strong> [Tên cơ quan, tổ chức hoặc cá nhân nhận văn bản]
              </div>
            )}

            {/* Legal Basis if enabled */}
            {view_config?.show_legal_basis && (
              <div className="a4-legal-basis">
                <p>- Căn cứ Nghị định số 30/2020/NĐ-CP ngày 05/03/2020 của Chính phủ về công tác văn thư;</p>
                <p>- Căn cứ Chức năng, nhiệm vụ và quyền hạn của đơn vị;</p>
              </div>
            )}

            {/* Title & Abstract */}
            <div className="a4-title-section">
              <h2 className="a4-doc-title">{docTypeName.toUpperCase()}</h2>
              {view_config?.show_abstract && (
                <div className="a4-abstract">
                  <strong>Về việc:</strong> {default_abstract || 'Trích yếu nội dung văn bản'}
                </div>
              )}
            </div>

            {/* Content Body */}
            <div className="a4-body-content">
              {simulatedText ? (
                <div className="a4-simulated-text">{simulatedText}</div>
              ) : (
                <div className="a4-placeholder-text">
                  [Nội dung mô phỏng do AI tạo ra dựa trên các biến số và System Prompt sẽ tự động hiển thị tại đây...]
                </div>
              )}
            </div>

            {/* Footer Section: Recipients & Signature */}
            <div className="a4-footer-grid">
              {view_config?.show_recipient_bottom ? (
                <div className="a4-recipients">
                  <div className="a4-recipient-title">Nơi nhận:</div>
                  <pre className="a4-recipient-list">
                    {header_footer?.default_recipients || '- Như trên;\n- Lưu: VT.'}
                  </pre>
                </div>
              ) : (
                <div></div>
              )}

              {view_config?.show_signature && (
                <div className="a4-signature-box">
                  <div className="a4-signer-title">
                    {header_footer?.signer_title?.toUpperCase() || '[CHỨC VỤ]'}
                  </div>
                  <div className="a4-signature-space">(Chữ ký & Đóng dấu)</div>
                  <div className="a4-signer-name">{header_footer?.signer_name || '[Họ và tên]'}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default A4PreviewCanvas;
