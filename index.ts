// import "./instrument.ts";

console.log("Hello via Bun!");

import * as fs from "fs";
import { trace } from "@opentelemetry/api";

Bun.serve({
  port: 3000,

  // `routes` requires Bun v1.2.3+
  routes: {
    // Static routes
    "/api/status": new Response("OK"),

    // Dynamic routes
    "/users/:id": (req) => {
      const tracer = trace.getTracer("123");
      tracer.startActiveSpan("manual span", (span) => {
        fs.readFileSync("index.ts");
        span.end();
      });
      return new Response(`Hello User ${req.params.id}!`);
    },
  },

  // (optional) fallback for unmatched routes:
  // Required if Bun's version < 1.2.3
  fetch(req) {
    return new Response("Not Found", { status: 404 });
  },
});
