export interface CRMRecord {
  created_at: string;           // ISO date string, parseable by new Date()
  name: string;                 // Full name
  email: string;                // Primary email
  country_code: string;         // e.g., "+91"
  mobile_without_country_code: string;  // Just digits
  company: string;
  city: string;
  state: string;
  country: string;
  lead_owner: string;
  crm_status: "GOOD_LEAD_FOLLOW_UP" | "DID_NOT_CONNECT" | "BAD_LEAD" | "SALE_DONE" | "";
  crm_note: string;
  data_source: "leads_on_demand" | "meridian_tower" | "eden_park" | "varah_swamy" | "sarjapur_plots" | "";
  possession_time: string;
  description: string;
}

export interface SkippedRecord {
  originalIndex: number;
  originalData: Record<string, string>;
  reason: string;
}

export interface ProcessResponse {
  success: boolean;
  data: {
    parsed: CRMRecord[];
    skipped: SkippedRecord[];
    stats: {
      totalProcessed: number;
      totalParsed: number;
      totalSkipped: number;
      batchesProcessed: number;
    };
  };
}
