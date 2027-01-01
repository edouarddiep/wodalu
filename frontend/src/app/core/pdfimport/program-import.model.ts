import { SaveBlockRequest } from '../program/save-program-day-request.model';

export interface ImportDraftDay {
  date: string;
  coachNote: string | null;
  blocks: SaveBlockRequest[];
}

export interface ProgramImport {
  id: number;
  status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED';
  days: ImportDraftDay[];
  updatedAt: string;
}

export interface PublishImportResult {
  published: boolean;
  requiresConfirmation: boolean;
  blockedDates: string[];
  replacingDates: string[];
}
