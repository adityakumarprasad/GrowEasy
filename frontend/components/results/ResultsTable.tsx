import React, { useRef } from 'react';
import { useVirtualScroll } from '../../hooks/useVirtualScroll';
import { CRMRecord } from '../../lib/types';

interface ResultsTableProps {
  records: CRMRecord[];
}

export function ResultsTable({ records }: ResultsTableProps) {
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

  const columns = [
    { key: 'created_at', label: 'Created At' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'country_code', label: 'Country Code' },
    { key: 'mobile_without_country_code', label: 'Mobile' },
    { key: 'company', label: 'Company' },
    { key: 'city', label: 'City' },
    { key: 'state', label: 'State' },
    { key: 'country', label: 'Country' },
    { key: 'lead_owner', label: 'Lead Owner' },
    { key: 'crm_status', label: 'CRM Status' },
    { key: 'crm_note', label: 'CRM Note' },
    { key: 'data_source', label: 'Data Source' },
    { key: 'possession_time', label: 'Possession Time' },
    { key: 'description', label: 'Description' },
  ] as const;

  const visibleRecords = records.slice(startIndex, endIndex + 1);

  const getStatusBadge = (status: CRMRecord['crm_status']) => {
    switch (status) {
      case 'GOOD_LEAD_FOLLOW_UP':
        return <span className="badge badge-success">FOLLOW UP</span>;
      case 'DID_NOT_CONNECT':
        return <span className="badge badge-warning">NO CONNECT</span>;
      case 'BAD_LEAD':
        return <span className="badge badge-error">BAD LEAD</span>;
      case 'SALE_DONE':
        return <span className="badge badge-info">SALE DONE</span>;
      default:
        return <span className="badge badge-neutral">—</span>;
    }
  };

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
                {columns.map((col) => (
                  <th key={col.key}>{col.label}</th>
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
                    {columns.map((col) => {
                      const val = record[col.key];
                      if (col.key === 'crm_status') {
                        return <td key={col.key}>{getStatusBadge(val as CRMRecord['crm_status'])}</td>;
                      }
                      if (col.key === 'email') {
                        return (
                          <td key={col.key} title={val || ''} style={{ fontFamily: 'monospace', fontSize: '12px' }}>
                            {val || '—'}
                          </td>
                        );
                      }
                      return (
                        <td key={col.key} title={val || ''}>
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
        <span>Showing {startIndex + 1}-{Math.min(endIndex + 1, records.length)} of {records.length} extracted records</span>
      </div>
    </div>
  );
}
