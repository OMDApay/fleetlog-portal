import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  const officialSites = new Map<string, { companyId: string; siteName: string; latitude: number; longitude: number }>([
    ["site-omda-01", { companyId: "omda-transport", siteName: "بوابة السخنة", latitude: 29.6465, longitude: 32.3162 }],
  ]);
  const companyApiTokens = new Map([[process.env.OMDA_COMPANY_API_TOKEN ?? "company-token", "omda-transport"]]);
  const isPlatformAdmin = (req: express.Request) => req.header("x-user-email") === "emadh5156@gmail.com" && req.header("x-user-role") === "ADMIN";
  app.get("/api/project-sites", (req, res) => {
    const companyId = req.header("x-company-id");
    res.json({ ok: true, projectSites: [...officialSites.values()].filter(site => !companyId || site.companyId === companyId) });
  });
  app.post("/api/project-sites", (req, res) => {
    if (!isPlatformAdmin(req)) return res.status(403).json({ ok: false, error: "Only the platform Admin may manage official project sites" });
    const { companyId, siteName, latitude, longitude } = req.body ?? {};
    if (!companyId || !siteName || !Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude))) return res.status(400).json({ ok: false, error: "companyId, siteName, latitude and longitude are required" });
    const id = `site-${Date.now()}`;
    officialSites.set(id, { companyId, siteName, latitude: Number(latitude), longitude: Number(longitude) });
    res.status(201).json({ ok: true, projectSite: { id, ...officialSites.get(id) } });
  });
  app.put("/api/project-sites/:siteId", (req, res) => {
    if (!isPlatformAdmin(req)) return res.status(403).json({ ok: false, error: "Only the platform Admin may manage official project sites" });
    const current = officialSites.get(req.params.siteId);
    if (!current) return res.status(404).json({ ok: false, error: "Official project site not found" });
    const next = { ...current, ...req.body, latitude: Number(req.body.latitude ?? current.latitude), longitude: Number(req.body.longitude ?? current.longitude) };
    officialSites.set(req.params.siteId, next);
    res.json({ ok: true, projectSite: { id: req.params.siteId, ...next } });
  });
  app.delete("/api/project-sites/:siteId", (req, res) => {
    if (!isPlatformAdmin(req)) return res.status(403).json({ ok: false, error: "Only the platform Admin may manage official project sites" });
    officialSites.delete(req.params.siteId);
    res.json({ ok: true });
  });
  app.post("/api/shifts/sync", (req, res) => {
    const authorization = req.header("authorization") ?? "";
    if (!authorization.startsWith("Bearer ")) {
      return res.status(401).json({ ok: false, error: "Bearer token required" });
    }
    const token = authorization.slice("Bearer ".length).trim();
    const companyId = companyApiTokens.get(token);
    if (!companyId) return res.status(401).json({ ok: false, error: "Invalid company Bearer token" });
    const payload = req.body ?? {};
    const officialSite = payload.projectSite ?? {};
    if (officialSite.companyId && officialSite.companyId !== companyId) {
      return res.status(403).json({ ok: false, error: "Project site does not belong to the authenticated company" });
    }
    const target = { latitude: Number(officialSite.latitude), longitude: Number(officialSite.longitude) };
    if (!officialSite.siteName || !Number.isFinite(target.latitude) || !Number.isFinite(target.longitude)) {
      return res.status(422).json({ ok: false, error: "Official Admin-configured projectSite coordinates are required" });
    }
    const entry = Array.isArray(payload.entries) ? payload.entries.at(-1) : undefined;
    const lat = Number(entry?.latitude);
    const lon = Number(entry?.longitude);
    const valid = Number.isFinite(lat) && Number.isFinite(lon);
    const toRad = (value: number) => (value * Math.PI) / 180;
    const distanceKm = valid
      ? 6371 * 2 * Math.asin(Math.sqrt(
          Math.sin(toRad(lat - target.latitude) / 2) ** 2 +
          Math.cos(toRad(target.latitude)) * Math.cos(toRad(lat)) * Math.sin(toRad(lon - target.longitude) / 2) ** 2,
        ))
      : null;
    res.json({
      ok: true,
      missionId: payload.shiftId ?? `MS-${Date.now().toString().slice(-4)}`,
      status: payload.missionStatus === "ongoing" ? "ongoing" : "completed",
      companyId,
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
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
