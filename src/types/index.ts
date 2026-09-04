export type Coordinates = [
  longitude: number,
  latitude: number
];

export enum HeritageCategory {
  Monument = 'Monument',
  SacredGrove = 'Sacred Grove',
  FolkloreSite = 'Folklore Site',
  AncientRuins = 'Ancient Ruins',
  TraditionalCraftHub = 'Traditional Craft Hub',
}

/**
 * Heritage verification journey.
 *
 * community-reported
 *      ↓
 * community-corroborated
 *      ↓
 * evidence-supported
 *      ↓
 * authority-verified
 */
export type VerificationStatus =
  | 'community-reported'
  | 'community-corroborated'
  | 'evidence-supported'
  | 'authority-verified';

export const VERIFICATION_STATUS_LABELS: Record<
  VerificationStatus,
  string
> = {
  'community-reported': 'Community Reported',
  'community-corroborated': 'Community Corroborated',
  'evidence-supported': 'Evidence Supported',
  'authority-verified': 'Authority Verified',
};

export const VERIFICATION_STATUS_COLORS: Record<
  VerificationStatus,
  string
> = {
  'community-reported': '#eab308',
  'community-corroborated': '#f97316',
  'evidence-supported': '#3b82f6',
  'authority-verified': '#22c55e',
};

export interface HeritageSite {
  id: string;
  name: string;
  coordinates: Coordinates;
  description: string;
  category: HeritageCategory;

  zoomLevel: number;
  pitch: number;
  bearing: number;

  verificationStatus?: VerificationStatus;
  lastUpdated?: string;

  /**
   * Permanent Cloudinary image URLs.
   */
  images?: string[];

  historicalInformation?: string;

  locationVerified?: boolean;
  verifiedCoordinates?: Coordinates;

  oralStories?: {
    audioUrl: string;
    language: string;
  }[];

  documentedAt?: string;
  documentedBy?: string;
}

export interface HeritageLead {
  id: string;
  name: string;
  approximateLocation: Coordinates;
  villageOrArea: string;
  category: HeritageCategory;
  description: string;
  submittedBy: string;
  submittedAt: string;

  status:
    | 'needs-documentation'
    | 'claimed'
    | 'documented'
    | 'verified';

  assignedContributor?: string;

  historicalInformation?: string;

  locationVerified?: boolean;

  verifiedCoordinates?: Coordinates;

  /**
   * Permanent Cloudinary image URLs.
   *
   * These are NOT local filenames.
   */
  photos?: string[];

  oralStories?: {
    audioUrl: string;
    language: string;
  }[];

  documentedAt?: string;

  documentedBy?: string;

  storytellerName?: string;

  language?: string;

  supportingEvidence?: string;
}

export enum IssueType {
  Damage = 'Damage',
  Cleanliness = 'Cleanliness',
  Infrastructure = 'Infrastructure',
  Accessibility = 'Accessibility',
}

export interface ConditionReport {
  id: string;
  siteId: string;
  issueType: IssueType;

  /**
   * Permanent Cloudinary URL.
   */
  photoUrl: string;

  verified: boolean;
  resolved: boolean;
  description: string;

  createdAt?: string;
}