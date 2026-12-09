// ============================================================
// Operasi User & RBAC — PostgreSQL via Prisma jika DATABASE_URL diatur,
// fallback ke memori server (src/lib/auth.ts) jika belum ada database.
// Terpisah dari auth.ts agar middleware Edge tidak mengimpor @prisma/client.
// ============================================================

import {
  DEFAULT_USERS,
  changePassword as memChangePassword,
  createUserAccount as memCreateUserAccount,
  deleteUserAccount as memDeleteUserAccount,
  listUsers as memListUsers,
  sha256Hex,
  timingSafeEqual,
  updateUserAccess as memUpdateUserAccess,
  verifyCredentials as memVerifyCredentials,
} from "@/lib/auth";
import { hasDatabaseUrl, prisma } from "@/lib/prisma";
import type { Role, SessionUser } from "@/lib/roles";

async function ensureSeededUsers() {
  const count = await prisma.user.count();
  if (count >= DEFAULT_USERS.length) return;
  await prisma.user.createMany({
    data: DEFAULT_USERS.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      division: u.division,
      passwordHash: u.passwordHash,
    })),
    skipDuplicates: true,
  });
}

function toSession(u: {
  id: string;
  name: string;
  email: string;
  role: string;
  division: string;
}): SessionUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role as Role,
    division: u.division,
  };
}

export async function verifyCredentialsDb(
  email: string,
  password: string
): Promise<SessionUser | null> {
  if (!hasDatabaseUrl) return memVerifyCredentials(email, password);
  await ensureSeededUsers();
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  const hash = await sha256Hex(password);
  if (!user || !timingSafeEqual(hash, user.passwordHash)) return null;
  return toSession(user);
}

export async function listUsersDb(): Promise<SessionUser[]> {
  if (!hasDatabaseUrl) return memListUsers();
  await ensureSeededUsers();
  const rows = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
  return rows.map(toSession);
}

export async function changePasswordDb(
  userId: string,
  email: string,
  currentPassword: string,
  newPassword: string
): Promise<boolean> {
  if (!hasDatabaseUrl) return memChangePassword(userId, email, currentPassword, newPassword);
  const verified = await verifyCredentialsDb(email, currentPassword);
  if (!verified || verified.id !== userId) return false;
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await sha256Hex(newPassword) },
  });
  return true;
}

export async function updateUserAccessDb(
  userId: string,
  role: Role,
  division: string
): Promise<{ ok: true; user: SessionUser } | { ok: false; message: string }> {
  if (!hasDatabaseUrl) return memUpdateUserAccess(userId, role, division);
  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) return { ok: false, message: "Pengguna tidak ditemukan." };
  if (target.role === "super_admin" && role !== "super_admin") {
    const adminCount = await prisma.user.count({ where: { role: "super_admin" } });
    if (adminCount <= 1) {
      return { ok: false, message: "Minimal harus ada satu Super Admin aktif." };
    }
  }
  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      role,
      division: role === "super_admin" ? "Semua Divisi" : division,
    },
  });
  return { ok: true, user: toSession(updated) };
}

export async function createUserAccountDb(input: {
  name: string;
  email: string;
  role: Role;
  division: string;
  password: string;
}): Promise<{ ok: true; user: SessionUser } | { ok: false; message: string }> {
  if (!hasDatabaseUrl) return memCreateUserAccount(input);
  const normalizedEmail = input.email.trim().toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (exists) {
    return { ok: false, message: `Email ${normalizedEmail} sudah terdaftar.` };
  }
  const created = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email: normalizedEmail,
      role: input.role,
      division: input.role === "super_admin" ? "Semua Divisi" : input.division,
      passwordHash: await sha256Hex(input.password),
    },
  });
  return { ok: true, user: toSession(created) };
}

export async function deleteUserAccountDb(
  userId: string,
  actorId: string
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!hasDatabaseUrl) return memDeleteUserAccount(userId, actorId);
  if (userId === actorId) {
    return { ok: false, message: "Tidak dapat menghapus akun yang sedang aktif digunakan." };
  }
  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) return { ok: false, message: "Pengguna tidak ditemukan." };
  if (target.role === "super_admin") {
    const adminCount = await prisma.user.count({ where: { role: "super_admin" } });
    if (adminCount <= 1) {
      return { ok: false, message: "Minimal harus ada satu Super Admin aktif." };
    }
  }
  await prisma.user.delete({ where: { id: userId } });
  return { ok: true };
}
