import { NextResponse } from "next/server";

import { AUTH_COOKIE } from "@/app/lib/auth/auth";
import {
  sendAdminLoginCode,
  verifyAdminLoginCode,
} from "@/app/businessLogic/adminAuthBusinessLogic";

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function cookieOptions(maxAge) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge,
    path: "/",
  };
}

function handleError(error) {
  const statusCode = error.statusCode || 500;

  if (statusCode === 500) {
    console.error("ADMIN AUTH ERROR:", error);
  }

  return NextResponse.json(
    {
      success: false,
      message:
        statusCode === 500
          ? "Something went wrong. Please try again."
          : error.message,
    },
    { status: statusCode, headers: { "Cache-Control": "no-store" } }
  );
}

/*
 * POST /api/admin/login
 *   { action: "send",   email }        -> code email par bhejo
 *   { action: "verify", email, code }  -> code check, login cookie
 */
export async function adminLoginController(request) {
  try {
    let body = null;

    try {
      body = await request.json();
    } catch {}

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid request." },
        { status: 400 }
      );
    }

    if (body.action === "send") {
      const { email } = await sendAdminLoginCode(body.email);

      return NextResponse.json(
        { success: true, message: "A code has been sent to your email.", email },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (body.action === "verify") {
      const { token } = await verifyAdminLoginCode(body.email, body.code);

      const response = NextResponse.json(
        { success: true, message: "Login successful." },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );

      response.cookies.set(AUTH_COOKIE, token, cookieOptions(COOKIE_MAX_AGE_SECONDS));

      return response;
    }

    return NextResponse.json(
      { success: false, message: "Invalid request." },
      { status: 400 }
    );
  } catch (error) {
    return handleError(error);
  }
}

/* POST /api/admin/logout -> admin login page par wapas */
export function adminLogoutController(request) {
  const response = NextResponse.redirect(new URL("/admin/login", request.url), 303);

  response.cookies.set(AUTH_COOKIE, "", cookieOptions(0));

  return response;
}