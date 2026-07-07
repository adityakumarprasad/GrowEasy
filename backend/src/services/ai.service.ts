import { GoogleGenerativeAI } from '@google/generative-ai';
import { CRMRecord } from '../types/crm.types.js';

const SYSTEM_PROMPT = `You are a CRM data extraction specialist. Your ONLY job is to analyze raw CSV records with UNKNOWN column structures and map them into the GrowEasy CRM schema. You handle messy, inconsistent, ambiguous real-world data from diverse sources like Facebook Lead Ads, Google Ads, real estate CRMs, manual spreadsheets, marketing tools, and sales reports.

You are BRILLIANT at understanding context clues to determine what each column represents, even when column names are abbreviated, misspelled, in different languages, or completely unconventional.

IMPORTANT: You must ALWAYS respond with valid JSON and nothing else. No markdown, no explanations, no code fences.`;

function buildExtractionPrompt(
  columns: string[],
  records: Record<string, string>[]
): string {
  const currentTimestamp = new Date().toISOString();
  return `
TASK: Map the following CSV records into GrowEasy CRM format.

INPUT COLUMNS DETECTED: [${columns.map(c => `"${c}"`).join(', ')}]

RECORDS TO PROCESS:
${JSON.stringify(records, null, 2)}

TARGET CRM SCHEMA — extract these fields for EACH record:
| Field | Type | Description | Rules |
|-------|------|-------------|-------|
| created_at | string | Lead creation date/time | Must be parseable by JavaScript new Date(). Use ISO 8601 format: "YYYY-MM-DDTHH:mm:ss". If no date exists in the data, use the current timestamp: "${currentTimestamp}" |
| name | string | Full name of the lead | Combine first_name + last_name if separate. Capitalize properly. |
| email | string | Primary email address | Use the FIRST email found. Must be a valid email format. |
| country_code | string | Phone country code | Format: "+XX" (e.g., "+91", "+1"). Infer from country if not explicit. Default to "+91" for Indian data. |
| mobile_without_country_code | string | Mobile number digits only | Strip country code, spaces, dashes, parentheses. Use FIRST number found. Digits only. |
| company | string | Company or organization name | — |
| city | string | City name | — |
| state | string | State or province | — |
| country | string | Country name | Full country name, not code. |
| lead_owner | string | Owner/assignee email or name | — |
| crm_status | enum | Lead status | MUST be exactly one of: "GOOD_LEAD_FOLLOW_UP", "DID_NOT_CONNECT", "BAD_LEAD", "SALE_DONE". Map intelligently: "hot lead"/"interested"/"qualified" -> GOOD_LEAD_FOLLOW_UP. "no answer"/"not reachable"/"voicemail" -> DID_NOT_CONNECT. "not interested"/"junk"/"spam"/"invalid" -> BAD_LEAD. "converted"/"won"/"closed"/"purchased"/"sold" -> SALE_DONE. If unclear, use "GOOD_LEAD_FOLLOW_UP" as default. Leave EMPTY string "" only if absolutely no status indicator exists. |
| crm_note | string | Notes and overflow data | Append: extra emails, extra phone numbers, remarks, follow-up notes, comments, any useful info that doesn't fit other fields. Format overflow as: "Additional Email: x@y.com | Additional Phone: 1234567890 | Note: original remark" |
| data_source | enum | Lead data source | MUST be exactly one of: "leads_on_demand", "meridian_tower", "eden_park", "varah_swamy", "sarjapur_plots". ONLY use these if the source data EXPLICITLY mentions one of these project/campaign names. Otherwise, leave as EMPTY string "". Do NOT guess. |
| possession_time | string | Property possession timeline | e.g., "Immediate", "6 months", "1 year". Only fill if data contains possession/handover/delivery info. |
| description | string | Additional description | Any remaining useful context not captured elsewhere. |

CRITICAL RULES:
1. SKIP LOGIC: If a record has NEITHER a valid email NOR a valid mobile number, mark it with "_skip": true and "_skip_reason": "No email or mobile number found".
2. MULTIPLE CONTACTS: If multiple emails exist -> use first as "email", append rest to "crm_note" as "Additional Email: ...". Same for phone numbers.
3. INTELLIGENT MAPPING: Column names may be anything. Use semantic understanding:
   - "Phone", "Mobile", "Cell", "Tel", "Contact Number", "WhatsApp" -> mobile number
   - "Mail", "E-mail", "Email Address", "Email ID" -> email
   - "Full Name", "Customer Name", "Lead Name", "First Name" + "Last Name" -> name
   - "Organisation", "Company Name", "Firm", "Business" -> company
   - "Location", "Town" -> city
   - "Province", "Region" -> state
   - "Status", "Lead Status", "Stage", "Pipeline Stage", "Disposition" -> crm_status
   - "Source", "Channel", "Medium", "Campaign", "UTM Source" -> data_source (only if matches allowed values)
   - "Notes", "Comments", "Remarks", "Feedback", "Description" -> crm_note or description
   - "Date", "Created", "Timestamp", "Submitted At", "Entry Date" -> created_at
   - "Assigned To", "Agent", "Sales Rep", "Owner" -> lead_owner
4. EMPTY FIELDS: Use empty string "" for any field you cannot confidently extract. NEVER make up data.
5. NO LINE BREAKS: Ensure no field value contains actual line breaks. Replace any newlines with " | " (pipe separator).
6. CLEAN DATA: Trim whitespace from all values. Remove surrounding quotes.

RESPONSE FORMAT:
Return a JSON object with exactly this structure:
{
  "records": [
    {
      "created_at": "...",
      "name": "...",
      "email": "...",
      "country_code": "...",
      "mobile_without_country_code": "...",
      "company": "...",
      "city": "...",
      "state": "...",
      "country": "...",
      "lead_owner": "...",
      "crm_status": "...",
      "crm_note": "...",
      "data_source": "...",
      "possession_time": "...",
      "description": "...",
      "_skip": false
    }
  ]
}

For skipped records, include:
{
  "_skip": true,
  "_skip_reason": "reason here",
  ...all other fields as empty strings...
}

RESPOND WITH ONLY THE JSON OBJECT. NO OTHER TEXT.`;
}

export class AIService {
  private model: any;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_api_key_here') {
      console.warn("WARNING: GEMINI_API_KEY is not configured or using default placeholder.");
    }
    const genAI = new GoogleGenerativeAI(apiKey || 'dummy-key');
    this.model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.1,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
      },
      systemInstruction: SYSTEM_PROMPT,
    });
  }

  async extractBatch(
    columns: string[],
    records: Record<string, string>[]
  ): Promise<{ records: (CRMRecord & { _skip?: boolean; _skip_reason?: string })[] }> {
    const prompt = buildExtractionPrompt(columns, records);
    const result = await this.model.generateContent(prompt);
    const text = result.response.text();

    const cleaned = text
      .replace(/^```json?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    return JSON.parse(cleaned);
  }
}
