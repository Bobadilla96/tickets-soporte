export type UserRole = 'usuario' | 'agente' | 'admin';

export interface User {
  id: number;
  email: string;
  password: string;
  name: string;
  role: UserRole;
}

export type PublicUser = Omit<User, 'password'>;
