import React, { useEffect, useState } from 'react';
import { Template } from '../types/template';
import { api } from '../services/api';
import { A4PreviewCanvas } from '../components/A4PreviewCanvas';
import { BasicInfoTab } from '../components/tabs/BasicInfoTab';
import { FormHeaderFooterTab } from '../components/tabs/FormHeaderFooterTab';
import { AIPromptTab } from '../components/tabs/AIPromptTab';
import { TestRunTab } from '../components/tabs/TestRunTab';
import { TabKey } from '../components/TabbedConfigPanel';
import { ArrowLeft, Save, Check, AlertCircle, RefreshCw, Info, FileCode, Bot, PlayCircle } from 'lucide-react';
import '../components/TabbedConfigPanel.css';
import './TemplateEditorPage.css';

interface Props {
  templateId: string;
  onBack: () => void;
}

const defaultNewTemplate: Template = {
  id: '',
  name: 'Biên bản cuộc họp',
  description: 'Mẫu biên bản cuộc họp chuẩn mực Nghị định 30/2020/NĐ-CP',
  category: 'Biên bản',
  default_abstract: 'Về việc ghi nhận nội dung cuộc họp',
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  view_config: {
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
  },
  header_footer: {
    doc_type: 'BIÊN BẢN',
    doc_type_custom_name: '',
    parent_agency: '',
    issuing_agency: '[CƠ QUAN BAN HÀNH]',
    national_name: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
    motto: 'Độc lập - Tự do - Hạnh phúc',
    signer_title: '[CHỨC VỤ]',
    signer_name: '[Họ và tên]',
    default_recipients: '- Như trên;\n- Lưu: VT.',
  },
  variables: [
    {
      id: 'var_1',
      variable_key: 'Bien_1',
      label: 'Chủ đề chính cuộc họp',
      data_type: 'long_text',
      is_required: true,
    },
    {
      id: 'var_2',
      variable_key: 'Bien_2',
      label: 'Thời gian, địa điểm - Thành phần dự họp',
      data_type: 'long_text',
      is_required: true,
    },
    {
      id: 'var_3',
      variable_key: 'Bien_3',
      label: 'Các ý kiến phát biểu',
      data_type: 'long_text',
      is_required: true,
    },
    {
      id: 'var_4',
      variable_key: 'Bien_4',
      label: 'Các ý kiến Kết luận',
      data_type: 'long_text',
      is_required: true,
    },
  ],
  prompt: {
    system_prompt: `# VAI TRÒ (ROLE)\n\nBạn là một Chuyên viên hành chính tổng hợp và Thư ký cấp cao, am hiểu sâu sắc và tuân thủ tuyệt đối thể thức văn bản hành chính nhà nước (đặc biệt là Nghị định 30/2020/NĐ-CP). Văn phong của bạn luôn đảm bảo tính trang trọng, khách quan, chính xác và súc tích.\n\n# NHIỆM VỤ (TASK)\n\nTổng hợp, cấu trúc hóa và soạn thảo một Biên bản cuộc họp hoàn chỉnh dựa trên các dữ liệu đầu vào được cung cấp. Mục tiêu là ghi nhận trung thực diễn biến, ý kiến thảo luận và hệ thống hóa các kết luận chỉ đạo thành hành động cụ thể.\n\n# DỮ LIỆU ĐẦU VÀO (INPUT)\n\n[Chu_de_cuoc_hop]: {Bien_1}\n[Thoi_gian_Dia_diem_Thanh_phan]: {Bien_2}\n[Noi_dung_Phat_bieu]: {Bien_3}\n[Ket_luan_Chi_dao]: {Bien_4}\n\n# ĐỊNH DẠNG ĐẦU RA (OUTPUT FORMAT)\n\nTrình bày biên bản theo đúng cấu trúc 4 phần dưới đây:\n\nPHẦN I. THÔNG TIN CHUNG\n- Thời gian, địa điểm: [Ghi chính xác theo dữ liệu đầu vào]\n- Thành phần tham dự: \n  + Chủ trì: [Họ tên, chức vụ]\n  + Thư ký: [Họ tên, chức vụ]\n  + Đại biểu có mặt: [Danh sách]\n  + Đại biểu vắng mặt: [Danh sách kèm lý do nếu có]\n\nPHẦN II. TIẾN TRÌNH CUỘC HỌP\n- Dựa trên [Noi_dung_Phat_bieu] và [Ket_luan_Chi_dao], tóm tắt ngắn gọn trình tự cuộc họp (Ai phát biểu khai mạc -> Các thành viên nào lần lượt trình bày/thảo luận -> Ai phát biểu bế mạc/kết luận). \n- Lưu ý: Chỉ mô tả tiến trình, tuyệt đối không đi sâu vào chi tiết nội dung tại phần này.\n\nPHẦN III. NỘI DUNG THẢO LUẬN\n- Trình bày theo thứ tự phát biểu.\n- Cấu trúc mỗi ý kiến: **[Học hàm/Học vị/Danh xưng] [Họ và tên]** - [Chức vụ, nếu có]: [Tóm tắt nội dung cốt lõi của ý kiến].\n\nPHẦN IV. KẾT LUẬN VÀ CHỈ ĐẠO\n- Ghi nhận ý kiến kết luận của Chủ tọa.\n- Triển khai các chỉ đạo thành các gạch đầu dòng (bullet points) theo nguyên tắc 4 Rõ: \n  + Rõ nội dung \n  + Rõ người (cá nhân/đơn vị phụ trách) \n  + Rõ việc (hành động cụ thể) \n  + Rõ thời gian (hạn chót hoàn thành, nếu có).\n\n# RÀNG BUỘC KỶ LUẬT (CONSTRAINTS)\n\n1. Tuyệt đối trung thành với dữ liệu (Zero Hallucination): Chỉ sử dụng thông tin từ [INPUT]. Nếu thiếu thông tin ở bất kỳ trường nào trong [OUTPUT FORMAT], giữ nguyên định dạng và điền "[...]". Tuyệt đối không tự bịa đặt, suy diễn hay thêm thắt nội dung.\n2. Quy chuẩn danh xưng: Luôn ghi đầy đủ họ và tên. Bắt buộc sử dụng danh xưng (Ông/Bà) hoặc Học hàm/Học vị (GS/PGS/TS/ThS...) trước họ tên.\n3. Văn phong: Ngôn ngữ hành chính, mạch lạc, không sử dụng từ ngữ biểu cảm, từ lóng hay đại từ nhân xưng ngôi thứ nhất/thứ hai (tôi, bạn).`,
    enable_custom_instructions: true,
  },
};

