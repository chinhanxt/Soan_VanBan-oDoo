import React, { useState, useEffect, useRef } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, FileText } from 'lucide-react';
import { DraftingMetadata, FormattingState } from '../../types/drafting';
import { FloatingFormatToolbar } from './FloatingFormatToolbar';
import './A4DocumentCanvas.css';

interface A4DocumentCanvasProps {
  metadata: DraftingMetadata;
  formatting: FormattingState;
  onChangeFormatting: (updated: Partial<FormattingState>) => void;
}

const DEFAULT_FIT_SCALE = 0.75;
const ZOOMED_IN_SCALE = 1.0;
const MIN_SCALE = 0.4;
const MAX_SCALE = 1.5;

export const A4DocumentCanvas: React.FC<A4DocumentCanvasProps> = ({
  metadata,
  formatting,
  onChangeFormatting,
}) => {
  const [scale, setScale] = useState<number>(DEFAULT_FIT_SCALE);

  // Press-and-hold drag to pan states
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; scrollLeft: number; scrollTop: number }>({
    x: 0,
    y: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });

  const containerRef = useRef<HTMLDivElement>(null);

  // Native non-passive wheel zoom listener: ONLY zoom canvas when Ctrl/Cmd key is pressed
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleNativeWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault(); // Natively blocks full browser page zoom
        e.stopPropagation();
        const delta = e.deltaY < 0 ? 0.05 : -0.05;
        setScale((prevScale) => {
          const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prevScale + delta));
          return Number(nextScale.toFixed(2));
        });
      }
    };

    container.addEventListener('wheel', handleNativeWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleNativeWheel);
    };
  }, []);

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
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

  const selectedRecipients = [
    ...metadata.recipients.filter((r) => r.selected).map((r) => r.label),
    ...metadata.customRecipients,
  ];

  const isFitted = Math.abs(scale - DEFAULT_FIT_SCALE) < 0.02;
  const showScrollbars = scale > DEFAULT_FIT_SCALE;
  const isTemplateSelected = Boolean(metadata.aiTemplate || metadata.documentType);

  return (
    <div className="a4-container-viewport">
      {/* Floating Interactive Zoom Controls + MS Word Style Formatting Header Bar */}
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

        {/* Horizontal White MS Word Style Format Toolbar */}
        <FloatingFormatToolbar
          formatting={formatting}
          onChangeFormatting={onChangeFormatting}
        />
      </div>

      {/* Main Canvas Scroll Area */}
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
          {!isTemplateSelected ? (
            /* Empty State Placeholder Paper Sheet */
            <div className="a4-paper-sheet a4-empty-state-sheet">
              <FileText size={52} color="#94a3b8" />
              <h3 className="empty-state-title">Vui lòng chọn mẫu văn bản</h3>
              <p className="empty-state-subtitle">
                Vui lòng chọn 1 mẫu văn bản ở bảng bên phải để bắt đầu thiết lập thể thức A4.
              </p>
            </div>
          ) : (
            /* Rendered A4 Document Paper Sheet - EXACT 1:1 Match with Template Management Detail */
            <div className="a4-paper-sheet">
              <div>
                {/* Header Grid */}
                <div className="doc-header-grid">
                  <div className="header-left-col" style={{ width: `${metadata.headerRatio}%` }}>
                    {metadata.parentAgency && (
                      <div style={{ fontSize: '11px', fontWeight: 'bold' }}>{metadata.parentAgency}</div>
                    )}
                    <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
                      {metadata.issuingAgency || '[CƠ QUAN BAN HÀNH]'}
                    </div>
                    <div style={{ marginTop: '4px', fontWeight: 'normal', fontSize: '11.5px' }}>
                      Số: {metadata.documentSymbol || `01/${metadata.typeBadge || 'TB'}-XXX`}
                    </div>
                  </div>

                  <div className="header-right-col" style={{ width: `${100 - metadata.headerRatio}%` }}>
                    <div style={{ fontWeight: 'bold', fontSize: '12px' }}>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
                    <div className="national-motto-sub" style={{ fontWeight: 'bold', fontSize: '12px' }}>
                      Độc lập - Tự do - Hạnh phúc
                    </div>
                    <div style={{ marginTop: '6px', fontWeight: 'normal', fontStyle: 'italic', fontSize: '11.5px' }}>
                      [{metadata.location || 'Địa danh'}], ngày {metadata.issueDate ? metadata.issueDate.split('-')[2] : '...'} tháng{' '}
                      {metadata.issueDate ? metadata.issueDate.split('-')[1] : '...'} năm {metadata.issueDate ? metadata.issueDate.split('-')[0] : '...'}
                    </div>
                  </div>
                </div>

                {/* Top Recipient (Kính gửi) if enabled */}
                {metadata.showRecipientTop && (
                  <div style={{ margin: '14px 0', fontSize: '13px' }}>
                    <strong>Kính gửi:</strong> [Tên cơ quan, tổ chức hoặc cá nhân nhận văn bản]
                  </div>
                )}

                {/* Legal Basis Section if enabled */}
                {metadata.showLegalBasis && (
                  <div style={{ fontStyle: 'italic', fontSize: '12.5px', margin: '14px 0', lineHeight: '1.5' }}>
                    <p style={{ margin: '2px 0', textIndent: 0 }}>
                      - Căn cứ Nghị định số 30/2020/NĐ-CP ngày 05/03/2020 của Chính phủ về công tác văn thư;
                    </p>
                    <p style={{ margin: '2px 0', textIndent: 0 }}>
                      - Căn cứ Chức năng, nhiệm vụ và quyền hạn của đơn vị;
                    </p>
                  </div>
                )}

                {/* Title & Abstract */}
                <div className="doc-title-block">
                  <div className="doc-main-title">{metadata.documentType || 'TÊN VĂN BẢN'}</div>
                  {metadata.documentAbstract && (
                    <div className="doc-sub-title">
                      <strong>Về việc:</strong> {metadata.documentAbstract}
                    </div>
                  )}
                </div>

                {/* Body Content Area */}
                <div
                  className="doc-body-content"
                  style={{
                    fontWeight: formatting.isBold ? 'bold' : 'normal',
                    fontStyle: formatting.isItalic ? 'italic' : 'normal',
                    textDecoration: formatting.isUnderline ? 'underline' : 'none',
                    textAlign: formatting.align,
                  }}
                >
                  {metadata.documentBodyParagraphs && metadata.documentBodyParagraphs.length > 0 ? (
                    metadata.documentBodyParagraphs.map((para, idx) => (
                      <p key={idx} style={{ whiteSpace: 'pre-line' }}>
                        {para}
                      </p>
                    ))
                  ) : (
                    <div className="a4-placeholder-text">
                      [Nội dung mô phỏng do AI tạo ra dựa trên các biến số và System Prompt sẽ tự động hiển thị tại đây...]
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Section: Recipients & Signer */}
              <div>
                <div className="doc-footer-grid">
                  <div className="recipients-block">
                    <strong>Nơi nhận:</strong>
                    {metadata.defaultRecipientsText ? (
                      <pre style={{ margin: 0, fontFamily: 'inherit', fontSize: '11px', whiteSpace: 'pre-line', lineHeight: '1.4' }}>
                        {metadata.defaultRecipientsText}
                      </pre>
                    ) : selectedRecipients.length > 0 ? (
                      selectedRecipients.map((rec, idx) => <div key={idx}>- {rec};</div>)
                    ) : (
                      <>
                        <div>- Như trên;</div>
                        <div>- Lưu: VT.</div>
                      </>
                    )}
                  </div>

                  <div className="signer-block">
                    <div style={{ textTransform: 'uppercase' }}>{metadata.signerTitle || '[CHỨC VỤ]'}</div>
                    <div style={{ fontStyle: 'italic', fontWeight: 'normal', fontSize: '11px', color: '#64748b', margin: '10px 0 35px 0' }}>
                      (Chữ ký & Đóng dấu)
                    </div>
                    <div>{metadata.signerName || '[Họ và tên]'}</div>
                  </div>
                </div>

                <div className="ai-disclaimer-note">
                  AI có thể mắc sai sót. Hãy kiểm tra lại thông tin quan trọng.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
