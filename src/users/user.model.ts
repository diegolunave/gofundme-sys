import { z } from 'zod';

/** Roles permitidos para las cuentas del sistema. */
export const UserRole = z.enum(['user', 'admin']);
export type UserRole = z.infer<typeof UserRole>;

/** Estados permitidos para las cuentas. */
export const UserStatus = z.enum(['active', 'suspended']);
export type UserStatus = z.infer<typeof UserStatus>;

/** Representación de un usuario almacenado en PostgreSQL. */
export type User = {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
};