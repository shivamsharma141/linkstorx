import mongoose from "mongoose";

/* Admin login ka email code. Ek email = ek document. 5 min baad MongoDB khud delete kar deta hai. */
const adminLoginCodeSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  lastSentAt: { type: Date, default: Date.now },
  // TTL index
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

export default mongoose.models.AdminLoginCode ||
  mongoose.model("AdminLoginCode", adminLoginCodeSchema);