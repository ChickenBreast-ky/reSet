import { NextResponse } from "next/server";

export async function GET() {
  const hasGoogleId = !!process.env.GOOGLE_CLIENT_ID;
  const hasGoogleSecret = !!process.env.GOOGLE_CLIENT_SECRET;
  const hasNextAuthSecret = !!process.env.NEXTAUTH_SECRET;
  const hasNextAuthUrl = !!process.env.NEXTAUTH_URL;
  
  const idLength = process.env.GOOGLE_CLIENT_ID?.length || 0;
  const secretLength = process.env.GOOGLE_CLIENT_SECRET?.length || 0;
  
  return NextResponse.json({
    hasGoogleId,
    hasGoogleSecret,
    hasNextAuthSecret,
    hasNextAuthUrl,
    idLength,
    secretLength,
    nextAuthUrl: process.env.NEXTAUTH_URL,
    nodeEnv: process.env.NODE_ENV,
  });
}