export interface CitizenProfile {
  age: number;
  gender: string; // "Female" | "Male" | "Other"
  occupation: string;
  annualIncome: number; // in INR
  landOwnership: number; // in hectares (0 if none)
  background: string; // e.g., "General", "OBC", "SC/ST", "Minority"
  state: string; // State of Residence (e.g. "Telangana", "Andhra Pradesh", "Maharashtra", etc.)
  isConstructionWorker: boolean;
  registrationYears: number; // years registered as construction worker
  ownsPuccaHouse: boolean;
  hasBusinessIdea: boolean;
}

export interface SchemeQuery {
  ageRange?: string;
  category?: string;
  isEligibleOnly?: boolean;
}

export interface Scheme {
  id: string;
  name: string;
  category: string;
  criteriaDescription: string;
  detailedCriteria: {
    ageMin?: number;
    ageMax?: number;
    requiredGender?: string;
    allowedOccupations?: string[];
    incomeMax?: number;
    maxLandLevel?: number; // up to X hectares, 0 means must not own if not farmer
    isConstructionWorkerRequired?: boolean;
    minRegistrationYears?: number;
    mustNotOwnPuccaHouse?: boolean;
    mustBeAdultEntrepreneur?: boolean;
    requiredBackgrounds?: string[];
    allowedStates?: string[];
  };
  benefit: string;
  requiredDocuments: string[];
  nextSteps: string[];
}

export interface MatchResult {
  schemeId: string;
  schemeName: string;
  category: string;
  eligible: boolean;
  status: "Eligible" | "Ineligible" | "Borderline";
  notes: string;
  benefit: string;
  requiredDocuments: string[];
  nextSteps: string[];
}

export interface SchemeAnalysisReport {
  profileAnalyzed: CitizenProfile;
  matchResults: MatchResult[];
  markdownReport: string;
}
