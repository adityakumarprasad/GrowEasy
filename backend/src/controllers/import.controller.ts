import { Request, Response } from 'express';
import { parse } from 'csv-parse/sync';
import { BatchService } from '../services/batch.service.js';

export class ImportController {
  private batchService: BatchService;

  constructor() {
    this.batchService = new BatchService();
  }

  upload = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({
          success: false,
          error: { message: 'No CSV file uploaded.', code: 'INVALID_FILE' },
        });
        return;
      }

      const fileBuffer = req.file.buffer.toString('utf-8');
      
      let records: any[] = [];
      try {
        records = parse(fileBuffer, {
          columns: true, // Auto-detect column headers from first line
          skip_empty_lines: true,
          trim: true,
        });
      } catch (err: any) {
        res.status(400).json({
          success: false,
          error: { message: `Failed to parse CSV file: ${err.message}`, code: 'PARSE_ERROR' },
        });
        return;
      }

      if (records.length === 0) {
        res.status(400).json({
          success: false,
          error: { message: 'The uploaded CSV file is empty.', code: 'PARSE_ERROR' },
        });
        return;
      }

      // Extract all unique column names
      const columns = Object.keys(records[0] || {});

      res.status(200).json({
        success: true,
        data: {
          columns,
          records,
          totalRows: records.length,
        },
      });
    } catch (error: any) {
      console.error('Error during upload action:', error);
      res.status(500).json({
        success: false,
        error: { message: 'Internal server error during upload.', code: 'SERVER_ERROR' },
      });
    }
  };

  process = async (req: Request, res: Response): Promise<void> => {
    try {
      const { records, columns } = req.body;

      if (!records || !Array.isArray(records) || !columns || !Array.isArray(columns)) {
        res.status(400).json({
          success: false,
          error: { message: 'Missing or invalid "records" or "columns" in request body.', code: 'VALIDATION_ERROR' },
        });
        return;
      }

      // Execute AI batch processing
      const result = await this.batchService.processAll(columns, records);

      const totalProcessed = records.length;
      const totalParsed = result.parsed.length;
      const totalSkipped = result.skipped.length;
      const batchSize = parseInt(process.env.BATCH_SIZE || '20', 10);
      const batchesProcessed = Math.ceil(totalProcessed / batchSize);

      res.status(200).json({
        success: true,
        data: {
          parsed: result.parsed,
          skipped: result.skipped,
          stats: {
            totalProcessed,
            totalParsed,
            totalSkipped,
            batchesProcessed,
          },
        },
      });
    } catch (error: any) {
      console.error('Error during process action:', error);
      res.status(500).json({
        success: false,
        error: { message: `AI processing failed: ${error.message}`, code: 'AI_PROCESSING_ERROR' },
      });
    }
  };
}
