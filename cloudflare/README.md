# Torishin AI — Firebase read-only MCP connector

This is a separate connector service. It does not modify the Torishin website, Firebase data, or Firebase Rules.

## Architecture

ChatGPT Torishin AI plugin → MCP endpoint on Cloudflare Workers → Firebase Realtime Database (GET only)

The worker exposes only these approved financial fields:
- `torishin_rev/months`
- `torishin_rev/data/Tn/doanhThu`
- `torishin_rev/data/Tn/thucPham`
- `torishin_rev/data/Tn/ruou`
- `torishin_rev/data/Tn/chiKhac`

It does not expose `bangLuong`, attendance, booking records, leave requests, or staff personal data. The source contains no Firebase write method or write endpoint.

## Deploy on Cloudflare Workers (free plan)

1. In Cloudflare Dashboard, create a Worker named `torishin-ai-mcp`.
2. Create a file `src/index.js` and paste the contents of `cloudflare/torishin-ai-mcp.js`.
3. In Worker Settings → Variables and Secrets, add a secret named `TORISHIN_AI_TOKEN`. Generate a long random value (at least 32 characters). Do not put the token in GitHub or in chat.
4. Deploy. Your endpoint will be:
   - MCP: `https://torishin-ai-mcp.<your-account>.workers.dev/mcp`
   - Health: `https://torishin-ai-mcp.<your-account>.workers.dev/health`
5. Keep the endpoint and token available for the private ChatGPT plugin connection step.

Alternatively, deploy with Wrangler from this directory:
```bash
npx wrangler secret put TORISHIN_AI_TOKEN
npx wrangler deploy
```

## MCP tools

- `get_month_list`
- `get_month_financials(month)`
- `get_daily_revenue(month)`

Every MCP request requires `Authorization: Bearer <TORISHIN_AI_TOKEN>`.

## Important limitations

- This connector reads Firebase's current public REST endpoint because the current Realtime Database Rules are public. The worker token protects the MCP endpoint, but it does not make the underlying Firebase database private. This is a deliberate temporary setup based on the owner's decision not to change Firebase Rules now.
- The service has not been deployed or connected to ChatGPT yet. A Cloudflare account owner must deploy the Worker and set the secret. The private ChatGPT plugin must then be configured to use the deployed MCP URL and bearer token.
- The worker returns financial source arrays; it does not calculate accounting results or infer missing values. AI analysis should identify missing/partial data and show formulas.
