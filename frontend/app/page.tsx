'use client';

import React, { useState } from 'react';
import { DropZone } from '../components/upload/DropZone';
import { PreviewTable } from '../components/preview/PreviewTable';
import { ResultsTable } from '../components/results/ResultsTable';
import { SkippedPanel } from '../components/results/SkippedPanel';
import { StatsPanel } from '../components/results/StatsPanel';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Spinner } from '../components/ui/Spinner';
import { CRMRecord, SkippedRecord, ImportStats } from '../lib/types';
import { processCSVRecords } from '../lib/api';

type Step = 'upload' | 'preview' | 'processing' | 'results';

export default function ImporterPage() {
  const [currentStep, setCurrentStep] = useState<Step>('upload');
  const [fileName, setFileName] = useState<string>('');
  const [fileSizeStr, setFileSizeStr] = useState<string>('');
  const [columns, setColumns] = useState<string[]>([]);
  const [records, setRecords] = useState<Record<string, string>[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Processing state variables
  const [progress, setProgress] = useState<number>(0);
  const [currentBatch, setCurrentBatch] = useState<number>(0);
  const [totalBatches, setTotalBatches] = useState<number>(0);
  
  // Results state variables
  const [importedRecords, setImportedRecords] = useState<CRMRecord[]>([]);
  const [skippedRecords, setSkippedRecords] = useState<SkippedRecord[]>([]);
  const [activeResultTab, setActiveResultTab] = useState<'imported' | 'skipped'>('imported');
  const [importStats, setImportStats] = useState<ImportStats>({
    totalProcessed: 0,
    totalParsed: 0,
    totalSkipped: 0,
    batchesProcessed: 0,
  });

  const resetState = () => {
    setCurrentStep('upload');
    setFileName('');
    setFileSizeStr('');
    setColumns([]);
    setRecords([]);
    setErrorMessage(null);
    setProgress(0);
    setCurrentBatch(0);
    setTotalBatches(0);
    setImportedRecords([]);
    setSkippedRecords([]);
    setActiveResultTab('imported');
  };

  const handleParsedData = (data: {
    columns: string[];
    records: Record<string, string>[];
    totalRows: number;
  }, name: string, size: number) => {
    setFileName(name);
    // Format size
    const kb = size / 1024;
    const mb = kb / 1024;
    setFileSizeStr(mb >= 1 ? `${mb.toFixed(2)} MB` : `${kb.toFixed(1)} KB`);

    setColumns(data.columns);
    setRecords(data.records);
    setErrorMessage(null);
    setCurrentStep('preview');
  };

  const handleImportConfirmation = async () => {
    setCurrentStep('processing');
    setErrorMessage(null);

    const batchSize = 20;
    const totalRecords = records.length;
    const computedTotalBatches = Math.ceil(totalRecords / batchSize);
    setTotalBatches(computedTotalBatches);
    setProgress(0);

    const allParsed: CRMRecord[] = [];
    const allSkipped: SkippedRecord[] = [];

    try {
      for (let i = 0; i < totalRecords; i += batchSize) {
        const batchNum = Math.floor(i / batchSize) + 1;
        setCurrentBatch(batchNum);
        
        const batchSlice = records.slice(i, i + batchSize);
        
        // Execute the AI processing endpoint for this batch
        const response = await processCSVRecords(columns, batchSlice);
        
        if (response.success && response.data) {
          allParsed.push(...response.data.parsed);
          allSkipped.push(...response.data.skipped);
        }

        const calculatedProgress = (batchNum / computedTotalBatches) * 100;
        setProgress(calculatedProgress);
      }

      // Finish processing, save statistics
      setImportedRecords(allParsed);
      setSkippedRecords(allSkipped);
      setImportStats({
        totalProcessed: totalRecords,
        totalParsed: allParsed.length,
        totalSkipped: allSkipped.length,
        batchesProcessed: computedTotalBatches,
      });
      setCurrentStep('results');
    } catch (err: unknown) {
      console.error('Import processing error:', err);
      const message = err instanceof Error ? err.message : 'An error occurred during AI mapping.';
      setErrorMessage(message);
      setCurrentStep('preview');
    }
  };

  const handleExportCSV = () => {
    if (importedRecords.length === 0) return;

    // Map records back to a flat CSV string
    const csvHeaders = [
      'created_at',
      'name',
      'email',
      'country_code',
      'mobile_without_country_code',
      'company',
      'city',
      'state',
      'country',
      'lead_owner',
      'crm_status',
      'crm_note',
      'data_source',
      'possession_time',
      'description',
    ];

    const csvRows = [
      csvHeaders.join(','),
      ...importedRecords.map((r) =>
        csvHeaders
          .map((header) => {
            const val = r[header as keyof CRMRecord] || '';
            // Escape double quotes and enclose values containing commas
            const escaped = String(val).replace(/"/g, '""');
            return escaped.includes(',') || escaped.includes('\n') || escaped.includes('"')
              ? `"${escaped}"`
              : escaped;
          })
          .join(',')
      ),
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `groweasy_imported_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStepClass = (step: Step) => {
    const stepsOrder: Step[] = ['upload', 'preview', 'processing', 'results'];
    const currentIndex = stepsOrder.indexOf(currentStep);
    const stepIndex = stepsOrder.indexOf(step);

    if (currentIndex === stepIndex) return 'active';
    if (currentIndex > stepIndex) return 'completed';
    return 'upcoming';
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Sticky Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          height: '64px',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'rgba(10, 10, 15, 0.75)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={resetState}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            GrowEasy
          </span>
        </div>
        <span className="badge badge-info" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          AI CSV Importer
        </span>
      </header>

      {/* Main Container */}
      <main className="container" style={{ flex: 1, padding: '40px 24px 60px' }}>
        
        {/* Responsive Stepper */}
        <div 
          style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            position: 'relative', 
            maxWidth: '640px', 
            margin: '0 auto 48px',
          }}
        >
          {/* Connector Line */}
          <div 
            style={{ 
              position: 'absolute', 
              top: '16px', 
              left: '20px', 
              right: '20px', 
              height: '2px', 
              background: 'var(--border-subtle)',
              zIndex: -1,
            }} 
          />

          {/* Steps */}
          {(['upload', 'preview', 'processing', 'results'] as Step[]).map((step, idx) => {
            const status = getStepClass(step);
            const label = step.charAt(0).toUpperCase() + step.slice(1);
            
            return (
              <div 
                key={step} 
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  gap: '8px',
                  width: '80px',
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 600,
                    transition: 'all var(--transition-base)',
                    backgroundColor: status === 'active' 
                      ? 'var(--accent-primary)' 
                      : status === 'completed' 
                        ? 'var(--accent-success)' 
                        : 'var(--bg-secondary)',
                    border: status === 'active' 
                      ? '1px solid var(--accent-primary)' 
                      : status === 'completed' 
                        ? '1px solid var(--accent-success)' 
                        : '1px solid var(--border-glass)',
                    color: status === 'active' || status === 'completed'
                      ? '#ffffff'
                      : 'var(--text-secondary)',
                    boxShadow: status === 'active'
                      ? 'var(--shadow-glow-indigo)'
                      : status === 'completed'
                        ? 'var(--shadow-glow-emerald)'
                        : 'none',
                  }}
                >
                  {status === 'completed' ? '✓' : idx + 1}
                </div>
                <span 
                  style={{ 
                    fontSize: '11px', 
                    fontWeight: status === 'active' ? 600 : 500,
                    color: status === 'active' 
                      ? 'var(--text-primary)' 
                      : 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Global Error Banner */}
        {errorMessage && (
          <div 
            className="glass-card" 
            style={{ 
              borderColor: 'var(--accent-error)', 
              background: 'var(--accent-error-glow)', 
              marginBottom: '24px',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '20px' }}>⚠️</span>
              <p style={{ fontSize: '14px', color: 'var(--accent-error)', fontWeight: 500 }}>{errorMessage}</p>
            </div>
            <button className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => setErrorMessage(null)}>
              Dismiss
            </button>
          </div>
        )}

        {/* Wizard Steps Content */}
        
        {/* STEP 1: UPLOAD */}
        {currentStep === 'upload' && (
          <div style={{ maxWidth: '640px', margin: '0 auto' }}>
            <DropZone
              onParsed={(data, file) => {
                handleParsedData(data, file.name, file.size);
              }}
              onError={(msg) => setErrorMessage(msg)}
            />
          </div>
        )}

        {/* STEP 2: PREVIEW */}
        {currentStep === 'preview' && (
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 600 }}>File Preview</h2>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                  📄 {fileName} ({fileSizeStr}) • {records.length} records found
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn btn-ghost" onClick={resetState}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleImportConfirmation}>
                  Confirm Import
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </button>
              </div>
            </div>

            <PreviewTable columns={columns} records={records} />
          </div>
        )}

        {/* STEP 3: PROCESSING */}
        {currentStep === 'processing' && (
          <div className="glass-card" style={{ maxWidth: '600px', margin: '40px auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '32px', padding: '40px 32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', textAlign: 'center' }}>
              <div 
                style={{ 
                  width: '64px', 
                  height: '64px', 
                  borderRadius: '50%', 
                  background: 'var(--accent-primary-glow)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  animation: 'pulse-glow 2s infinite ease-in-out',
                }}
              >
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
              </div>
              <h2 style={{ fontSize: '22px', fontWeight: 600 }}>AI is analyzing your data...</h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', maxWidth: '400px' }}>
                Mapping columns to GrowEasy CRM fields using Gemini 2.0 Flash in batches.
              </p>
            </div>

            <ProgressBar
              progress={progress}
              label="Mapping Lead Information"
              subLabel={`Processing batch ${currentBatch} of ${totalBatches}...`}
            />

            <div style={{ display: 'flex', gap: '24px', width: '100%', justifyContent: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Spinner />
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Hold tight, this may take a moment</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: RESULTS */}
        {currentStep === 'results' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeInUp var(--transition-base) forwards' }}>
            <StatsPanel stats={importStats} />

            <div 
              className="glass-card" 
              style={{ 
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
              }}
            >
              {/* Tab Header & Action Bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div 
                  style={{ 
                    display: 'flex', 
                    background: 'var(--bg-secondary)', 
                    padding: '4px', 
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--border-glass)',
                  }}
                >
                  <button
                    className={`btn ${activeResultTab === 'imported' ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ padding: '8px 16px', fontSize: '13px', height: '36px' }}
                    onClick={() => setActiveResultTab('imported')}
                  >
                    Imported Records ({importedRecords.length})
                  </button>
                  <button
                    className={`btn ${activeResultTab === 'skipped' ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ padding: '8px 16px', fontSize: '13px', height: '36px', border: 'none' }}
                    onClick={() => setActiveResultTab('skipped')}
                  >
                    Skipped Records ({skippedRecords.length})
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn btn-ghost" onClick={resetState}>
                    Import Another File
                  </button>
                  {importedRecords.length > 0 && (
                    <button className="btn btn-primary" onClick={handleExportCSV}>
                      Export Mapped CSV
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Active Tab View */}
              {activeResultTab === 'imported' ? (
                importedRecords.length > 0 ? (
                  <ResultsTable records={importedRecords} />
                ) : (
                  <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
                    No records were successfully mapped. Check the skipped records tab.
                  </div>
                )
              ) : (
                <SkippedPanel records={skippedRecords} />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Simple Footer */}
      <footer 
        style={{ 
          height: '60px', 
          borderTop: '1px solid var(--border-subtle)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          fontSize: '12px', 
          color: 'var(--text-tertiary)',
          background: 'var(--bg-primary)',
        }}
      >
        <span>&copy; {new Date().getFullYear()} GrowEasy. All rights reserved.</span>
      </footer>
    </div>
  );
}

