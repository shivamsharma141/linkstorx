import { connectToDatabase } from "@/app/lib/database/mongodb";
import AdminLoginCode from "@/app/databaseModels/AdminLoginCode";

export async function findAdminCode(email) {
  await connectToDatabase();

  return AdminLoginCode.findOne({ email });
}

/* Naya code save (ya purana replace). attempts / lastSentAt na do to 0 / abhi. */
export async function saveAdminCode({ email, codeHash, expiresAt, attempts = 0, lastSentAt }) {
  await connectToDatabase();

  return AdminLoginCode.findOneAndUpdate(
    { email },
    { email, codeHash, expiresAt, attempts, lastSentAt: lastSentAt || new Date() },
    { upsert: true, new: true }
  );
}

/*
 * Atomic attempt counter: sirf tab badhata hai jab code expire nahi hua
 * aur attempts limit se kam hain. Parallel requests se limit cross nahi hoti.
 * Updated document return karta hai, ya null.
 */
export async function consumeAdminAttempt(email, maxAttempts) {
  await connectToDatabase();

  return AdminLoginCode.findOneAndUpdate(
    {
      email,
      expiresAt: { $gt: new Date() },
      attempts: { $lt: maxAttempts },
    },
    { $inc: { attempts: 1 } },
    { new: true }
  );
}

export async function deleteAdminCode(email) {
  await connectToDatabase();

  return AdminLoginCode.deleteOne({ email });
}