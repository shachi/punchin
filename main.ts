// attendance-deno/main.ts
import { serve } from "@hono/node-server";
import { app, logServerStart } from "./src/app.ts";

const port = parseInt(process.env.PORT || "3000");

console.log(`🚀 Server starting on http://localhost:${port}`);

// サーバー起動をログに記録
await logServerStart(port);

serve({ fetch: app.fetch, port });
