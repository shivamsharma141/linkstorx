import { adminLoginController } from "@/app/controllers/adminAuthController";

export async function POST(request) {
  return adminLoginController(request);
}