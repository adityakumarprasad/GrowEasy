import React, { useRef } from 'react';
import { useVirtualScroll } from '../../hooks/useVirtualScroll';

interface PreviewTableProps {
  columns: string[];
  records: Record<string, string>[];
}

export function PreviewTable({ columns, records }: PreviewTableProps) {
  const rowHeight = 44; // px
  const viewportHeight = 440; // px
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

  const visibleRecords = records.slice(startIndex, endIndex + 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Detected Columns:
        </span>
        {columns.map((col) => (
          <span key={col} className="badge badge-neutral" style={{ fontSize: '12px' }}>
            {col}
          </span>
        ))}
      </div>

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
                {columns.map((col) => (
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
                      {recordIndex + 1}
                    </td>
                    {columns.map((col) => (
                      <td key={col} title={record[col] || ''}>
                        {record[col] !== undefined && record[col] !== null ? record[col] : '—'}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)' }}>
        <span>Showing {startIndex + 1}-{Math.min(endIndex + 1, records.length)} of {records.length} rows</span>
        <span>Row height: {rowHeight}px (Virtualized)</span>
      </div>
    </div>
  );
}
