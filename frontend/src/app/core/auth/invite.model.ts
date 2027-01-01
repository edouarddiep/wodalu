import { Role } from './auth.model';

export interface CreateInviteRequest {
  expiresInHours: number;
  maxUses: number;
  role: Role;
}

export interface Invite {
  id: number;
  code: string | null;
  expiresAt: string;
  maxUses: number;
  uses: number;
  role: Role;
}
