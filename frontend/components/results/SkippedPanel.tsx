import React, { useRef } from 'react';
import { useVirtualScroll } from '../../hooks/useVirtualScroll';
import { SkippedRecord } from '../../lib/types';

interface SkippedPanelProps {
  records: SkippedRecord[];
}

export function SkippedPanel({ records }: SkippedPanelProps) {
  const rowHeight = 44; // px
  const viewportHeight = 400; // px
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const {
    startIndex,
    endIndex,
    offsetTop,
    totalHeight,
    onScroll,
  } = useVirtualScroll({
    itemHeight: rowHeight,
    viewportHeight,
    totalItems: records.length,
    buffer: 10,
  });

  if (records.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '48px',
          background: 'var(--bg-glass)',
          borderRadius: 'var(--radius-lg)',
          border: '1px dashed var(--border-glass)',
          textAlign: 'center',
          gap: '12px',
        }}
      >
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--accent-success)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
        <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>
          All records imported successfully!
        </h3>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
          No records were skipped during this execution.
        </p>
      </div>
    );
  }

  // Get original columns keys from first item
  const originalKeys = Object.keys(records[0]?.originalData || {});

  const visibleRecords = records.slice(startIndex, endIndex + 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
      <div
        ref={scrollContainerRef}
        onScroll={onScroll}
        style={{
          height: `${viewportHeight}px`,
          overflowY: 'auto',
          overflowX: 'auto',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-secondary)',
          position: 'relative',
        }}
      >
        <div style={{ height: `${totalHeight}px`, width: '100%', position: 'relative' }}>
          <table
            className="responsive-table"
            style={{
              width: '100%',
              position: 'absolute',
              top: 0,
              left: 0,
              transform: `translateY(${offsetTop}px)`,
            }}
          >
            <thead>
              <tr style={{ height: `${rowHeight}px` }}>
                <th style={{ width: '60px', textAlign: 'center' }}>#</th>
                <th style={{ minWidth: '180px', color: 'var(--accent-error)' }}>Reason for skipping</th>
                {originalKeys.map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleRecords.map((record, index) => {
                const recordIndex = startIndex + index;
                return (
                  <tr key={recordIndex} style={{ height: `${rowHeight}px` }}>
                    <td style={{ textAlign: 'center', color: 'var(--text-tertiary)', fontWeight: 500 }}>
                      {record.originalIndex + 1}
                    </td>
                    <td style={{ color: 'var(--accent-error)', fontWeight: 500, fontSize: '12px' }}>
                      {record.reason}
                    </td>
                    {originalKeys.map((col) => {
                      const val = record.originalData[col];
                      return (
                        <td key={col} title={val || ''}>
                          {val || '—'}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)' }}>
        <span>Showing {startIndex + 1}-{Math.min(endIndex + 1, records.length)} of {records.length} skipped records</span>
      </div>
    </div>
  );
}