export const TemplateEditorPage: React.FC<Props> = ({ templateId, onBack }) => {
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved' | 'error'>('saved');
  const [testResultText, setTestResultText] = useState<string | undefined>(undefined);
  const [isLoadingTest, setIsLoadingTest] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<TabKey>('basic');

  useEffect(() => {
    if (templateId === 'new') {
      setTemplate(defaultNewTemplate);
      setLoading(false);
      setSaveStatus('unsaved');
    } else {
      loadTemplate(templateId);
    }
  }, [templateId]);

  const loadTemplate = async (id: string) => {
    setLoading(true);
    try {
      const data = await api.getTemplate(id);
      setTemplate(data);
      setSaveStatus('saved');
    } catch (e) {
      console.error('Failed to load template:', e);
      alert('Không thể tải mẫu văn bản!');
      onBack();
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateChange = (updated: Template) => {
    setTemplate(updated);
    setSaveStatus('unsaved');
  };

  const handleSave = async () => {
    if (!template) return;
    setSaveStatus('saving');
    try {
      if (template.id) {
        const updated = await api.updateTemplate(template.id, template);
        setTemplate(updated);
      } else {
        const created = await api.createTemplate(template);
        setTemplate(created);
      }
      setSaveStatus('saved');
    } catch (err) {
      console.error('Failed to save template:', err);
      setSaveStatus('error');
      alert('Lỗi khi lưu mẫu văn bản!');
    }
  };

  const handleTestRun = async (inputs: Record<string, string>) => {
    if (!template) return;
    setIsLoadingTest(true);
    try {
      if (template.id) {
        const res = await api.testPrompt(template.id, inputs);
        setTestResultText(res.generated_text);
      } else {
        let simulatedText = `[Mô phỏng thử nghiệm AI cho mẫu: ${template.name}]\n\n`;
        simulatedText += `Nội dung đã tổng hợp từ các thông tin nhập:\n`;
        for (const [key, value] of Object.entries(inputs)) {
          simulatedText += `- ${key}: ${value}\n`;
        }
        simulatedText += `\n1. Thực hiện nghiêm túc các quy định theo hướng dẫn.\n2. Báo cáo tiến độ về Thường trực đơn vị trước ngày 15 hàng tháng.`;
        setTestResultText(simulatedText);
      }
    } catch (err) {
      console.error('Failed to run test prompt:', err);
      alert('Lỗi khi chạy thử nghiệm AI prompt!');
    } finally {
      setIsLoadingTest(false);
    }
  };

  if (loading || !template) {
    return (
      <div className="editor-loading">
        <div className="spinner"></div>
        <span>Đang tải Trình thiết kế thể thức...</span>
      </div>
    );
  }

  const TABS = [
    { id: 'basic' as TabKey, label: '1. Cơ bản', icon: Info, badge: template.name ? undefined : 'Cần nhập' },
    { id: 'header_footer' as TabKey, label: '2. Biểu mẫu', icon: FileCode, badge: template.header_footer?.doc_type || 'THÔNG BÁO' },
    { id: 'prompt' as TabKey, label: '3. Cấu hình AI', icon: Bot, badge: `${template.variables?.length || 0} trường` },
    { id: 'test' as TabKey, label: '4. Thử nghiệm', icon: PlayCircle, badge: testResultText ? 'Đã chạy' : undefined },
  ];

  return (
    <div className="editor-container">
      {/* Unified Grid Top Bar */}
      <div className="unified-top-bar">
        {/* Left Segment: < Quay lại | Read-Only Template Name Title ... (Đã lưu sát mép) | Lưu mẫu */}
        <div className="left-header-segment">
          <div className="left-header-info">
            <button type="button" className="btn-back" onClick={onBack} title="Quay lại Thư viện">
              <ArrowLeft size={15} />
              <span>Quay lại</span>
            </button>

            {/* Read-Only Full Template Name Title Display */}
            <span className="template-name-display-top" title={template.name}>
              {template.name}
            </span>
          </div>

          <div className="left-header-actions-right">
            <div className={`save-status ${saveStatus}`}>
              {saveStatus === 'saved' && (
                <>
                  <Check size={13} /> <span>Đã lưu</span>
                </>
              )}
              {saveStatus === 'saving' && (
                <>
                  <RefreshCw size={13} className="spinning" /> <span>Đang lưu...</span>
                </>
              )}
              {saveStatus === 'unsaved' && (
                <>
                  <span className="dot unsaved-dot"></span> <span>Chưa lưu</span>
                </>
              )}
              {saveStatus === 'error' && (
                <>
                  <AlertCircle size={13} /> <span>Lỗi lưu</span>
                </>
              )}
            </div>

            <button
              type="button"
              className="btn-save"
              onClick={handleSave}
              disabled={saveStatus === 'saving'}
            >
              <Save size={15} />
              <span>Lưu mẫu</span>
            </button>
          </div>
        </div>

        {/* Right Segment: 4 Navigation Tabs spanning 100% full width of Right Pane */}
        <div className="right-header-segment">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`top-tab-btn flex-equal ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
                {tab.badge && <span className="top-tab-badge">{tab.badge}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editor Body Split View */}
      <div className="editor-split-body">
        {/* Left Column: A4 Preview Canvas */}
        <div className="editor-left-pane">
          <div className="canvas-wrapper">
            <A4PreviewCanvas template={template} simulatedText={testResultText} />
          </div>
        </div>

        {/* Right Column: Active Tab Content */}
        <div className="editor-right-pane">
          <div className="tab-panel-body">
            {activeTab === 'basic' && <BasicInfoTab template={template} onChange={handleTemplateChange} />}
            {activeTab === 'header_footer' && (
              <FormHeaderFooterTab template={template} onChange={handleTemplateChange} />
            )}
            {activeTab === 'prompt' && <AIPromptTab template={template} onChange={handleTemplateChange} />}
            {activeTab === 'test' && (
              <TestRunTab
                template={template}
                onTestRun={handleTestRun}
                testResult={testResultText}
                isLoading={isLoadingTest}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
