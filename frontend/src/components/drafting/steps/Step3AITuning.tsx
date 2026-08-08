import React, { useState } from 'react';
import { Layers, Send, Plus } from 'lucide-react';
import { ChatMessage } from '../../../types/drafting';
import './Step3AITuning.css';

interface Step3AITuningProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onComplete: () => void;
}

export const Step3AITuning: React.FC<Step3AITuningProps> = ({
  messages,
  onSendMessage,
  onComplete,
}) => {
  const [inputText, setInputText] = useState('');

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  return (
    <div className="step3-container">
      <div className="ai-assistant-banner">
        <div className="banner-icon-wrapper">
          <Layers size={20} />
        </div>
        <div>
          <div className="banner-title">Trợ lý AI</div>
          <div className="banner-subtitle">Hỗ trợ tinh chỉnh văn bản</div>
        </div>
      </div>

      <div className="chat-messages-area">
        {messages.map((msg) => (
          <div key={msg.id} className="chat-bubble-row">
            <div className="chat-avatar-ai">AI</div>
            <div className="chat-bubble">{msg.text}</div>
          </div>
        ))}
      </div>

      <div className="chat-input-bar">
        <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <Plus size={20} color="#64748b" />
        </button>
        <input
          type="text"
          className="chat-input-field"
          placeholder="Nhập yêu cầu (ví dụ: Làm ngắn gọn hơn, sửa lỗi chính tả...)"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <button type="button" className="btn-send-message" onClick={handleSend}>
          <Send size={16} />
        </button>
      </div>
    </div>
  );
};
