export interface AuditEvent {
  id: number;
  actorName: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  details: string | null;
  createdAt: string;
}
