import React, { useState, useEffect } from 'react';
import { Template } from '../../types/template';
import { Play, Sparkles, Loader2, CheckCircle2, FileText } from 'lucide-react';

interface TestRunTabProps {
  template: Template;
  onTestRun: (inputs: Record<string, string>) => Promise<void> | void;
  testResult?: string;
  isLoading?: boolean;
}

export const TestRunTab: React.FC<TestRunTabProps> = ({
  template,
  onTestRun,
  testResult,
  isLoading = false,
}) => {
  const variables = template.variables || [];
  const [inputs, setInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    const initialInputs: Record<string, string> = {};
    variables.forEach((v) => {
      if (inputs[v.variable_key] !== undefined) {
        initialInputs[v.variable_key] = inputs[v.variable_key];
      } else {
        if (v.data_type === 'date') {
          initialInputs[v.variable_key] = new Date().toISOString().split('T')[0];
        } else if (v.data_type === 'number') {
          initialInputs[v.variable_key] = '1';
        } else if (v.variable_key.includes('cuoc_hop') || v.label.includes('cuộc họp')) {
          initialInputs[v.variable_key] = 'Họp Giao ban Lãnh đạo Bộ tháng 8/2026';
        } else if (v.variable_key.includes('nguoi') || v.label.includes('Chủ trì')) {
          initialInputs[v.variable_key] = 'Đồng chí Thứ trưởng Trưởng ban';
        } else {
          initialInputs[v.variable_key] = `Nội dung mẫu thử nghiệm ${v.label}`;
        }
      }
    });
    setInputs(initialInputs);
  }, [template.variables]);

  const handleInputChange = (key: string, value: string) => {
    setInputs((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onTestRun(inputs);
  };

  return (
    <div className="tab-content">
      <div className="section-header">
        <h3 className="section-title">Thử nghiệm soạn văn bản</h3>
      </div>

      <div className="test-run-layout">
        {/* Variable Inputs Form in Vertical Stack */}
        <div className="test-inputs-panel">
          <div className="card-box">
            <div className="card-box-header">
              <div className="card-box-title">
                <FileText className="icon" size={15} />
                <span>Nhập thông tin thử nghiệm ({variables.length})</span>
              </div>
            </div>

            {variables.length > 0 ? (
              <form onSubmit={handleSubmit} className="test-inputs-form">
                <div className="test-fields-stack">
                  {variables.map((v) => (
                    <div key={v.variable_key} className="form-group full-width">
                      <label className="form-label">
                        {v.label}
                        {v.is_required && <span className="required"> *</span>}
                      </label>

                      {v.data_type === 'long_text' ? (
                        <textarea
                          className="form-textarea auto-grow-textarea"
                          rows={2}
                          value={inputs[v.variable_key] || ''}
                          onChange={(e) => handleInputChange(v.variable_key, e.target.value)}
                          placeholder={`Nhập ${v.label.toLowerCase()}...`}
                        />
                      ) : v.data_type === 'date' ? (
                        <input
                          type="date"
                          className="form-input auto-grow-input"
                          value={inputs[v.variable_key] || ''}
                          onChange={(e) => handleInputChange(v.variable_key, e.target.value)}
                        />
                      ) : (
                        <input
                          type={v.data_type === 'number' ? 'number' : 'text'}
                          className="form-input auto-grow-input"
                          value={inputs[v.variable_key] || ''}
                          onChange={(e) => handleInputChange(v.variable_key, e.target.value)}
                          placeholder={`Nhập ${v.label.toLowerCase()}...`}
                        />
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  className="btn-primary full-width-btn"
                  disabled={isLoading}
                  style={{ marginTop: '6px' }}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="spin-icon" size={14} />
                      <span>Đang soạn văn bản...</span>
                    </>
                  ) : (
                    <>
                      <Play size={14} />
                      <span>Tạo văn bản thử nghiệm</span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div className="empty-variables-state">
                <p>Chưa khai báo trường thông tin nào ở Tab "Biến số AI".</p>
              </div>
            )}
          </div>
        </div>

        {/* Generated Content Output */}
        <div className="test-output-panel">
          <div className="card-box result-card">
            <div className="card-box-header">
              <div className="card-box-title">
                <Sparkles className="icon text-accent" size={15} />
                <span>Nội dung văn bản kết quả</span>
              </div>
              {testResult && (
                <span className="badge-success">
                  <CheckCircle2 size={12} /> Hoàn thành
                </span>
              )}
            </div>

            <div className="result-content-wrapper">
              {isLoading ? (
                <div className="loading-state-box">
                  <Loader2 className="spin-icon text-accent" size={26} />
                  <p className="loading-text">Trợ lý AI đang soạn thảo...</p>
                </div>
              ) : testResult ? (
                <div className="result-output-text">
                  <pre className="generated-text-pre">{testResult}</pre>
                </div>
              ) : (
                <div className="placeholder-result-box">
                  <FileText className="placeholder-icon" size={30} />
                  <h4 className="placeholder-title">Chưa có kết quả</h4>
                  <p className="placeholder-desc">
                    Nhập thông tin bên trái và nhấn "Tạo văn bản thử nghiệm".
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
