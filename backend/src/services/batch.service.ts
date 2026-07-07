import { AIService } from './ai.service.js';
import { CRMRecord, SkippedRecord } from '../types/crm.types.js';

interface BatchProgressUpdate {
  currentBatch: number;
  totalBatches: number;
  parsedSoFar: number;
  skippedSoFar: number;
}

export class BatchService {
  private aiService: AIService;

  constructor() {
    this.aiService = new AIService();
  }

  private sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async processAll(
    columns: string[],
    records: Record<string, string>[],
    onProgressUpdate?: (update: BatchProgressUpdate) => void
  ): Promise<{ parsed: CRMRecord[]; skipped: SkippedRecord[] }> {
    const batchSize = parseInt(process.env.BATCH_SIZE || '20', 10);
    const maxRetries = parseInt(process.env.MAX_RETRIES || '3', 10);

    const parsed: CRMRecord[] = [];
    const skipped: SkippedRecord[] = [];

    const totalRecords = records.length;
    const totalBatches = Math.ceil(totalRecords / batchSize);

    for (let i = 0; i < totalRecords; i += batchSize) {
      const currentBatchNum = Math.floor(i / batchSize) + 1;
      const batchSlice = records.slice(i, i + batchSize);

      console.log(`Processing batch ${currentBatchNum}/${totalBatches} with ${batchSlice.length} records...`);

      let attempts = 0;
      let success = false;
      let batchResults: any = null;

      while (attempts < maxRetries && !success) {
        try {
          attempts++;
          batchResults = await this.aiService.extractBatch(columns, batchSlice);
          if (batchResults && Array.isArray(batchResults.records)) {
            success = true;
          } else {
            throw new Error('Invalid response structure from AI service');
          }
        } catch (error: any) {
          console.error(`Error processing batch ${currentBatchNum}, attempt ${attempts}/${maxRetries}:`, error.message);
          if (attempts < maxRetries) {
            const backoffMs = Math.pow(2, attempts) * 1000;
            console.log(`Retrying in ${backoffMs / 1000}s...`);
            await this.sleep(backoffMs);
          }
        }
      }

      if (success && batchResults) {
        batchResults.records.forEach((rec: any, index: number) => {
          const originalIndex = i + index;
          const originalData = batchSlice[index] || {};

          if (rec._skip) {
            skipped.push({
              originalIndex,
              originalData,
              reason: rec._skip_reason || 'Marked as skipped by AI',
            });
          } else {
            // Perform basic manual validations
            // Rule 7: Skip if neither email nor mobile is present
            const email = (rec.email || '').trim();
            const mobile = (rec.mobile_without_country_code || '').trim();

            if (!email && !mobile) {
              skipped.push({
                originalIndex,
                originalData,
                reason: 'Skipped: contains neither email nor mobile number (rule validation)',
              });
            } else {
              // Valid CRM record format mapping
              parsed.push({
                created_at: rec.created_at || new Date().toISOString(),
                name: rec.name || '',
                email,
                country_code: rec.country_code || '',
                mobile_without_country_code: mobile,
                company: rec.company || '',
                city: rec.city || '',
                state: rec.state || '',
                country: rec.country || '',
                lead_owner: rec.lead_owner || '',
                crm_status: rec.crm_status || '',
                crm_note: rec.crm_note || '',
                data_source: rec.data_source || '',
                possession_time: rec.possession_time || '',
                description: rec.description || '',
              });
            }
          }
        });
      } else {
        // Entire batch failed after all retries, treat all as skipped
        console.error(`Batch ${currentBatchNum} failed completely after all retries.`);
        batchSlice.forEach((originalData, index) => {
          skipped.push({
            originalIndex: i + index,
            originalData,
            reason: 'AI processing failed for the batch after max retries.',
          });
        });
      }

      if (onProgressUpdate) {
        onProgressUpdate({
          currentBatch: currentBatchNum,
          totalBatches,
          parsedSoFar: parsed.length,
          skippedSoFar: skipped.length,
        });
      }
    }

    return { parsed, skipped };
  }
}
