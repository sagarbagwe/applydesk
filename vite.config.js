import { defineConfig } from "vite";
import { discover } from "./api/jobs.js";
export default defineConfig({
  plugins: [
    {
      name: "boards",
      configureServer(server) {
        server.middlewares.use("/api/jobs", async (req, res) => {
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(await discover()));
        });
      },
    },
  ],
});
