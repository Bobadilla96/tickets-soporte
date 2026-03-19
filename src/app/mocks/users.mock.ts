import { User } from '../core/models/user.model';

export const MOCK_USERS: User[] = [
  { id: 1, email: 'admin@demo.com', password: 'admin123', name: 'Admin Principal', role: 'admin' },
  { id: 2, email: 'agente@demo.com', password: 'agente123', name: 'Maria Agente', role: 'agente' },
  { id: 3, email: 'agente2@demo.com', password: 'agente123', name: 'Pedro Soporte', role: 'agente' },
  { id: 4, email: 'user@demo.com', password: 'user123', name: 'Juan Usuario', role: 'usuario' },
  { id: 5, email: 'user2@demo.com', password: 'user123', name: 'Laura Cliente', role: 'usuario' }
];
