import { Role } from '../auth/auth.model';

export interface Member {
  id: number;
  email: string;
  displayName: string;
  role: Role;
  active: boolean;
}
