/**
 * Torishin AI MCP connector — Cloudflare Worker
 * Read-only access to approved financial data in Firebase Realtime Database.
 *
 * No Firebase writes are performed by this worker.
 * Configure TORISHIN_AI_TOKEN and GEMINI_API_KEY as Cloudflare Worker secrets before deployment.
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
    name: "ask_ceo",
    description: "Ask Torishin CEO AI to analyze one month's approved financial data and answer a management question. Payroll, attendance, bookings and staff personal data are never included.",
    inputSchema: {
      type: "object",
      properties: {
        month: { type: "string", pattern: "^T([1-9]|1[0-2])$", description: "Month ID, e.g. T12" },
        question: { type: "string", minLength: 3, maxLength: 1500, description: "Management question in Vietnamese." }
      },
      required: ["month", "question"],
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

async function askGemini(env, month, financials, question) {
  const apiKey = env.GEMINI_API_KEY || "";
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured on this Worker");
  const model = env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const prompt = [
    "Bạn là CEO cố vấn điều hành của nhà hàng Torishin Yakitori tại Đà Nẵng.",
    "Phân tích dữ liệu tài chính được cung cấp và trả lời bằng tiếng Việt, ngắn gọn, thực tế.",
    "Không bịa số liệu, không tự coi dữ liệu thiếu là 0, không khẳng định lợi nhuận ròng nếu chưa có đủ tiền thuê, lương, bảo hiểm, điện nước, thuế và các khoản liên quan.",
    "Phân biệt rõ số liệu quan sát được, giả thuyết và đề xuất. Nếu dữ liệu không đủ, nói rõ cần bổ sung gì.",
    "Ưu tiên đề xuất hành động cụ thể, có thứ tự ưu tiên và giải thích dựa trên dữ liệu.",
    "Kỳ báo cáo: " + month,
    "Dữ liệu tài chính được phép sử dụng (JSON): " + JSON.stringify(financials),
    "Câu hỏi của quản lý: " + question
  ].join("\\n\\n");

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent",
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 1200 }
      })
    }
  );
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload && payload.error && payload.error.message
      ? payload.error.message
      : "Gemini API returned HTTP " + response.status;
    throw new Error("Gemini API error: " + message);
  }
  const answer = (payload.candidates || [])
    .flatMap(candidate => candidate.content && candidate.content.parts ? candidate.content.parts : [])
    .map(part => part.text || "")
    .join("\\n")
    .trim();
  if (!answer) throw new Error("Gemini returned an empty response");
  return { month, model: payload.modelVersion || model, answer };
}

async function runTool(name, args, env) {
  if (name === "get_month_list") {
    const months = await firebaseGet("torishin_rev/months");
    return { months: months || [] };
  }

  if (name === "get_month_financials" || name === "get_daily_revenue") {
    const month = args && args.month;
    if (!validateMonth(month)) throw new Error("month must be T1 through T12");
    const data = await firebaseGet("torishin_rev/data/" + month);
    if (!data) throw new Error("No data found for " + month);

    if (name === "ask_ceo") {
    const month = args && args.month;
    const question = args && args.question;
    if (!validateMonth(month)) throw new Error("month must be T1 through T12");
    if (typeof question !== "string" || question.trim().length < 3 || question.length > 1500) {
      throw new Error("question must be between 3 and 1500 characters");
    }
    const data = await firebaseGet("torishin_rev/data/" + month);
    if (!data) throw new Error("No data found for " + month);
    const financials = {};
    for (const key of ["doanhThu", "thucPham", "ruou", "chiKhac"]) {
      if (Object.prototype.hasOwnProperty.call(data, key)) financials[key] = data[key];
    }
    return await askGemini(env, month, financials, question.trim());
  }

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
      const output = await runTool(params.name, params.arguments || {}, env);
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
