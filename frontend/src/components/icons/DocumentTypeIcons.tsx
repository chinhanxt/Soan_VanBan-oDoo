import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

export const WordIcon: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
  >
    <path
      d="M26 4H12C10.8954 4 10 4.89543 10 6V26C10 27.1046 10.8954 28 12 28H26C27.1046 28 28 27.1046 28 26V6C28 4.89543 27.1046 4 26 4Z"
      fill="#185ABD"
    />
    <path d="M19 11H25M19 15H25M19 19H25M19 23H23" stroke="#E3F2FD" strokeWidth="1.8" strokeLinecap="round" />
    <path
      d="M5 9H14C15.1046 9 16 9.89543 16 11V21C16 22.1046 15.1046 23 14 23H5C3.89543 23 3 22.1046 3 21V11C3 9.89543 3.89543 9 5 9Z"
      fill="#104A9E"
    />
    <path
      d="M6.2 13.2L7.6 18.8L8.8 14.8L10 18.8L11.4 13.2"
      stroke="#FFFFFF"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const PdfIcon: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
  >
    <path
      d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z"
      fill="#DC2626"
    />
    <path d="M14 2V8H20" fill="#991B1B" />
    <text
      x="6.2"
      y="16.5"
      fill="#FFFFFF"
      fontSize="6.0"
      fontWeight="900"
      fontFamily="-apple-system, BlinkMacSystemFont, Arial, sans-serif"
      letterSpacing="-0.2px"
    >
      PDF
    </text>
  </svg>
);
