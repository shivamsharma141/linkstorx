import crypto from "crypto";

import { hashPassword, hashCode, compareCode } from "@/app/lib/auth/password";
import { createToken } from "@/app/lib/auth/jwt";
import { isAdminEmail } from "@/app/lib/auth/auth";
import { sendResetCode } from "@/app/lib/email/mailer";

import {
  findUserByEmail,
  findUserByUsername,
  createUser,
} from "@/app/databaseQueries/userDatabaseQueries";

import {
  findAdminCode,
  saveAdminCode,
  consumeAdminAttempt,
  deleteAdminCode,
} from "@/app/databaseQueries/adminAuthDatabaseQueries";

/*
 * ADMIN LOGIN (email code, password nahi)
 *
 * 1. Admin email daalta hai -> sirf ADMIN_EMAIL allowed, baaki ko
 *    "Only the admin can log in here."
 * 2. 6 digit code usi email par jaata hai (5 min valid, 5 galat try, 60 sec resend gap)
 * 3. Code sahi => login cookie. Admin ka user document na ho to pehli baar apne aap ban jaata hai.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ADMIN_CODE_TIME = 5 * 60 * 1000;
const RESEND_GAP = 60 * 1000;
const MAX_ATTEMPTS = 5;

function createAppError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function normalizeAdminEmail(email) {
  const normalized = String(email || "").trim().toLowerCase();

  if (!normalized) {
    throw createAppError("Email is required.", 400);
  }

  if (!EMAIL_PATTERN.test(normalized)) {
    throw createAppError("Enter a valid email address.", 400);
  }

  if (!isAdminEmail(normalized)) {
    throw createAppError("Only the admin can log in here.", 403);
  }

  return normalized;
}

/* ---------------- STEP 1: CODE BHEJO ---------------- */

export async function sendAdminLoginCode(email) {
  const normalizedEmail = normalizeAdminEmail(email);

  const existing = await findAdminCode(normalizedEmail);

  if (existing) {
    const waitMs = existing.lastSentAt.getTime() + RESEND_GAP - Date.now();

    if (waitMs > 0) {
      throw createAppError(
        `Please wait ${Math.ceil(waitMs / 1000)} seconds before requesting a new code.`,
        429
      );
    }
  }

  const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
  const codeHash = await hashCode(code);

  const previous = existing
    ? {
        email: existing.email,
        codeHash: existing.codeHash,
        expiresAt: existing.expiresAt,
        attempts: existing.attempts,
        lastSentAt: existing.lastSentAt,
      }
    : null;

  await saveAdminCode({
    email: normalizedEmail,
    codeHash,
    expiresAt: new Date(Date.now() + ADMIN_CODE_TIME),
  });

  try {
    await sendResetCode(normalizedEmail, code, "admin");
  } catch (error) {
    console.error("ADMIN CODE EMAIL ERROR:", error.message);

    // Mail nahi gayi => naya code bekaar hai, purana wapas
    if (previous) await saveAdminCode(previous);
    else await deleteAdminCode(normalizedEmail);

    throw createAppError("Could not send the code. Please try again.", 502);
  }

  return { email: normalizedEmail };
}

/* ---------------- STEP 2: CODE VERIFY + LOGIN ---------------- */

async function getOrCreateAdminUser(email) {
  const existing = await findUserByEmail(email);
  if (existing) return existing;

  // Pehli baar: admin ka account bana do. Password random hai (is account se password login hota hi nahi).
  const passwordHash = await hashPassword(crypto.randomBytes(32).toString("hex"));

  let username = "admin";
  if (await findUserByUsername(username)) {
    username = `admin_${crypto.randomBytes(3).toString("hex")}`;
  }

  try {
    return await createUser({ username, email, passwordHash });
  } catch (error) {
    // Do requests ek saath aayi: doosri ne bana diya
    if (error?.code === 11000) {
      const created = await findUserByEmail(email);
      if (created) return created;
    }
    throw error;
  }
}

export async function verifyAdminLoginCode(email, code) {
  const normalizedEmail = normalizeAdminEmail(email);
  const cleanCode = String(code || "").trim();

  if (!/^\d{6}$/.test(cleanCode)) {
    throw createAppError("Enter the 6-digit code.", 400);
  }

  const doc = await consumeAdminAttempt(normalizedEmail, MAX_ATTEMPTS);

  if (!doc) {
    throw createAppError(
      "This code has expired or has too many wrong attempts. Please request a new code.",
      400
    );
  }

  const valid = await compareCode(cleanCode, doc.codeHash);

  if (!valid) {
    if (doc.attempts >= MAX_ATTEMPTS) {
      await deleteAdminCode(normalizedEmail);

      throw createAppError(
        "Too many wrong attempts. Please request a new code.",
        429
      );
    }

    const left = MAX_ATTEMPTS - doc.attempts;

    throw createAppError(
      `Invalid code. ${left} attempt${left === 1 ? "" : "s"} left.`,
      400
    );
  }

  // Code ek hi baar chalta hai
  await deleteAdminCode(normalizedEmail);

  const user = await getOrCreateAdminUser(normalizedEmail);

  return { token: createToken(user) };
}