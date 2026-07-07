import React, { useState, useRef, DragEvent } from 'react';
import Papa from 'papaparse';

interface DropZoneProps {
  onParsed: (
    data: { columns: string[]; records: Record<string, string>[]; totalRows: number },
    file: File
  ) => void;
  onError: (message: string) => void;
}

export function DropZone({ onParsed, onError }: DropZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      onError('Invalid file format. Please upload a valid CSV file.');
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      onError('File too large. Maximum supported file size is 10MB.');
      return;
    }

    setLoading(true);

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setLoading(false);
        if (results.errors.length > 0 && results.data.length === 0) {
          onError('Failed to parse CSV. The file structure might be invalid.');
          return;
        }

        const records = results.data;
        if (records.length === 0) {
          onError('The uploaded CSV file is empty.');
          return;
        }

        const columns = Object.keys(records[0] || {});
        onParsed({
          columns,
          records,
          totalRows: records.length,
        }, file);
      },
      error: (error) => {
        setLoading(false);
        onError(`CSV parsing failed: ${error.message}`);
      },
    });
  };

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const onDragLeave = () => {
    setIsDragActive(false);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const onClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={onClick}
      style={{
        minHeight: '320px',
        border: isDragActive
          ? '2px solid var(--accent-primary)'
          : '2px dashed var(--border-glass)',
        background: isDragActive
          ? 'var(--bg-glass-hover)'
          : 'var(--gradient-card)',
        borderRadius: 'var(--radius-xl)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        padding: '32px',
        textAlign: 'center',
        transition: 'all var(--transition-base)',
        transform: isDragActive ? 'scale(1.02)' : 'none',
        boxShadow: isDragActive ? 'var(--shadow-glow-indigo)' : 'var(--shadow-md)',
      }}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => e.target.files && handleFile(e.target.files[0])}
        accept=".csv"
        style={{ display: 'none' }}
      />
      
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div className="spinner" style={{ width: '48px', height: '48px', borderWidth: '3px' }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Parsing file content...</p>
        </div>
      ) : (
        <>
          <svg
            width="64"
            height="64"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isDragActive ? 'var(--accent-primary)' : 'var(--text-tertiary)'}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ marginBottom: '24px', transition: 'stroke var(--transition-base)' }}
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>

          <h3 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
            {isDragActive ? 'Drop to upload' : 'Drop your CSV file here'}
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
            or click to browse files
          </p>
          <span className="badge badge-neutral">CSV • Max 10MB</span>
        </>
      )}
    </div>
  );
}
