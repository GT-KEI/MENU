// Vercel Routing Middleware：サイト全体をパスワードで保護する
// パスワードは Vercel の環境変数 SITE_PASSWORD に設定する（コードには書かない）
import { next } from "@vercel/functions";

export const config = { matcher: "/:path*" };

const COOKIE  = "gt_auth";
const MAX_AGE = 60 * 60 * 24 * 30;   // ログイン状態の保持：30日

export default async function middleware(request) {
  const url = new URL(request.url);
  const password = process.env.SITE_PASSWORD;
  if (!password) {
    return html(loginPage("サーバーにパスワードが設定されていません（SITE_PASSWORD）。", "/", false), 500);
  }
  const expected = await token(password);

  // サインイン
  if (url.pathname === "/login" && request.method === "POST") {
    const form  = await request.formData();
    const input = String(form.get("password") ?? "");
    const next  = safePath(String(form.get("next") ?? "/"));
    if (await token(input) === expected) {
      return new Response(null, { status: 303, headers: {
        Location: next,
        "Set-Cookie": `${COOKIE}=${expected}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${MAX_AGE}`,
      } });
    }
    return html(loginPage("パスワードが正しくありません。", next), 401);
  }

  // サインアウト
  if (url.pathname === "/logout") {
    return new Response(null, { status: 303, headers: {
      Location: "/",
      "Set-Cookie": `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
    } });
  }

  // サインイン済みならそのまま表示
  if (getCookie(request, COOKIE) === expected) {
    return next();
  }
  return html(loginPage("", safePath(url.pathname + url.search)), 401);
}

async function token(pw) {
  const data = new TextEncoder().encode("gt-menu:" + pw);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function getCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return "";
}

// サイト内のパスだけを許可する（外部サイトへのリダイレクト防止）
function safePath(p) {
  return p.startsWith("/") && !p.startsWith("//") && !p.startsWith("/login") ? p : "/";
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function html(body, status) {
  return new Response(body, { status, headers: {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
  } });
}

// Windows 11 のサインイン画面風
function loginPage(message, next, showForm = true) {
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>サインイン - グランドテック山形営業所 Menu</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center;
         font-family: "Segoe UI Variable Text", "Segoe UI", "Yu Gothic UI", Meiryo, sans-serif;
         color: #fff; background: #0b3a6e radial-gradient(ellipse at 30% 20%, #3f7fc4 0%, #0b3a6e 55%, #061d3a 100%); }
  .card { width: min(360px, 90vw); text-align: center; }
  .avatar { width: 120px; height: 120px; margin: 0 auto 16px; border-radius: 50%;
            display: grid; place-items: center; background: rgba(255,255,255,.18);
            border: 1px solid rgba(255,255,255,.25); }
  h1 { margin: 0 0 4px; font-size: 26px; font-weight: 600; }
  .sub { margin: 0 0 24px; font-size: 14px; opacity: .85; }
  .row { display: flex; border-radius: 4px; overflow: hidden;
         background: rgba(255,255,255,.92); border-bottom: 2px solid #4cc2ff; }
  input[type=password] { flex: 1; min-width: 0; border: 0; padding: 10px 12px; font: 15px/1.4 inherit;
                         color: #1a1a1a; background: transparent; }
  input[type=password]:focus { outline: none; }
  button { width: 44px; border: 0; cursor: pointer; background: #005fb8; color: #fff; font-size: 18px; }
  button:hover { background: #1a6fc0; }
  button:focus-visible, input:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
  .msg { min-height: 1.5em; margin: 12px 0 0; font-size: 14px; color: #ffd8d4; }
</style>
</head>
<body>
<main class="card">
  <div class="avatar" aria-hidden="true">
    <svg width="64" height="64" viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="1.5"
         stroke-linecap="round" stroke-linejoin="round"><path d="M4 44h40"/><path d="M8 44V12l16-6v38"/>
      <path d="M24 18h16v26"/><path d="M13 16h6M13 22h6M13 28h6M13 34h6M29 24h6M29 30h6"/><path d="M29 44v-7h6v7"/></svg>
  </div>
  <h1>グランドテック</h1>
  <p class="sub">山形営業所 Menu</p>
  ${showForm ? `<form method="post" action="/login">
    <input type="hidden" name="next" value="${escapeHtml(next)}">
    <div class="row">
      <input type="password" name="password" placeholder="パスワード" aria-label="パスワード"
             autocomplete="current-password" required autofocus>
      <button type="submit" aria-label="サインイン">&#8594;</button>
    </div>
  </form>` : ""}
  <p class="msg" role="alert">${escapeHtml(message)}</p>
</main>
</body>
</html>`;
}
