import { adminLogoutController } from "@/app/controllers/adminAuthController";

export async function POST(request) {
  return adminLogoutController(request);
}