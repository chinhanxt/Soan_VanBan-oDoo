import React from 'react';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Grid,
  Indent,
  Outdent,
  Undo,
  Redo,
} from 'lucide-react';
import { FormattingState } from '../../types/drafting';
import './FloatingFormatToolbar.css';

interface FloatingFormatToolbarProps {
  formatting: FormattingState;
  onChangeFormatting: (updated: Partial<FormattingState>) => void;
}

export const FloatingFormatToolbar: React.FC<FloatingFormatToolbarProps> = ({
  formatting,
  onChangeFormatting,
}) => {
  return (
    <div className="word-format-toolbar">
      <button
        type="button"
        className={`word-toolbar-btn ${formatting.isBold ? 'active' : ''}`}
        onClick={() => onChangeFormatting({ isBold: !formatting.isBold })}
        title="In đậm (Bold)"
      >
        <Bold size={15} />
      </button>

      <button
        type="button"
        className={`word-toolbar-btn ${formatting.isItalic ? 'active' : ''}`}
        onClick={() => onChangeFormatting({ isItalic: !formatting.isItalic })}
        title="In nghiêng (Italic)"
      >
        <Italic size={15} />
      </button>

      <button
        type="button"
        className={`word-toolbar-btn ${formatting.isUnderline ? 'active' : ''}`}
        onClick={() => onChangeFormatting({ isUnderline: !formatting.isUnderline })}
        title="Gạch chân (Underline)"
      >
        <Underline size={15} />
      </button>

      <div className="word-toolbar-divider" />

      <button
        type="button"
        className={`word-toolbar-btn ${formatting.headingLevel === 'h2' ? 'active' : ''}`}
        onClick={() =>
          onChangeFormatting({ headingLevel: formatting.headingLevel === 'h2' ? 'normal' : 'h2' })
        }
        title="Tiêu đề H2"
      >
        H<sub>2</sub>
      </button>

      <button
        type="button"
        className={`word-toolbar-btn ${formatting.headingLevel === 'h3' ? 'active' : ''}`}
        onClick={() =>
          onChangeFormatting({ headingLevel: formatting.headingLevel === 'h3' ? 'normal' : 'h3' })
        }
        title="Tiêu đề H3"
      >
        H<sub>3</sub>
      </button>

      <div className="word-toolbar-divider" />

      <button
        type="button"
        className={`word-toolbar-btn ${formatting.align === 'left' ? 'active' : ''}`}
        onClick={() => onChangeFormatting({ align: 'left' })}
        title="Căn trái"
      >
        <AlignLeft size={15} />
      </button>

      <button
        type="button"
        className={`word-toolbar-btn ${formatting.align === 'center' ? 'active' : ''}`}
        onClick={() => onChangeFormatting({ align: 'center' })}
        title="Căn giữa"
      >
        <AlignCenter size={15} />
      </button>

      <button
        type="button"
        className={`word-toolbar-btn ${formatting.align === 'right' ? 'active' : ''}`}
        onClick={() => onChangeFormatting({ align: 'right' })}
        title="Căn phải"
      >
        <AlignRight size={15} />
      </button>

      <button
        type="button"
        className={`word-toolbar-btn ${formatting.align === 'justify' ? 'active' : ''}`}
        onClick={() => onChangeFormatting({ align: 'justify' })}
        title="Căn đều 2 bên"
      >
        <AlignJustify size={15} />
      </button>

      <div className="word-toolbar-divider" />

      <button
        type="button"
        className={`word-toolbar-btn ${formatting.listType === 'bullet' ? 'active' : ''}`}
        onClick={() =>
          onChangeFormatting({ listType: formatting.listType === 'bullet' ? 'none' : 'bullet' })
        }
        title="Danh sách dấu chấm"
      >
        <List size={15} />
      </button>

      <button
        type="button"
        className={`word-toolbar-btn ${formatting.listType === 'number' ? 'active' : ''}`}
        onClick={() =>
          onChangeFormatting({ listType: formatting.listType === 'number' ? 'none' : 'number' })
        }
        title="Danh sách số"
      >
        <ListOrdered size={15} />
      </button>

      <div className="word-toolbar-divider" />

      <button type="button" className="word-toolbar-btn" title="Chèn bảng">
        <Grid size={15} />
      </button>

      <div className="word-toolbar-divider" />

      <button type="button" className="word-toolbar-btn" title="Giảm lề">
        <Outdent size={15} />
      </button>

      <button type="button" className="word-toolbar-btn" title="Tăng lề">
        <Indent size={15} />
      </button>

      <div className="word-toolbar-divider" />

      <button type="button" className="word-toolbar-btn" title="Hoàn tác (Undo)">
        <Undo size={15} />
      </button>

      <button type="button" className="word-toolbar-btn" title="Làm lại (Redo)">
        <Redo size={15} />
      </button>
    </div>
  );
};

export default FloatingFormatToolbar;
