import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Local development talks to FastAPI on port 8000 by default. To run the UI
// without a local API, point the proxy at the hosted service instead:
//   DEV_API_PROXY_TARGET=https://memocard-ai-api.onrender.com \
//   DEV_API_PROXY_ORIGIN=https://memocard-ai-web.onrender.com npm run dev
// The hosted API only accepts its own frontend origin, so the Origin header
// has to be rewritten for proxied requests.
const proxyTarget = process.env.DEV_API_PROXY_TARGET || "http://127.0.0.1:8000";
const proxyOrigin = process.env.DEV_API_PROXY_ORIGIN;

export default defineConfig({
  plugins: [react()],
  server: {
    // Keep API requests same-origin in the browser so the HttpOnly session cookie works locally.
    proxy: {
      "/api": {
        target: proxyTarget,
        changeOrigin: true,
        ...(proxyOrigin ? { headers: { Origin: proxyOrigin } } : {}),
        ...(proxyOrigin
          ? {
              // The hosted API marks its session cookie Secure + SameSite=None because
              // it is cross-site there. Locally the browser talks to this same-origin
              // proxy over plain HTTP, so relax both flags or the cookie is dropped.
              configure(proxy) {
                proxy.on("proxyRes", (proxyRes) => {
                  const cookies = proxyRes.headers["set-cookie"];
                  if (!cookies) return;
                  proxyRes.headers["set-cookie"] = cookies.map((cookie) => cookie
                    .replace(/;\s*Secure/gi, "")
                    .replace(/SameSite=None/gi, "SameSite=Lax"));
                });
              },
            }
          : {}),
      },
    },
  },
});
