import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

/**
 * Dev only: React Router works out the pre-rendered paths (react-router.config.ts → prerender())
 * once, inside its cached server-build module. Content added in /admin, or an API that was
 * down when `npm run dev` started, would then 404 until a restart. Marking that module stale
 * on every page request makes it re-run prerender() and pick up the current slugs.
 */
function refreshPrerenderPaths(): Plugin {
  return {
    name: "kc:refresh-prerender-paths",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const path = (req.url ?? "").split("?")[0];
        const isPageRequest =
          req.method === "GET" && (req.headers.accept?.includes("text/html") || path.endsWith(".data"));
        if (isPageRequest) {
          // With future.v8_viteEnvironmentApi the server build lives in its own Vite environment
          for (const env of Object.values(server.environments)) {
            const mod = env.moduleGraph.getModuleById("\0virtual:react-router/server-build");
            if (mod) env.moduleGraph.invalidateModule(mod);
          }
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [tailwindcss(), reactRouter(), refreshPrerenderPaths()],
});
