import { ScoreType } from '../catalogue/catalogue.model';
import { BlockFormat, BlockType } from '../program/program.model';

export interface PdfImportStatus {
  enabled: boolean;
}

export interface ImportedSet {
  setNumber: number;
  reps: number;
  percent1rm: number | null;
}

export interface ImportedItem {
  movementId: number | null;
  movementName: string | null;
  movementNameRaw: string | null;
  reps: number | null;
  rxLoadA: number | null;
  rxLoadB: number | null;
  prescribedSets: ImportedSet[];
}

export interface ImportedBlock {
  type: BlockType | null;
  title: string;
  description: string | null;
  format: BlockFormat | null;
  scoreType: ScoreType | null;
  timeCapSeconds: number | null;
  benchmarkId: number | null;
  benchmarkName: string | null;
  items: ImportedItem[];
  sourceText: string | null;
  page: number | null;
  ambiguities: string[];
}

export interface ImportedDay {
  date: string | null;
  blocks: ImportedBlock[];
}

export interface PdfImportPreview {
  days: ImportedDay[];
}
