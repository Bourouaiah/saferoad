import { UserRole } from "@prisma/client";

export type Role = UserRole;

export const DriverRoles: Role[] = [UserRole.DRIVER];
export const AdminRoles: Role[] = [UserRole.ADMIN, UserRole.SUPER_ADMIN];

export function isAdminRole(role: Role | undefined | null) {
  return role === UserRole.ADMIN || role === UserRole.SUPER_ADMIN;
}

export function isSuperAdminRole(role: Role | undefined | null) {
  return role === UserRole.SUPER_ADMIN;
}

