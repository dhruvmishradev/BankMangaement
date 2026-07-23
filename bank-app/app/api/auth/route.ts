import { NextResponse } from 'next/server';
import { readData } from '../db';

export async function POST(request: Request) {
  try {
    const { accountNumber, pin } = await request.json();
    if (!accountNumber || pin === undefined) {
      return NextResponse.json({ success: false, message: "Missing credentials." }, { status: 400 });
    }

    const data = readData();
    const user = data.find(u => u["Account Number"] === accountNumber && u.Pin === Number(pin));

    if (!user) {
      return NextResponse.json({ success: false, message: "Invalid Account Number or PIN." }, { status: 401 });
    }

    // Return profile omitting pin for security
    const { Pin, ...safeUser } = user;
    return NextResponse.json({ success: true, user: safeUser });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
