import React, { useState } from 'react';
import { ArrowLeft, Save, Check, Settings, Sparkles, MessageSquare } from 'lucide-react';
import { A4DocumentCanvas } from '../components/drafting/A4DocumentCanvas';
import { Step1InitialSetup } from '../components/drafting/steps/Step1InitialSetup';
import { Step2AICreation } from '../components/drafting/steps/Step2AICreation';
import { Step3AITuning } from '../components/drafting/steps/Step3AITuning';
import { WordIcon, PdfIcon } from '../components/icons/DocumentTypeIcons';
import {
  DraftingMetadata,
  AICreationFormData,
  ChatMessage,
  FormattingState,
} from '../types/drafting';
import './DocumentDraftingPage.css';

interface DocumentDraftingPageProps {
  onBack?: () => void;
}

export const DocumentDraftingPage: React.FC<DocumentDraftingPageProps> = ({ onBack }) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');

  const [metadata, setMetadata] = useState<DraftingMetadata>({
    aiTemplate: '',
    documentForm: 'Hành chính (NĐ 30/2020/NĐ-CP)',
    documentType: '',
    typeBadge: '--',
    parentAgency: '',
    unitCode: '',
    issuingAgency: '',
    isJointDocument: false,
    location: '',
    issueDate: '',
    documentNumber: '',
    documentSymbol: '',
    headerRatio: 40,
    recipients: [
      { id: '1', label: 'BAN THƯỜNG VỤ ĐẢNG ỦY', selected: false },
      { id: '2', label: 'BÍ THƯ ĐẢNG ỦY', selected: false },
      { id: '3', label: 'HỘI ĐỒNG QUẢN TRỊ', selected: false },
      { id: '4', label: 'CHỦ TỊCH', selected: false },
      { id: '5', label: 'BAN GIÁM ĐỐC', selected: false },
      { id: '6', label: 'GIÁM ĐỐC', selected: false },
    ],
    customRecipients: [],
    signerTitle: '',
    signerName: '',
  });

  const [aiFormData, setAiFormData] = useState<AICreationFormData>({
    organizationName: '',
    purposeAndMainContent: '',
    targetAudience: '',
    legalBasis: '',
    structureDescription: '',
    attachedFiles: [],
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: 'Chào bạn, tôi là trợ lý AI. Bạn muốn tinh chỉnh gì ở văn bản này?',
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);

  const [formatting, setFormatting] = useState<FormattingState>({
    isBold: false,
    isItalic: false,
    isUnderline: false,
    headingLevel: 'normal',
    align: 'justify',
    listType: 'none',
  });

  const handleUpdateMetadata = (updated: Partial<DraftingMetadata>) => {
    setMetadata((prev) => ({ ...prev, ...updated }));
    setSaveStatus('unsaved');
  };

  const handleUpdateAIForm = (updated: Partial<AICreationFormData>) => {
    setAiFormData((prev) => ({ ...prev, ...updated }));
    setSaveStatus('unsaved');
  };

  const handleSendMessage = (text: string) => {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString(),
    };
    setChatMessages((prev) => [...prev, userMsg]);
  };

  const handleSave = () => {
    setSaveStatus('saving');
    setTimeout(() => {
      setSaveStatus('saved');
    }, 400);
  };

  const handleExportWord = () => {
    alert('Đang khởi tạo file Word (.docx)...');
  };

  const handleExportPDF = () => {
    alert('Đang khởi tạo file PDF (.pdf)...');
  };

  return (
    <div className="editor-container">
      {/* Unified Grid Top Bar - Matches TemplateEditorPage */}
      <div className="unified-top-bar">
        {/* Left Segment: Document Info & 3 Action Buttons (Xuất Word, Xuất PDF, Lưu) */}
        <div className="left-header-segment">
          <div className="left-header-info">
            <button
              type="button"
              className="btn-back"
              onClick={() => (onBack ? onBack() : window.history.back())}
              title="Quay lại"
            >
              <ArrowLeft size={15} />
              <span>Quay lại</span>
            </button>

            <span className="template-name-display-top" title={metadata.documentType}>
              Soạn thảo: {metadata.documentType || 'Văn bản hành chính'}
            </span>
          </div>

          <div className="left-header-actions-right">
            <button
              type="button"
              className="btn-export-word"
              onClick={handleExportWord}
              title="Xuất file Microsoft Word (.docx)"
            >
              <WordIcon size={15} />
              <span>Xuất Word</span>
            </button>

            <button
              type="button"
              className="btn-export-pdf"
              onClick={handleExportPDF}
              title="Xuất file PDF (.pdf)"
            >
              <PdfIcon size={15} />
              <span>Xuất PDF</span>
            </button>

            <div className={`save-status ${saveStatus}`}>
              {saveStatus === 'saved' && (
                <>
                  <Check size={13} /> <span>Đã lưu</span>
                </>
              )}
              {saveStatus === 'saving' && <span>Đang lưu...</span>}
              {saveStatus === 'unsaved' && (
                <>
                  <span className="unsaved-dot" /> <span>Chưa lưu</span>
                </>
              )}
            </div>

            <button type="button" className="btn-save" onClick={handleSave} title="Lưu văn bản">
              <Save size={14} />
              <span>Lưu văn bản</span>
            </button>
          </div>
        </div>

        {/* Right Segment: 3 Tabs Spanning 100% Full Width */}
        <div className="right-header-segment">
          <button
            type="button"
            className={`top-tab-btn flex-equal ${currentStep === 1 ? 'active' : ''}`}
            onClick={() => setCurrentStep(1)}
          >
            <Settings size={14} />
            <span>1. Thiết lập ban đầu</span>
          </button>
          <button
            type="button"
            className={`top-tab-btn flex-equal ${currentStep === 2 ? 'active' : ''}`}
            onClick={() => setCurrentStep(2)}
          >
            <Sparkles size={14} />
            <span>2. Tạo nội dung AI</span>
          </button>
          <button
            type="button"
            className={`top-tab-btn flex-equal ${currentStep === 3 ? 'active' : ''}`}
            onClick={() => setCurrentStep(3)}
          >
            <MessageSquare size={14} />
            <span>3. Tinh chỉnh AI</span>
          </button>
        </div>
      </div>

      {/* Editor Split Body View (50% / 50% Equal Split) */}
      <div className="editor-split-body">
        {/* Left Column: A4 Canvas Preview with Header Zoom & Formatting Ribbon */}
        <div className="editor-left-pane">
          <A4DocumentCanvas
            metadata={metadata}
            formatting={formatting}
            onChangeFormatting={(updated) => setFormatting((prev) => ({ ...prev, ...updated }))}
          />
        </div>

        {/* Right Column: Active Tab Content */}
        <div className="editor-right-pane">
          <div className="tab-panel-body">
            {currentStep === 1 && (
              <Step1InitialSetup
                metadata={metadata}
                onChange={handleUpdateMetadata}
                onNext={() => setCurrentStep(2)}
              />
            )}
            {currentStep === 2 && (
              <Step2AICreation
                formData={aiFormData}
                onChange={handleUpdateAIForm}
                onGenerateAI={() => setCurrentStep(3)}
              />
            )}
            {currentStep === 3 && (
              <Step3AITuning
                messages={chatMessages}
                onSendMessage={handleSendMessage}
                onComplete={() => setCurrentStep(1)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentDraftingPage;
