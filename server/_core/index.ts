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
  app.post("/api/shifts/sync", (req, res) => {
    if (!req.header("authorization")?.startsWith("Bearer ")) {
      return res.status(401).json({ ok: false, error: "Bearer token required" });
    }
    const payload = req.body ?? {};
    const target = { latitude: 30.0444, longitude: 31.2357 };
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
      missionId: `MS-${Date.now().toString().slice(-4)}`,
      status: payload.status === "ongoing" ? "ongoing" : "completed",
      geofence: distanceKm === null ? { verified: false, reason: "coordinates_missing" } : {
        verified: distanceKm <= 1,
        distanceKm: Number(distanceKm.toFixed(3)),
        label: distanceKm <= 1 ? "Arrived at Project Site (Within ±1 km)" : `Outside Project Zone (${distanceKm.toFixed(1)} km away)`,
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
