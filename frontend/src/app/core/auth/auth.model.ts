export type Role = 'ADMIN' | 'COACH' | 'MEMBER';
export type Sex = 'M' | 'F';
export type Unit = 'KG' | 'LB';

export interface UserSummary {
  id: number;
  email: string;
  displayName: string;
  role: Role;
  sex: Sex | null;
  unit: Unit;
  phone: string | null;
  avatarUrl: string | null;
}

export interface TokenPairResponse {
  accessToken: string;
  refreshToken: string;
  user: UserSummary;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  displayName: string;
  inviteCode: string;
}
