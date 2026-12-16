import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { sdk } from "./sdk";
import { createProjectSite, deleteProjectSite, getCompanyByBearerToken, listProjectSites, updateProjectSite, upsertShift } from "../fleetDb";
import { serveStatic, setupVite } from "./vite";

const ADMIN_EMAIL = "emadh5156@gmail.com";
const toRad = (value: number) => (value * Math.PI) / 180;

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  return 6371 * 2 * Math.asin(Math.sqrt(
    Math.sin(toRad(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lon2 - lon1) / 2) ** 2,
  ));
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });

  const requirePlatformAdmin = async (req: express.Request, res: express.Response) => {
    try {
      const user = await sdk.authenticateRequest(req);
      if (user.email !== ADMIN_EMAIL) {
        res.status(403).json({ ok: false, error: "Only the platform Admin may manage official project sites" });
        return false;
      }
      return true;
    } catch {
      res.status(401).json({ ok: false, error: "Authenticated Manus session required" });
      return false;
    }
  };

  app.get("/api/project-sites", async (req, res) => {
    try {
      const sites = await listProjectSites(req.header("x-company-id") ?? undefined);
      res.json({ ok: true, projectSites: sites });
    } catch {
      res.status(503).json({ ok: false, error: "Database unavailable" });
    }
  });
  app.post("/api/project-sites", async (req, res) => {
    if (!(await requirePlatformAdmin(req, res))) return;
    const { companyId, siteName, latitude, longitude } = req.body ?? {};
    if (!companyId || !siteName || !Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude))) {
      return res.status(400).json({ ok: false, error: "companyId, siteName, latitude and longitude are required" });
    }
    try {
      const site = await createProjectSite({ companyId, siteName, latitude: Number(latitude), longitude: Number(longitude) });
      res.status(201).json({ ok: true, projectSite: site });
    } catch {
      res.status(503).json({ ok: false, error: "Database unavailable" });
    }
  });
  app.put("/api/project-sites/:siteId", async (req, res) => {
    if (!(await requirePlatformAdmin(req, res))) return;
    try {
      const site = await updateProjectSite(req.params.siteId, {
        siteName: req.body.siteName,
        latitude: req.body.latitude === undefined ? undefined : Number(req.body.latitude),
        longitude: req.body.longitude === undefined ? undefined : Number(req.body.longitude),
      });
      if (!site) return res.status(404).json({ ok: false, error: "Official project site not found" });
      res.json({ ok: true, projectSite: site });
    } catch {
      res.status(503).json({ ok: false, error: "Database unavailable" });
    }
  });
  app.delete("/api/project-sites/:siteId", async (req, res) => {
    if (!(await requirePlatformAdmin(req, res))) return;
    try {
      await deleteProjectSite(req.params.siteId);
      res.json({ ok: true });
    } catch {
      res.status(503).json({ ok: false, error: "Database unavailable" });
    }
  });

  app.post("/api/shifts/sync", async (req, res) => {
    const authorization = req.header("authorization") ?? "";
    if (!authorization.startsWith("Bearer ")) return res.status(401).json({ ok: false, error: "Bearer token required" });
    const token = authorization.slice("Bearer ".length).trim();
    const company = await getCompanyByBearerToken(token);
    if (!company) return res.status(401).json({ ok: false, error: "Invalid or inactive company Bearer token" });
    const payload = req.body ?? {};
    const officialSite = payload.projectSite ?? {};
    if (officialSite.companyId && officialSite.companyId !== company.companyId) return res.status(403).json({ ok: false, error: "Project site does not belong to the authenticated company" });
    const target = { latitude: Number(officialSite.latitude), longitude: Number(officialSite.longitude) };
    if (!officialSite.siteName || !Number.isFinite(target.latitude) || !Number.isFinite(target.longitude)) return res.status(422).json({ ok: false, error: "Official Admin-configured projectSite coordinates are required" });
    const entry = Array.isArray(payload.entries) ? payload.entries.at(-1) : undefined;
    const lat = Number(entry?.latitude);
    const lon = Number(entry?.longitude);
    const valid = Number.isFinite(lat) && Number.isFinite(lon);
    const distanceKm = valid ? haversineKm(lat, lon, target.latitude, target.longitude) : null;
    const shiftId = payload.shiftId ?? `MS-${Date.now().toString().slice(-4)}`;
    const missionStatus = payload.missionStatus === "completed" ? "completed" : "ongoing";
    await upsertShift({
      shiftId,
      companyId: company.companyId,
      missionStatus,
      driverName: String(payload.driverName ?? "Unknown driver"),
      vehiclePlate: String(payload.vehiclePlate ?? "Unknown plate"),
      payload: JSON.stringify(payload),
      lastLatitude: valid ? lat : undefined,
      lastLongitude: valid ? lon : undefined,
      arrivalAt: valid ? new Date(entry?.timestamp ?? Date.now()) : undefined,
      completedAt: missionStatus === "completed" ? new Date() : undefined,
    });
    res.json({
      ok: true,
      missionId: shiftId,
      status: missionStatus,
      companyId: company.companyId,
      projectSite: { siteName: officialSite.siteName, latitude: target.latitude, longitude: target.longitude },
      arrival: valid ? { latitude: lat, longitude: lon, timestamp: entry?.timestamp ?? new Date().toISOString() } : null,
      geofence: distanceKm === null ? { verified: false, reason: "coordinates_missing" } : {
        verified: distanceKm <= 1,
        distanceKm: Number(distanceKm.toFixed(3)),
        label: distanceKm <= 1 ? "Arrived at Project Site — Matched within ±1 km" : `Outside Project Zone — ${distanceKm.toFixed(2)} km away`,
      },
    });
  });

  registerOAuthRoutes(app);
  app.use("/api/trpc", createExpressMiddleware({ router: appRouter, createContext }));
  if (process.env.NODE_ENV === "development") await setupVite(app, server);
  else serveStatic(app);
  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
