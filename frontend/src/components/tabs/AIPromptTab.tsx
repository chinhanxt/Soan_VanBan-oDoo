import React, { useRef, useState, useEffect } from 'react';
import { Template, Variable, PromptConfig } from '../../types/template';
import { Plus, Trash2, ChevronDown, Check } from 'lucide-react';

interface AIPromptTabProps {
  template: Template;
  onChange: (updated: Template) => void;
}

interface FormulaSections {
  role: string;
  task: string;
  input: string;
  output: string;
  constraints: string;
}

const DEFAULT_SYSTEM_PROMPT = `# VAI TRÒ (ROLE)

Bạn là một Chuyên viên hành chính tổng hợp và Thư ký cấp cao, am hiểu sâu sắc và tuân thủ tuyệt đối thể thức văn bản hành chính nhà nước (đặc biệt là Nghị định 30/2020/NĐ-CP). Văn phong của bạn luôn đảm bảo tính trang trọng, khách quan, chính xác và súc tích.

# NHIỆM VỤ (TASK)

Tổng hợp, cấu trúc hóa và soạn thảo một Biên bản cuộc họp hoàn chỉnh dựa trên các dữ liệu đầu vào được cung cấp. Mục tiêu là ghi nhận trung thực diễn biến, ý kiến thảo luận và hệ thống hóa các kết luận chỉ đạo thành hành động cụ thể.

# DỮ LIỆU ĐẦU VÀO (INPUT)

[Chu_de_cuoc_hop]: {1}
[Thoi_gian_Dia_diem_Thanh_phan]: {2}
[Noi_dung_Phat_bieu]: {3}
[Ket_luan_Chi_dao]: {4}

# ĐỊNH DẠNG ĐẦU RA (OUTPUT FORMAT)

Trình bày biên bản theo đúng cấu trúc 4 phần dưới đây:

PHẦN I. THÔNG TIN CHUNG
- Thời gian, địa điểm: [Ghi chính xác theo dữ liệu đầu vào]
- Thành phần tham dự: 
  + Chủ trì: [Họ tên, chức vụ]
  + Thư ký: [Họ tên, chức vụ]
  + Đại biểu có mặt: [Danh sách]
  + Đại biểu vắng mặt: [Danh sách kèm lý do nếu có]

PHẦN II. TIẾN TRÌNH CUỘC HỌP
- Dựa trên [Noi_dung_Phat_bieu] và [Ket_luan_Chi_dao], tóm tắt ngắn gọn trình tự cuộc họp (Ai phát biểu khai mạc -> Các thành viên nào lần lượt trình bày/thảo luận -> Ai phát biểu bế mạc/kết luận). 
- Lưu ý: Chỉ mô tả tiến trình, tuyệt đối không đi sâu vào chi tiết nội dung tại phần này.

PHẦN III. NỘI DUNG THẢO LUẬN
- Trình bày theo thứ tự phát biểu.
- Cấu trúc mỗi ý kiến: **[Học hàm/Học vị/Danh xưng] [Họ và tên]** - [Chức vụ, nếu có]: [Tóm tắt nội dung cốt lõi của ý kiến].

PHẦN IV. KẾT LUẬN VÀ CHỈ ĐẠO
- Ghi nhận ý kiến kết luận của Chủ tọa.
- Triển khai các chỉ đạo thành các gạch đầu dòng (bullet points) theo nguyên tắc 4 Rõ: 
  + Rõ nội dung 
  + Rõ người (cá nhân/đơn vị phụ trách) 
  + Rõ việc (hành động cụ thể) 
  + Rõ thời gian (hạn chót hoàn thành, nếu có).

# RÀNG BUỘC KỶ LUẬT (CONSTRAINTS)

1. Tuyệt đối trung thành với dữ liệu (Zero Hallucination): Chỉ sử dụng thông tin từ [INPUT]. Nếu thiếu thông tin ở bất kỳ trường nào trong [OUTPUT FORMAT], giữ nguyên định dạng và điền "[...]". Tuyệt đối không tự bịa đặt, suy diễn hay thêm thắt nội dung.
2. Quy chuẩn danh xưng: Luôn ghi đầy đủ họ và tên. Bắt buộc sử dụng danh xưng (Ông/Bà) hoặc Học hàm/Học vị (GS/PGS/TS/ThS...) trước họ tên.
3. Văn phong: Ngôn ngữ hành chính, mạch lạc, không sử dụng từ ngữ biểu cảm, từ lóng hay đại từ nhân xưng ngôi thứ nhất/thứ hai (tôi, bạn).`;

