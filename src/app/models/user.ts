export type UserRole = 'Admin' | 'User';

export interface User {
  id: number;
  name: string;
  fullName: string;
  role: UserRole;
}
