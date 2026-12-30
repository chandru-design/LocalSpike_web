import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Toolbar({
  title = 'Local Spike',
  variant = 'surface',
  showBack = false,
  onBack,
  leftSlot,
  rightSlot,
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) onBack();
    else navigate(-1);
  };

  return (
    <header className={`toolbar ${variant}`}>
      <div className="toolbar-inner">
        {showBack && (
          <button
            type="button"
            className="icon-btn"
            onClick={handleBack}
            aria-label="Back"
          >
            <ArrowLeft size={22} />
          </button>
        )}
        {leftSlot}
        {title && <h1 className="toolbar-title">{title}</h1>}
        {!title && <div style={{ flex: 1 }} />}
        {rightSlot}
      </div>
    </header>
  );
}

export function AppLogo({ size = 76 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 108 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Local Spike Logo"
    >
      <circle cx="54" cy="54" r="44" fill="#E3F2FD" />
      <path
        d="M65.3 45.828l3.8-6.6c0.2-0.4 0.1-0.9-0.3-1.1c-0.4-0.2-0.9-0.1-1.1 0.3l-3.9 6.7c-6.3-2.8-13.4-2.8-19.7 0l-3.9-6.7c-0.2-0.4-0.7-0.5-1.1-0.3C38.8 38.328 38.7 38.828 38.9 39.228l3.8 6.6C36.2 49.428 31.7 56.028 31 63.928h46C76.3 56.028 71.8 49.428 65.3 45.828zM43.4 57.328c-0.8 0-1.5-0.5-1.8-1.2c-0.3-0.7-0.1-1.5 0.4-2.1c0.5-0.5 1.4-0.7 2.1-0.4c0.7 0.3 1.2 1 1.2 1.8C45.3 56.528 44.5 57.328 43.4 57.328zM64.6 57.328c-0.8 0-1.5-0.5-1.8-1.2s-0.1-1.5 0.4-2.1c0.5-0.5 1.4-0.7 2.1-0.4c0.7 0.3 1.2 1 1.2 1.8C66.5 56.528 65.6 57.328 64.6 57.328z"
        fill="#0099CC"
      />
    </svg>
  );
}
