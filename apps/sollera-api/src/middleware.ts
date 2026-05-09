import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";
import type { NextFetchEvent } from "next/server";

const allowedOrigins = (
  process.env.ALLOWED_ORIGINS ??
  "http://localhost:3000,http://localhost:3002,http://localhost:3003"
)
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

function corsHeadersFor(origin: string | null): Record<string, string> {
  const allowOrigin =
    origin && allowedOrigins.includes(origin) ? origin : allowedOrigins[0]!;
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

const clerk = clerkMiddleware();

export default async function middleware(
  req: NextRequest,
  event: NextFetchEvent,
) {
  const origin = req.headers.get("origin");
  const isApi = req.nextUrl.pathname.startsWith("/api");

  if (isApi && req.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: corsHeadersFor(origin),
    });
  }

  const res = (await clerk(req, event)) ?? NextResponse.next();

  if (isApi) {
    for (const [key, value] of Object.entries(corsHeadersFor(origin))) {
      res.headers.set(key, value);
    }
  }

  return res;
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
