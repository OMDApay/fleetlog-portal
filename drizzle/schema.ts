import { double, int, mysqlEnum, mysqlTable, text, timestamp, tinyint, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const companies = mysqlTable("companies", {
  id: int("id").autoincrement().primaryKey(),
  companyId: varchar("companyId", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 180 }).notNull(),
  apiBearerToken: varchar("apiBearerToken", { length: 255 }).notNull().unique(),
  isActive: tinyint("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const projectSites = mysqlTable("project_sites", {
  id: int("id").autoincrement().primaryKey(),
  siteId: varchar("siteId", { length: 64 }).notNull().unique(),
  companyId: varchar("companyId", { length: 64 }).notNull(),
  siteName: varchar("siteName", { length: 180 }).notNull(),
  latitude: double("latitude").notNull(),
  longitude: double("longitude").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const shifts = mysqlTable("shifts", {
  id: int("id").autoincrement().primaryKey(),
  shiftId: varchar("shiftId", { length: 128 }).notNull(),
  companyId: varchar("companyId", { length: 64 }).notNull(),
  missionStatus: mysqlEnum("missionStatus", ["ongoing", "completed"]).default("ongoing").notNull(),
  driverName: varchar("driverName", { length: 180 }).notNull(),
  vehiclePlate: varchar("vehiclePlate", { length: 80 }).notNull(),
  payload: text("payload").notNull(),
  lastLatitude: double("lastLatitude"),
  lastLongitude: double("lastLongitude"),
  arrivalAt: timestamp("arrivalAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Company = typeof companies.$inferSelect;
export type ProjectSite = typeof projectSites.$inferSelect;
export type Shift = typeof shifts.$inferSelect;
