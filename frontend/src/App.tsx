import React, { useState } from 'react';
import { TemplateLibraryPage } from './pages/TemplateLibraryPage';
import { TemplateEditorPage } from './pages/TemplateEditorPage';
import { DocumentDraftingPage } from './pages/DocumentDraftingPage';
import { FolderKanban, PenTool, FileCode2 } from 'lucide-react';
import './App.css';

export const App: React.FC = () => {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [mainNavTab, setMainNavTab] = useState<'templates' | 'drafting'>('templates');

  if (selectedTemplateId !== null) {
    return (
      <TemplateEditorPage
        templateId={selectedTemplateId}
        onBack={() => setSelectedTemplateId(null)}
      />
    );
  }

  if (mainNavTab === 'drafting') {
    return <DocumentDraftingPage onBack={() => setMainNavTab('templates')} />;
  }

  return (
    <div className="main-app-shell">
      {/* Top Application Navigation Toolbar for Template Library */}
      <header className="main-app-toolbar">
        <div className="toolbar-brand">
          <FileCode2 className="brand-logo" size={20} />
          <span className="brand-name">Hệ Thống Thiết Kế Mẫu Văn Bản</span>
        </div>

        <nav className="toolbar-nav-tabs">
          <button
            type="button"
            className="nav-tab-btn active"
            onClick={() => setMainNavTab('templates')}
          >
            <FolderKanban size={15} />
            <span>Quản lý mẫu</span>
          </button>
          <button
            type="button"
            className="nav-tab-btn"
            onClick={() => setMainNavTab('drafting')}
          >
            <PenTool size={15} />
            <span>Soạn thảo văn bản</span>
          </button>
        </nav>
      </header>

      {/* Main View Area */}
      <main className="main-app-view">
        <TemplateLibraryPage
          onSelectTemplate={(id) => setSelectedTemplateId(id)}
          onCreateNew={() => setSelectedTemplateId('new')}
        />
      </main>
    </div>
  );
};

export default App;
