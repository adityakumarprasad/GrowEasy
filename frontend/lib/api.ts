import { ProcessResponse } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function uploadCSVFile(file: File): Promise<{
  success: boolean;
  data?: {
    columns: string[];
    records: Record<string, string>[];
    totalRows: number;
  };
  error?: string;
}> {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/api/import/upload`, {
      method: 'POST',
      body: formData,
    });

    const json = await response.json();
    if (!response.ok || !json.success) {
      throw new Error(json.error?.message || 'Failed to upload CSV file.');
    }

    return {
      success: true,
      data: json.data,
    };
  } catch (error: unknown) {
    console.error('uploadCSVFile API error:', error);
    const message = error instanceof Error ? error.message : 'Network error occurred.';
    return {
      success: false,
      error: message,
    };
  }
}

export async function processCSVRecords(
  columns: string[],
  records: Record<string, string>[]
): Promise<ProcessResponse> {
  const response = await fetch(`${API_BASE_URL}/api/import/process`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ columns, records }),
  });

  const json = await response.json();
  if (!response.ok || !json.success) {
    throw new Error(json.error?.message || 'Failed to process CRM records.');
  }

  return json;
}
