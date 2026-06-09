const AUTHORIZATION_URL = "https://hackatime.hackclub.com/oauth/authorize";
const TOKEN_URL = "https://hackatime.hackclub.com/oauth/token";
const SESSION_COOKIE = "anywebsite_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 14;

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const missingConfig = getMissingConfig(context.env);

  if (url.pathname === "/auth/login") {
    return redirectToLogin(url, context.env);
  }

  if (url.pathname === "/auth/callback" || hasOAuthCallback(url)) {
    return handleCallback(context.request, context.env);
  }

  if (url.pathname === "/auth/logout") {
    return logout(url);
  }

  if (isAssetRequest(url.pathname)) {
    return context.next();
  }

  if (missingConfig.length > 0 && !hasOAuthCallback(url)) {
    return context.next();
  }

  const session = await readSession(context.request, context.env);

  if (!session) {
    return redirectToLogin(url, context.env);
  }

  return context.next();
}

function redirectToLogin(currentUrl, env) {
  const missingConfig = getMissingConfig(env);

  if (missingConfig.length > 0) {
    return new Response(`Missing Cloudflare environment variables: ${missingConfig.join(", ")}`, {
      status: 500,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const redirectUri = getRedirectUri(currentUrl);
  const state = crypto.randomUUID();
  const authUrl = new URL(AUTHORIZATION_URL);
  authUrl.searchParams.set("client_id", env.HACKATIME_CLIENT_ID);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "profile");
  authUrl.searchParams.set("state", state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: authUrl.toString(),
      "Set-Cookie": cookie("anywebsite_oauth_state", state, 600, true),
    },
  });
}

async function handleCallback(request, env) {
  const missingConfig = getMissingConfig(env);

  if (missingConfig.length > 0) {
    return new Response(`Missing Cloudflare environment variables: ${missingConfig.join(", ")}`, {
      status: 500,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const savedState = getCookie(request, "anywebsite_oauth_state");

  if (!code || !state || state !== savedState) {
    return new Response("Login failed. Please try again.", { status: 400 });
  }

  const body = new URLSearchParams({
    client_id: env.HACKATIME_CLIENT_ID,
    client_secret: env.HACKATIME_CLIENT_SECRET,
    code,
    redirect_uri: getRedirectUri(url),
    grant_type: "authorization_code",
  });

  const tokenResponse = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!tokenResponse.ok) {
    return new Response("Login token exchange failed.", { status: 502 });
  }

  const session = {
    loggedIn: true,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  };
  const signedSession = await signSession(session, env.COOKIE_SECRET);
  const headers = new Headers({
    Location: "/?login=success",
    "Set-Cookie": cookie(SESSION_COOKIE, signedSession, SESSION_MAX_AGE, true),
  });

  headers.append("Set-Cookie", cookie("anywebsite_oauth_state", "", 0, true));

  return new Response(null, { status: 302, headers });
}

function logout(url) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: `${url.origin}/?login=out`,
      "Set-Cookie": cookie(SESSION_COOKIE, "", 0, true),
    },
  });
}

async function readSession(request, env) {
  const value = getCookie(request, SESSION_COOKIE);

  if (!value || !env.COOKIE_SECRET) {
    return null;
  }

  const session = await verifySession(value, env.COOKIE_SECRET);

  if (!session || session.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }

  return session;
}

async function signSession(session, secret) {
  const payload = base64UrlEncode(JSON.stringify(session));
  const signature = await hmac(payload, secret);
  return `${payload}.${signature}`;
}

async function verifySession(value, secret) {
  const [payload, signature] = value.split(".");

  if (!payload || !signature) {
    return null;
  }

  const expectedSignature = await hmac(payload, secret);

  if (signature !== expectedSignature) {
    return null;
  }

  try {
    return JSON.parse(base64UrlDecode(payload));
  } catch {
    return null;
  }
}

async function hmac(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return base64UrlEncode(signature);
}

function base64UrlEncode(value) {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : new Uint8Array(value);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlDecode(value) {
  const padded = value.padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded.replaceAll("-", "+").replaceAll("_", "/"));
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function getCookie(request, name) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const cookies = cookieHeader.split(";").map((value) => value.trim());
  const cookiePrefix = `${name}=`;
  const match = cookies.find((value) => value.startsWith(cookiePrefix));
  return match ? decodeURIComponent(match.slice(cookiePrefix.length)) : "";
}

function cookie(name, value, maxAge, httpOnly) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    "Path=/",
    `Max-Age=${maxAge}`,
    "SameSite=Lax",
    "Secure",
  ];

  if (httpOnly) {
    parts.push("HttpOnly");
  }

  return parts.join("; ");
}

function getMissingConfig(env) {
  return ["HACKATIME_CLIENT_ID", "HACKATIME_CLIENT_SECRET", "COOKIE_SECRET"].filter(
    (key) => !env[key],
  );
}

function getRedirectUri(url) {
  return `${url.origin}/`;
}

function hasOAuthCallback(url) {
  return url.searchParams.has("code") || url.searchParams.has("state");
}

function isAssetRequest(pathname) {
  return /\.[a-z0-9]+$/i.test(pathname);
}
