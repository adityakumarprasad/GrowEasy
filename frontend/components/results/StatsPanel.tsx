import React from 'react';
import { ImportStats } from '../../lib/types';

interface StatsPanelProps {
  stats: ImportStats;
}

export function StatsPanel({ stats }: StatsPanelProps) {
  const successRate = stats.totalProcessed > 0 
    ? Math.round((stats.totalParsed / stats.totalProcessed) * 100)
    : 0;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        width: '100%',
        marginBottom: '32px',
      }}
    >
      {/* Card 1: Total Processed */}
      <div
        className="glass-card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          animation: 'fadeInUp 0.3s ease-out forwards',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
            Total Processed
          </span>
          <span style={{ fontSize: '20px' }}>📊</span>
        </div>
        <span style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-primary)' }}>
          {stats.totalProcessed}
        </span>
        <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>Records from CSV file</span>
      </div>

      {/* Card 2: Successfully Imported */}
      <div
        className="glass-card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          animation: 'fadeInUp 0.4s ease-out forwards',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
            Successfully Imported
          </span>
          <span style={{ fontSize: '20px' }}>✅</span>
        </div>
        <span style={{ fontSize: '28px', fontWeight: 700, color: 'var(--accent-success)' }}>
          {stats.totalParsed}
        </span>
        <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>Mapped to CRM format</span>
      </div>

      {/* Card 3: Skipped */}
      <div
        className="glass-card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          animation: 'fadeInUp 0.5s ease-out forwards',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
            Skipped Records
          </span>
          <span style={{ fontSize: '20px' }}>⚠️</span>
        </div>
        <span style={{ fontSize: '28px', fontWeight: 700, color: 'var(--accent-warning)' }}>
          {stats.totalSkipped}
        </span>
        <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>Invalid or missing criteria</span>
      </div>

      {/* Card 4: Success Rate */}
      <div
        className="glass-card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          animation: 'fadeInUp 0.6s ease-out forwards',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
            Import Success Rate
          </span>
          <span style={{ fontSize: '20px' }}>⚡</span>
        </div>
        <span style={{ fontSize: '28px', fontWeight: 700, color: 'var(--accent-primary)' }}>
          {successRate}%
        </span>
        <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
          {stats.batchesProcessed} batches processed
        </span>
      </div>
    </div>
  );
}
