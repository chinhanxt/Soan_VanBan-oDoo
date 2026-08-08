import React from 'react';
import { ChevronDown, Zap } from 'lucide-react';
import './DraftingNavbar.css';

export const DraftingNavbar: React.FC = () => {
  const menuItems = ['Sản phẩm', 'Chuyên mục', 'Hướng dẫn', 'Tài khoản', 'Tiện ích', 'Khóa học AI'];

  return (
    <header className="drafting-navbar">
      <div className="drafting-navbar-left">
        <div className="brand-badge">AI</div>
        <span className="brand-title">Soạn thảo văn bản hành chính</span>
      </div>

      <nav className="drafting-navbar-center">
        {menuItems.map((item) => (
          <button key={item} type="button" className="nav-item-dropdown">
            <span>{item}</span>
            <ChevronDown size={14} />
          </button>
        ))}
      </nav>

      <div className="drafting-navbar-right">
        <div className="credits-pill">
          <Zap size={14} fill="#166534" />
          <span>2/10 credits</span>
        </div>
        <div className="user-profile-pill" title="Tài khoản VD">
          VD
        </div>
      </div>
    </header>
  );
};

export default DraftingNavbar;
