export type UserRole = 'member' | 'technician' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}