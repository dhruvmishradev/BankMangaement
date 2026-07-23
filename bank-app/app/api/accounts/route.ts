import { NextResponse } from 'next/server';
import { readData, writeData, UserAccount } from '../db';

function generateAccountNumber(existingAccounts: UserAccount[]) {
  let attempts = 0;
  while (attempts < 100) {
    const randomDigits = Array.from({ length: 7 }, () => Math.floor(Math.random() * 10)).join('');
    const accNum = `50100${randomDigits}`;
    if (!existingAccounts.some(u => u["Account Number"] === accNum)) {
      return accNum;
    }
    attempts++;
  }
  return `50100${Math.floor(1000000 + Math.random() * 9000000)}`;
}

export async function POST(request: Request) {
  try {
    const { name, age, email, pin } = await request.json();
    
    if (!name || !email || age === undefined || pin === undefined) {
      return NextResponse.json({ success: false, message: "All fields are required." }, { status: 400 });
    }
    
    const parsedAge = Number(age);
    if (parsedAge < 18) {
      return NextResponse.json({ success: false, message: "Sorry, you cannot create your account. (Age must be 18 or above)" }, { status: 400 });
    }
    
    const pinStr = String(pin).trim();
    if (!/^\d{4}$/.test(pinStr)) {
      return NextResponse.json({ success: false, message: "Sorry, you cannot create your account. (PIN must be exactly 4 digits)" }, { status: 400 });
    }
    
    const data = readData();
    const accNum = generateAccountNumber(data);
    
    const newAccount: UserAccount = {
      Name: name.trim(),
      Age: parsedAge,
      Email: email.trim(),
      Pin: Number(pinStr),
      "Account Number": accNum,
      Balance: 0,
      SavedMethods: {},
      Transactions: []
    };
    
    data.push(newAccount);
    writeData(data);
    
    const { Pin, ...safeAccount } = newAccount;
    return NextResponse.json({ success: true, user: safeAccount });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
