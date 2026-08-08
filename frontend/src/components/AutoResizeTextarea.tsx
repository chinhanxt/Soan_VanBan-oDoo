import React, { useRef, useEffect } from 'react';

interface AutoResizeTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
  onValueChange: (val: string) => void;
  minHeight?: number;
}

export const AutoResizeTextarea: React.FC<AutoResizeTextareaProps> = ({
  value,
  onValueChange,
  className = '',
  rows = 1,
  minHeight = 38,
  ...props
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      const calculatedHeight = Math.max(el.scrollHeight, minHeight);
      el.style.height = `${calculatedHeight}px`;
    }
  };

  useEffect(() => {
    adjustHeight();
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      className={`form-textarea auto-resize-no-scroll ${className}`}
      rows={rows}
      value={value}
      onChange={(e) => {
        onValueChange(e.target.value);
        adjustHeight();
      }}
      onInput={adjustHeight}
      {...props}
    />
  );
};

export default AutoResizeTextarea;
