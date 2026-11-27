export interface ActiveProceeding {
  id: string;
  signature?: string | null;
  status: number;
  statusLabel?: string;
}

export interface ProceedingUpdate {
  id: string;
  signature: string;
  status: number;
  statusLabel: string;
  editDate: string;
}
