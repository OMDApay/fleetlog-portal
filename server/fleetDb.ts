import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { companies, projectSites, shifts } from "../drizzle/schema";
import { getDb } from "./db";

export async function getCompanyByBearerToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(companies).where(and(eq(companies.apiBearerToken, token), eq(companies.isActive, 1))).limit(1);
  return rows[0];
}

export async function listProjectSites(companyId?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return companyId ? db.select().from(projectSites).where(eq(projectSites.companyId, companyId)) : db.select().from(projectSites);
}

export async function createProjectSite(input: { companyId: string; siteName: string; latitude: number; longitude: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const siteId = `site-${nanoid(12)}`;
  await db.insert(projectSites).values({ ...input, siteId });
  return (await db.select().from(projectSites).where(eq(projectSites.siteId, siteId)).limit(1))[0];
}

export async function updateProjectSite(siteId: string, input: Partial<{ siteName: string; latitude: number; longitude: number }>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(projectSites).set(input).where(eq(projectSites.siteId, siteId));
  return (await db.select().from(projectSites).where(eq(projectSites.siteId, siteId)).limit(1))[0];
}

export async function deleteProjectSite(siteId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.delete(projectSites).where(eq(projectSites.siteId, siteId));
}

export async function upsertShift(input: {
  shiftId: string; companyId: string; missionStatus: "ongoing" | "completed"; driverName: string; vehiclePlate: string;
  payload: string; lastLatitude?: number; lastLongitude?: number; arrivalAt?: Date; completedAt?: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const current = await db.select().from(shifts).where(and(eq(shifts.shiftId, input.shiftId), eq(shifts.companyId, input.companyId))).limit(1);
  if (current[0]) {
    await db.update(shifts).set(input).where(eq(shifts.id, current[0].id));
    return (await db.select().from(shifts).where(eq(shifts.id, current[0].id)).limit(1))[0];
  }
  await db.insert(shifts).values(input);
  return (await db.select().from(shifts).where(and(eq(shifts.shiftId, input.shiftId), eq(shifts.companyId, input.companyId))).orderBy(desc(shifts.id)).limit(1))[0];
}
