export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  userId: number;
  username: string;
  accessToken: string;
  refreshToken: string;
}

export const UserRole = { Admin: 1, Moderator: 2, User: 3 } as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  createdAt: string;
}
