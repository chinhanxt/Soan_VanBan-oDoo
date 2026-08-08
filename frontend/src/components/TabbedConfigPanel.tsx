import React, { useState } from 'react';
import { Template } from '../types/template';
import { BasicInfoTab } from './tabs/BasicInfoTab';
import { FormHeaderFooterTab } from './tabs/FormHeaderFooterTab';
import { AIPromptTab } from './tabs/AIPromptTab';
import { TestRunTab } from './tabs/TestRunTab';
import { Info, FileCode, Bot, PlayCircle } from 'lucide-react';
import './TabbedConfigPanel.css';

export interface TabbedConfigPanelProps {
  template: Template;
  onChange: (updated: Template) => void;
  onTestRun: (inputs: Record<string, string>) => Promise<void> | void;
  testResult?: string;
  isLoadingTest?: boolean;
}

export type TabKey = 'basic' | 'header_footer' | 'prompt' | 'test';

export const TabbedConfigPanel: React.FC<TabbedConfigPanelProps> = ({
  template,
  onChange,
  onTestRun,
  testResult,
  isLoadingTest = false,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('basic');

  const TABS = [
    {
      id: 'basic' as TabKey,
      label: '1. Cơ bản',
      icon: Info,
      badge: template.name ? undefined : 'Cần nhập',
    },
    {
      id: 'header_footer' as TabKey,
      label: '2. Biểu mẫu',
      icon: FileCode,
      badge: template.header_footer?.doc_type || 'THÔNG BÁO',
    },
    {
      id: 'prompt' as TabKey,
      label: '3. Cấu hình AI',
      icon: Bot,
      badge: `${template.variables?.length || 0} trường`,
    },
    {
      id: 'test' as TabKey,
      label: '4. Thử nghiệm',
      icon: PlayCircle,
      badge: testResult ? 'Đã chạy' : undefined,
    },
  ];

  return (
    <div className="config-panel">
      {/* 4-Tab Navigation Header Bar */}
      <div className="tab-bar">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`tab-btn ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon className="tab-icon" size={16} />
              <span className="tab-label">{tab.label}</span>
              {tab.badge && <span className="tab-badge">{tab.badge}</span>}
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel Body */}
      <div className="tab-panel-body">
        {activeTab === 'basic' && <BasicInfoTab template={template} onChange={onChange} />}
        {activeTab === 'header_footer' && (
          <FormHeaderFooterTab template={template} onChange={onChange} />
        )}
        {activeTab === 'prompt' && <AIPromptTab template={template} onChange={onChange} />}
        {activeTab === 'test' && (
          <TestRunTab
            template={template}
            onTestRun={onTestRun}
            testResult={testResult}
            isLoading={isLoadingTest}
          />
        )}
      </div>
    </div>
  );
};
