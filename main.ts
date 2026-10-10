// attendance-deno/main.ts
import { serve } from "@hono/node-server";
import { app } from "./src/app.ts";

const port = parseInt(process.env.PORT || "3000");

console.log(`🚀 Server starting on http://localhost:${port}`);

serve({ fetch: app.fetch, port });