const DEFAULT_VARIABLES: Variable[] = [
  {
    id: 'var_1',
    variable_key: '1',
    label: 'Chủ đề chính cuộc họp',
    data_type: 'long_text',
    is_required: true,
  },
  {
    id: 'var_2',
    variable_key: '2',
    label: 'Thời gian, địa điểm - Thành phần dự họp',
    data_type: 'long_text',
    is_required: true,
  },
  {
    id: 'var_3',
    variable_key: '3',
    label: 'Các ý kiến phát biểu',
    data_type: 'long_text',
    is_required: true,
  },
  {
    id: 'var_4',
    variable_key: '4',
    label: 'Các ý kiến Kết luận',
    data_type: 'long_text',
    is_required: true,
  },
];

const DATA_TYPE_OPTIONS = [
  { value: 'long_text', label: 'Văn bản dài', desc: 'Đoạn văn nhiều dòng, nội dung chi tiết' },
  { value: 'short_text', label: 'Chữ ngắn', desc: 'Văn bản 1 dòng, tiêu đề, tên gọi' },
  { value: 'date', label: 'Ngày tháng', desc: 'Định dạng ngày tháng năm (YYYY-MM-DD)' },
  { value: 'number', label: 'Số lượng', desc: 'Số liệu, số lượng, giá trị số' },
];

const FORMULA_SECTIONS_CONFIG: {
  key: keyof FormulaSections;
  title: string;
  subtitle: string;
  defaultRows: number;
  regex: RegExp;
}[] = [
  {
    key: 'role',
    title: 'VAI TRÒ',
    subtitle: '— Định hình chuyên môn và vị thế',
    defaultRows: 4,
    regex: /#?\s*(?:1\.?\s*)?VAI TRÒ(?:\s*\([^)]*\))?/i,
  },
  {
    key: 'task',
    title: 'NHIỆM VỤ',
    subtitle: '— Xác định mục tiêu cốt lõi',
    defaultRows: 4,
    regex: /#?\s*(?:2\.?\s*)?NHIỆM VỤ(?:\s*\([^)]*\))?/i,
  },
  {
    key: 'input',
    title: 'DỮ LIỆU ĐẦU VÀO',
    subtitle: '— Khoanh vùng nguyên liệu xử lý',
    defaultRows: 5,
    regex: /#?\s*(?:3\.?\s*)?DỮ LIỆU ĐẦU VÀO(?:\s*\([^)]*\))?/i,
  },
  {
    key: 'output',
    title: 'ĐỊNH DẠNG ĐẦU RA',
    subtitle: '— Thiết kế khuôn mẫu trình bày',
    defaultRows: 10,
    regex: /#?\s*(?:4\.?\s*)?ĐỊNH DẠNG ĐẦU RA(?:\s*\([^)]*\))?/i,
  },
  {
    key: 'constraints',
    title: 'RÀNG BUỘC KỶ LUẬT',
    subtitle: '— Thiết lập ranh giới an toàn',
    defaultRows: 4,
    regex: /#?\s*(?:5\.?\s*)?RÀNG BUỘC KỶ LUẬT(?:\s*\([^)]*\))?/i,
  },
];

function parseFormulaSections(promptText: string): FormulaSections {
  const text = promptText || '';
  const positions: { key: keyof FormulaSections; index: number; length: number }[] = [];

  for (const conf of FORMULA_SECTIONS_CONFIG) {
    const match = conf.regex.exec(text);
    if (match) {
      positions.push({ key: conf.key, index: match.index, length: match[0].length });
    }
  }

  positions.sort((a, b) => a.index - b.index);

  const result: FormulaSections = {
    role: '',
    task: '',
    input: '',
    output: '',
    constraints: '',
  };

  if (positions.length === 0) {
    result.role = text.trim();
    return result;
  }

  for (let i = 0; i < positions.length; i++) {
    const curr = positions[i];
    const startPos = curr.index + curr.length;
    const endPos = i + 1 < positions.length ? positions[i + 1].index : text.length;
    result[curr.key] = text.slice(startPos, endPos).trim();
  }

  return result;
}

