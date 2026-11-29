import React, { useEffect, useState, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import './ErrorPopover.css';

export default function ErrorPopover({ targetElement, message, onClose }) {
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const popoverRef = useRef(null);

  const updatePosition = () => {
    if (!targetElement) return;
    const rect = targetElement.getBoundingClientRect();
    setCoords({
      top: rect.bottom + window.scrollY,
      left: rect.left + window.scrollX
    });
  };

  useEffect(() => {
    updatePosition();
    
    // Add resize & scroll listeners to stay pinned
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    // Escape key press dismisses popover
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [targetElement]);

  if (!targetElement) return null;

  return (
    <div
      ref={popoverRef}
      role="tooltip"
      className="error-popover"
      style={{
        position: 'absolute',
        top: `${coords.top + 6}px`,
        left: `${coords.left}px`,
      }}
    >
      <div className="error-popover-arrow"></div>
      <div className="error-popover-content">
        <AlertTriangle size={14} className="error-popover-icon" />
        <span className="error-popover-text">{message}</span>
      </div>
    </div>
  );
}
