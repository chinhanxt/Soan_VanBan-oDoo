import React, { useEffect, useState, useMemo } from 'react';
import { Template } from '../types/template';
import { api } from '../services/api';
import { Plus, Search, Edit3, Copy, Trash2, FileText, Filter, MoreVertical } from 'lucide-react';
import './TemplateLibraryPage.css';

interface Props {
  onSelectTemplate: (id: string) => void;
  onCreateNew: () => void;
}

const CATEGORIES = ['Tất cả', 'Nghị quyết', 'Quyết định', 'Tài liệu hành chính', 'Công văn', 'Công điện', 'Giấy mời', 'Giấy giới thiệu', 'Biên bản', 'Giấy nghỉ phép'];

export const TemplateLibraryPage: React.FC<Props> = ({ onSelectTemplate, onCreateNew }) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tất cả');
  const [loading, setLoading] = useState(false);

  // Floating 3-dots action dropdown state
  const [openMenuTemplateId, setOpenMenuTemplateId] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    loadTemplates();
  }, [activeCategory]);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const data = await api.getTemplates(activeCategory === 'Tất cả' ? undefined : activeCategory);
      setTemplates(data);
    } catch (e) {
      console.error('Failed to load templates:', e);
    } finally {
      setLoading(false);
    }
  };

  const filteredTemplates = useMemo(() => {
    if (!search.trim()) return templates;
    try {
      const regex = new RegExp(search.trim(), 'i');
      return templates.filter((tmpl) => 
        regex.test(tmpl.name) || 
        regex.test(tmpl.category) || 
        (tmpl.header_footer?.doc_type && regex.test(tmpl.header_footer.doc_type))
      );
    } catch {
      return templates.filter((tmpl) => 
        tmpl.name.toLowerCase().includes(search.trim().toLowerCase())
      );
    }
  }, [templates, search]);

  const handleClone = async (e: React.MouseEvent, tmpl: Template) => {
    e.stopPropagation();
    try {
      const clonedData: Partial<Template> = {
        name: `${tmpl.name} (Bản sao)`,
        description: tmpl.description,
        category: tmpl.category,
        default_abstract: tmpl.default_abstract,
        view_config: tmpl.view_config,
        header_footer: tmpl.header_footer,
        variables: tmpl.variables ? tmpl.variables.map(({ id, ...rest }) => rest) : [],
        prompt: tmpl.prompt,
      };
      const created = await api.createTemplate(clonedData);
      await loadTemplates();
      onSelectTemplate(created.id);
    } catch (err) {
      console.error('Failed to clone template:', err);
      alert('Không thể nhân bản mẫu văn bản');
    }
  };

  const handleDelete = async (e: React.MouseEvent, tmpl: Template) => {
    e.stopPropagation();
    if (window.confirm(`Bạn có chắc chắn muốn xóa mẫu "${tmpl.name}"?`)) {
      try {
        await api.deleteTemplate(tmpl.id);
        await loadTemplates();
      } catch (err) {
        console.error('Failed to delete template:', err);
        alert('Không thể xóa mẫu văn bản');
      }
    }
  };

  const handleToggleMenu = (e: React.MouseEvent<HTMLButtonElement>, tmplId: string) => {
    e.stopPropagation();
    if (openMenuTemplateId === tmplId) {
      setOpenMenuTemplateId(null);
      setMenuPos(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      setOpenMenuTemplateId(tmplId);
      setMenuPos({
        top: rect.bottom + 4,
        left: rect.right - 160,
      });
    }
  };

  // Close menu on scroll or resize
  useEffect(() => {
    const handleScrollOrResize = () => {
      if (openMenuTemplateId !== null) {
        setOpenMenuTemplateId(null);
        setMenuPos(null);
      }
    };
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [openMenuTemplateId]);

  return (
    <div className="library-container">
      {/* Search and Category Filter Bar */}
      <div className="library-filter-bar">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Tìm kiếm mẫu theo tên, loại văn bản..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button type="button" className="btn-clear-search" onClick={() => setSearch('')}>
              ×
            </button>
          )}
        </div>

        <button className="btn-create" onClick={onCreateNew}>
          <Plus size={16} />
          <span>Tạo mẫu mới</span>
        </button>

        <div className="category-group">
          <Filter size={15} className="filter-icon" />
          <div className="category-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`pill-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="library-loading">
          <div className="spinner"></div>
          <span>Đang tải danh sách mẫu...</span>
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="empty-state">
          <FileText size={42} className="empty-icon" />
          <h3>Không tìm thấy mẫu văn bản phù hợp</h3>
          <p>Thử tìm kiếm với từ khóa khác hoặc chuyển danh mục.</p>
        </div>
      ) : (
        /* Redesigned List View Table */
        <div className="template-list-card">
          <div className="template-list-header-info">
            <span className="list-count-badge">Tổng số: <strong>{filteredTemplates.length}</strong> mẫu</span>
          </div>
          <div className="table-responsive">
            <table className="template-list-table">
              <thead>
                <tr>
                  <th className="th-stt">STT</th>
                  <th className="th-name">Tên Mẫu Văn Bản</th>
                  <th className="th-category">Danh Mục</th>
                  <th className="th-doctype">Loại Văn Bản</th>
                  <th className="th-actions">Thao Tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredTemplates.map((tmpl, index) => {
                  const docType = tmpl.header_footer?.doc_type || 'CHUNG';

                  return (
                    <tr
                      key={tmpl.id}
                      className="template-list-row"
                      onClick={() => onSelectTemplate(tmpl.id)}
                    >
                      <td className="td-stt">
                        <span className="stt-badge">{index + 1}</span>
                      </td>

                      <td className="td-name">
                        <div className="template-name-stack">
                          <span className="template-row-title">{tmpl.name}</span>
                          {tmpl.description && (
                            <span className="template-row-desc">{tmpl.description}</span>
                          )}
                        </div>
                      </td>

                      <td className="td-category">
                        <span className="list-category-pill">{tmpl.category}</span>
                      </td>

                      <td className="td-doctype">
                        <span className="list-doctype-tag">{docType}</span>
                      </td>

                      <td className="td-actions" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className={`btn-dots-trigger ${openMenuTemplateId === tmpl.id ? 'active' : ''}`}
                          onClick={(e) => handleToggleMenu(e, tmpl.id)}
                          title="Tùy chọn thao tác"
                        >
                          <MoreVertical size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FLOATING 3-DOTS ACTION DROPDOWN MENU */}
      {openMenuTemplateId !== null && menuPos && (
        <>
          <div
            className="custom-dropdown-backdrop"
            onClick={() => {
              setOpenMenuTemplateId(null);
              setMenuPos(null);
            }}
          />
          <div
            className="dots-action-dropdown-menu"
            style={{
              position: 'fixed',
              top: `${menuPos.top}px`,
              left: `${menuPos.left}px`,
              zIndex: 99999,
            }}
          >
            <button
              type="button"
              className="dots-menu-item"
              onClick={() => {
                const id = openMenuTemplateId;
                setOpenMenuTemplateId(null);
                setMenuPos(null);
                onSelectTemplate(id);
              }}
            >
              <Edit3 size={14} className="menu-item-icon" />
              <span>Chỉnh sửa mẫu</span>
            </button>

            <button
              type="button"
              className="dots-menu-item"
              onClick={(e) => {
                const tmpl = templates.find((t) => t.id === openMenuTemplateId);
                setOpenMenuTemplateId(null);
                setMenuPos(null);
                if (tmpl) handleClone(e, tmpl);
              }}
            >
              <Copy size={14} className="menu-item-icon" />
              <span>Nhân bản mẫu</span>
            </button>

            <div className="dots-menu-divider" />

            <button
              type="button"
              className="dots-menu-item danger"
              onClick={(e) => {
                const tmpl = templates.find((t) => t.id === openMenuTemplateId);
                setOpenMenuTemplateId(null);
                setMenuPos(null);
                if (tmpl) handleDelete(e, tmpl);
              }}
            >
              <Trash2 size={14} className="menu-item-icon" />
              <span>Xóa mẫu văn bản</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default TemplateLibraryPage;
