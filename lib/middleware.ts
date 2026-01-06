import { NextRequest } from "next/server";
import { verifyToken } from "./auth";

export function getAuthToken(request: NextRequest): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }
  return null;
}

export function verifyAuth(request: NextRequest): { userId: string } | null {
  const token = getAuthToken(request);
  if (!token) {
    return null;
  }
  return verifyToken(token);
}

