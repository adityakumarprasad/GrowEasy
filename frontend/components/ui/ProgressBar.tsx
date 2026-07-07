import React from 'react';

interface ProgressBarProps {
  progress: number; // 0 to 100
  label?: string;
  subLabel?: string;
}

export function ProgressBar({ progress, label, subLabel }: ProgressBarProps) {
  const percentage = Math.min(Math.max(Math.round(progress), 0), 100);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{label || 'Progress'}</span>
        <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{percentage}%</span>
      </div>
      <div
        style={{
          width: '100%',
          height: '6px',
          backgroundColor: 'var(--bg-tertiary)',
          borderRadius: 'var(--radius-full)',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${percentage}%`,
            background: 'var(--gradient-hero)',
            borderRadius: 'var(--radius-full)',
            transition: 'width var(--transition-base)',
          }}
        />
      </div>
      {subLabel && (
        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
          {subLabel}
        </span>
      )}
    </div>
  );
}