function assembleFormulaSections(sections: FormulaSections): string {
  const parts = [];

  if (sections.role.trim()) {
    parts.push(`# VAI TRÒ (ROLE)\n\n${sections.role.trim()}`);
  }
  if (sections.task.trim()) {
    parts.push(`# NHIỆM VỤ (TASK)\n\n${sections.task.trim()}`);
  }
  if (sections.input.trim()) {
    parts.push(`# DỮ LIỆU ĐẦU VÀO (INPUT)\n\n${sections.input.trim()}`);
  }
  if (sections.output.trim()) {
    parts.push(`# ĐỊNH DẠNG ĐẦU RA (OUTPUT FORMAT)\n\n${sections.output.trim()}`);
  }
  if (sections.constraints.trim()) {
    parts.push(`# RÀNG BUỘC KỶ LUẬT (CONSTRAINTS)\n\n${sections.constraints.trim()}`);
  }

  return parts.join('\n\n');
}

export const AIPromptTab: React.FC<AIPromptTabProps> = ({ template, onChange }) => {
  const currentPrompt = {
    system_prompt: template.prompt?.system_prompt || DEFAULT_SYSTEM_PROMPT,
    enable_custom_instructions: template.prompt?.enable_custom_instructions ?? true,
  };
  const currentVariables = template.variables && template.variables.length > 0 ? template.variables : DEFAULT_VARIABLES;

  const [promptMode, setPromptMode] = useState<'free' | 'formula'>('free');
  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number; width: number } | null>(null);

  const lastRowInputRef = useRef<HTMLInputElement | null>(null);

  // Auto-generate numeric variable keys: 1, 2, 3, 4, 5...
  const getNextVariableKey = (vars: Variable[]): string => {
    let num = 1;
    while (vars.some((v) => v.variable_key === `${num}`)) {
      num++;
    }
    return `${num}`;
  };

  const handleUpdateVariable = (index: number, field: keyof Variable, value: any) => {
    const updatedVars = [...currentVariables];
    updatedVars[index] = { ...updatedVars[index], [field]: value };
    onChange({
      ...template,
      variables: updatedVars,
    });
  };

  const handleAddVariableDirectly = () => {
    const nextKey = getNextVariableKey(currentVariables);

    const newVar: Variable = {
      id: `var_${Date.now()}`,
      variable_key: nextKey,
      label: `Biến số ${nextKey}`,
      data_type: 'long_text',
      is_required: true,
    };

    onChange({
      ...template,
      variables: [...currentVariables, newVar],
    });

    setTimeout(() => {
      if (lastRowInputRef.current) {
        lastRowInputRef.current.focus();
        lastRowInputRef.current.select();
      }
    }, 50);
  };

  const handleRemoveVariable = (index: number) => {
    const updatedVars = currentVariables.filter((_, i) => i !== index);
    onChange({
      ...template,
      variables: updatedVars,
    });
  };

  const handlePromptChange = (field: keyof PromptConfig, value: any) => {
    onChange({
      ...template,
      prompt: {
        ...currentPrompt,
        [field]: value,
      },
    });
  };

  const handleInsertVariableChip = (varKey: string) => {
    const chipText = `{${varKey}}`;
    handlePromptChange('system_prompt', (currentPrompt.system_prompt || '') + ' ' + chipText);
  };

  const handleFormulaSectionChange = (key: keyof FormulaSections, value: string) => {
    const parsed = parseFormulaSections(currentPrompt.system_prompt);
    parsed[key] = value;
    const assembled = assembleFormulaSections(parsed);
    handlePromptChange('system_prompt', assembled);
  };

  const handleInsertIntoFormulaSection = (key: keyof FormulaSections, varKey: string) => {
    const parsed = parseFormulaSections(currentPrompt.system_prompt);
    const existing = parsed[key];
    const updated = existing ? existing + ` {${varKey}}` : `{${varKey}}`;
    handleFormulaSectionChange(key, updated);
  };

  const handleOpenDropdown = (index: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (openDropdownIndex === index) {
      setOpenDropdownIndex(null);
      setDropdownPos(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      setOpenDropdownIndex(index);
      setDropdownPos({
        top: rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width, 220),
      });
    }
  };

  // Close dropdown on window resize or scroll
  useEffect(() => {
    const handleScrollOrResize = () => {
      if (openDropdownIndex !== null) {
        setOpenDropdownIndex(null);
        setDropdownPos(null);
      }
    };
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [openDropdownIndex]);

  const parsedFormulaData = parseFormulaSections(currentPrompt.system_prompt);

  return (
    <div className="tab-content">
      {/* 1. Section: Định nghĩa Biến số */}
      <div className="section-header">
        <h3 className="section-title">Định nghĩa Biến số</h3>
      </div>

      <div className="variables-table-card">
        {/* Modern Designed Variables Configuration Table */}
        <div className="table-responsive-wrapper">
          <table className="variables-config-table">
            <thead>
              <tr>
                <th className="th-key">Mã biến số</th>
                <th className="th-label">Nhãn hiển thị</th>
                <th className="th-type">Kiểu dữ liệu</th>
                <th className="th-req">Bắt buộc</th>
                <th className="th-action"></th>
              </tr>
            </thead>
            <tbody>
              {currentVariables.map((v, index) => {
                const isLast = index === currentVariables.length - 1;
                const currentTypeObj = DATA_TYPE_OPTIONS.find((opt) => opt.value === v.data_type) || DATA_TYPE_OPTIONS[0];

                return (
                  <tr key={v.id || v.variable_key || index}>
                    {/* Mã biến số (Tự động 1, 2, 3,...) */}
                    <td className="td-key">
                      <div className="var-key-pill" title="Mã biến số">
                        <span className="code-bracket">{`{`}</span>
                        <input
                          type="text"
                          className="var-key-input"
                          value={v.variable_key}
                          onChange={(e) => {
                            const val = e.target.value.replace(/[^a-zA-Z0-9_]/g, '');
                            handleUpdateVariable(index, 'variable_key', val);
                          }}
                          placeholder={`${index + 1}`}
                        />
                        <span className="code-bracket">{`}`}</span>
                      </div>
                    </td>

                    {/* Nhãn hiển thị */}
                    <td className="td-label">
                      <input
                        ref={isLast ? lastRowInputRef : null}
                        type="text"
                        className="table-cell-input"
                        value={v.label}
                        onChange={(e) => handleUpdateVariable(index, 'label', e.target.value)}
                        placeholder="Nhập tên nhãn hiển thị..."
                      />
                    </td>

                    {/* Clean Dropdown Trigger for Data Type */}
                    <td className="td-type">
                      <button
                        type="button"
                        className={`custom-type-trigger-btn ${openDropdownIndex === index ? 'active' : ''}`}
                        onClick={(e) => handleOpenDropdown(index, e)}
                      >
                        <span className="type-label">{currentTypeObj.label}</span>
                        <ChevronDown size={13} className={`type-arrow ${openDropdownIndex === index ? 'open' : ''}`} />
                      </button>
                    </td>

                    {/* Bắt buộc Toggle Checkbox */}
                    <td className="td-req">
                      <label className="red-checkbox-container" title="Bật/tắt bắt buộc nhập">
                        <input
                          type="checkbox"
                          className="hidden-checkbox"
                          checked={v.is_required}
                          onChange={(e) => handleUpdateVariable(index, 'is_required', e.target.checked)}
                        />
                        <span className={`red-checkbox-square ${v.is_required ? 'checked' : ''}`}>
                          {v.is_required && <Check size={11} className="check-icon" />}
                        </span>
                      </label>
                    </td>

                    {/* Thao tác (Xóa) */}
                    <td className="td-action">
                      <button
                        type="button"
                        className="btn-icon-danger"
                        onClick={() => handleRemoveVariable(index)}
                        title="Xóa biến này"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Integrated Add Variable Row Button */}
          <div className="table-add-row-bar">
            <button
              type="button"
              className="btn-table-add-var"
              onClick={handleAddVariableDirectly}
            >
              <Plus size={14} />
              <span>Thêm biến số mới ({`{${getNextVariableKey(currentVariables)}}`})</span>
            </button>
          </div>
        </div>
      </div>

      <div className="section-divider" />

      {/* 2. Section: Huấn luyện AI */}
      <div className="section-header">
        <h3 className="section-title">Huấn luyện AI</h3>
      </div>

      <div className="ai-training-card">
        {/* Mode Selector: Nhập tự do | Nhập theo công thức */}
        <div className="prompt-mode-tabs">
          <button
            type="button"
            className={`mode-tab-btn ${promptMode === 'free' ? 'active' : ''}`}
            onClick={() => setPromptMode('free')}
          >
            Nhập tự do
          </button>
          <button
            type="button"
            className={`mode-tab-btn ${promptMode === 'formula' ? 'active' : ''}`}
            onClick={() => setPromptMode('formula')}
          >
            Nhập theo công thức
          </button>
        </div>

        {/* MODE 1: NHẬP TỰ DO */}
        {promptMode === 'free' ? (
          <>
            {/* Established Variable Tags */}
            <div className="established-chips-box">
              <div className="chips-box-label">Thẻ biến đã thiết lập:</div>
              <div className="chips-list">
                {currentVariables.map((v) => (
                  <button
                    key={v.variable_key}
                    type="button"
                    className="clickable-var-chip"
                    onClick={() => handleInsertVariableChip(v.variable_key)}
                    title="Nhấp để chèn biến vào Prompt"
                  >
                    {`{${v.variable_key}}`}
                  </button>
                ))}
              </div>
            </div>

            {/* System Prompt Code Textarea */}
            <div className="system-prompt-editor-group">
              <textarea
                className="form-textarea code-font system-prompt-textarea"
                rows={14}
                value={currentPrompt.system_prompt}
                onChange={(e) => handlePromptChange('system_prompt', e.target.value)}
                placeholder="Nhập lời dặn System Prompt huấn luyện cho AI..."
              />
            </div>
          </>
        ) : (
          /* MODE 2: NHẬP THEO CÔNG THỨC (Chia thành các Card riêng biệt) */
          <div className="formula-cards-stack">
            {FORMULA_SECTIONS_CONFIG.map((sec, idx) => (
              <div key={sec.key} className="formula-card">
                <div className="formula-card-header">
                  <div className="formula-header-left">
                    <span className="formula-badge">{idx + 1}</span>
                    <div className="formula-title-stack">
                      <span className="formula-title">{sec.title}</span>
                      <span className="formula-subtitle">{sec.subtitle}</span>
                    </div>
                  </div>

                  {/* Insert Variable Chips inside each card */}
                  <div className="formula-header-chips">
                    <span className="mini-chips-label">Chèn biến:</span>
                    {currentVariables.map((v) => (
                      <button
                        key={v.variable_key}
                        type="button"
                        className="clickable-var-chip mini-chip"
                        onClick={() => handleInsertIntoFormulaSection(sec.key, v.variable_key)}
                        title={`Chèn {${v.variable_key}} vào ${sec.title}`}
                      >
                        {`{${v.variable_key}}`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="formula-card-body">
                  <textarea
                    className="form-textarea code-font formula-section-textarea"
                    rows={sec.defaultRows}
                    value={parsedFormulaData[sec.key]}
                    onChange={(e) => handleFormulaSectionChange(sec.key, e.target.value)}
                    placeholder={`Nhập nội dung cho ${sec.title}...`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FLOATING CUSTOM DESIGNED DROPDOWN MENU - NO ICONS */}
      {openDropdownIndex !== null && dropdownPos && (
        <>
          <div
            className="custom-dropdown-backdrop"
            onClick={() => {
              setOpenDropdownIndex(null);
              setDropdownPos(null);
            }}
          />
          <div
            className="custom-floating-dropdown-menu"
            style={{
              position: 'fixed',
              top: `${dropdownPos.top}px`,
              left: `${dropdownPos.left}px`,
              minWidth: `${dropdownPos.width}px`,
              zIndex: 99999,
            }}
          >
            <div className="dropdown-menu-header">Chọn kiểu dữ liệu</div>
            {DATA_TYPE_OPTIONS.map((opt) => {
              const isSelected = currentVariables[openDropdownIndex]?.data_type === opt.value;
              return (
                <div
                  key={opt.value}
                  className={`dropdown-menu-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    handleUpdateVariable(openDropdownIndex, 'data_type', opt.value);
                    setOpenDropdownIndex(null);
                    setDropdownPos(null);
                  }}
                >
                  <div className="item-text-stack">
                    <span className="item-title">{opt.label}</span>
                    <span className="item-desc">{opt.desc}</span>
                  </div>
                  {isSelected && <Check size={14} className="item-check" />}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
