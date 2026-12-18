/**
 * Torishin AI MCP connector — Cloudflare Worker
 * Read-only access to approved financial data in Firebase Realtime Database.
 *
 * No Firebase writes are performed by this worker.
 * Configure TORISHIN_AI_TOKEN as a Cloudflare Worker secret before deployment.
 */

const FIREBASE_BASE =
  "https://torishin-ace11-default-rtdb.asia-southeast1.firebasedatabase.app";

const TOOLS = [
  {
    name: "get_month_list",
    description: "Read the list of configured accounting months in Torishin.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }
  },
  {
    name: "get_month_financials",
    description: "Read approved financial data for one month: daily revenue, food costs, beverage costs and other costs. Payroll, attendance, bookings and staff personal data are excluded.",
    inputSchema: {
      type: "object",
      properties: { month: { type: "string", pattern: "^T([1-9]|1[0-2])$", description: "Month ID, e.g. T12" } },
      required: ["month"],
      additionalProperties: false
    }
  },
  {
    name: "get_daily_revenue",
    description: "Read daily revenue entries for one month.",
    inputSchema: {
      type: "object",
      properties: { month: { type: "string", pattern: "^T([1-9]|1[0-2])$" } },
      required: ["month"],
      additionalProperties: false
    }
  }
];

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extraHeaders }
  });
}

function isAuthorized(request, env) {
  const token = env.TORISHIN_AI_TOKEN || "";
  const header = request.headers.get("authorization") || "";
  if (!token || !header.startsWith("Bearer ")) return false;
  const supplied = header.slice(7);
  return supplied.length === token.length && timingSafeEqual(supplied, token);
}

function timingSafeEqual(a, b) {
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function firebaseGet(path) {
  const response = await fetch(FIREBASE_BASE + "/" + path + ".json", {
    method: "GET",
    headers: { accept: "application/json" },
    cf: { cacheTtl: 0, cacheEverything: false }
  });
  if (!response.ok) throw new Error("Firebase returned HTTP " + response.status);
  return response.json();
}

function validateMonth(value) {
  return typeof value === "string" && /^T([1-9]|1[0-2])$/.test(value);
}

async function runTool(name, args) {
  if (name === "get_month_list") {
    const months = await firebaseGet("torishin_rev/months");
    return { months: months || [] };
  }

  if (name === "get_month_financials" || name === "get_daily_revenue") {
    const month = args && args.month;
    if (!validateMonth(month)) throw new Error("month must be T1 through T12");
    const data = await firebaseGet("torishin_rev/data/" + month);
    if (!data) throw new Error("No data found for " + month);

    if (name === "get_daily_revenue") {
      return { month, dailyRevenue: data.doanhThu || [] };
    }

    // Explicit allowlist: never expose payroll, attendance, booking or employee records.
    const financials = {};
    for (const key of ["doanhThu", "thucPham", "ruou", "chiKhac"]) {
      if (Object.prototype.hasOwnProperty.call(data, key)) financials[key] = data[key];
    }
    return { month, financials };
  }

  throw new Error("Unknown tool: " + name);
}

function mcpResult(id, result) {
  return json({ jsonrpc: "2.0", id, result });
}

async function handleMcp(request, env) {
  if (request.method !== "POST") {
    return json({ error: "Use POST for MCP requests" }, 405, { allow: "POST" });
  }
  if (!isAuthorized(request, env)) return json({ error: "Unauthorized" }, 401);

  let message;
  try { message = await request.json(); }
  catch { return json({ error: "Invalid JSON body" }, 400); }

  if (!message || message.jsonrpc !== "2.0" || typeof message.method !== "string") {
    return json({ jsonrpc: "2.0", id: message && message.id !== undefined ? message.id : null,
      error: { code: -32600, message: "Invalid Request" } }, 400);
  }

  // MCP notifications do not carry an id and receive an empty accepted response.
  if (message.id === undefined && message.method.startsWith("notifications/")) {
    return new Response(null, { status: 202 });
  }

  const id = message.id === undefined ? null : message.id;
  try {
    if (message.method === "initialize") {
      const requested = message.params && message.params.protocolVersion;
      const supported = ["2025-03-26", "2024-11-05"];
      const protocolVersion = supported.includes(requested) ? requested : "2025-03-26";
      return mcpResult(id, {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: "torishin-ai-firebase-readonly", version: "1.0.0" }
      });
    }

    if (message.method === "ping") return mcpResult(id, {});
    if (message.method === "tools/list") return mcpResult(id, { tools: TOOLS });

    if (message.method === "tools/call") {
      const params = message.params || {};
      const output = await runTool(params.name, params.arguments || {});
      return mcpResult(id, {
        content: [{ type: "text", text: JSON.stringify(output) }],
        structuredContent: output,
        isError: false
      });
    }

    return json({ jsonrpc: "2.0", id,
      error: { code: -32601, message: "Method not found" } }, 404);
  } catch (error) {
    return mcpResult(id, {
      content: [{ type: "text", text: error && error.message ? error.message : "Tool failed" }],
      isError: true
    });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return json({ ok: true, service: "torishin-ai-mcp-readonly", version: "1.0.0" });
    }
    if (url.pathname === "/mcp") return handleMcp(request, env);
    return json({ error: "Not found" }, 404);
  }
};
