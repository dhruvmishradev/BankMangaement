import { NextResponse } from 'next/server';
import { readData, writeData } from '../db';

export async function PATCH(request: Request) {
  try {
    const { accountNumber, newName, newEmail, newPin } = await request.json();
    
    if (!accountNumber) {
      return NextResponse.json({ success: false, message: "Account number is required." }, { status: 400 });
    }
    
    const data = readData();
    const userIndex = data.findIndex(u => u["Account Number"] === accountNumber);
    if (userIndex === -1) {
      return NextResponse.json({ success: false, message: "Account not found." }, { status: 404 });
    }
    
    const user = data[userIndex];
    let updated = false;
    
    if (newName && newName.trim() && newName.trim() !== user.Name) {
      user.Name = newName.trim();
      updated = true;
    }
    
    if (newEmail && newEmail.trim() && newEmail.trim() !== user.Email) {
      user.Email = newEmail.trim();
      updated = true;
    }
    
    if (newPin !== undefined && String(newPin).trim() !== "") {
      const pinStr = String(newPin).trim();
      if (!/^\d{4}$/.test(pinStr)) {
        return NextResponse.json({ success: false, message: "PIN update failed. PIN must be exactly 4 digits." }, { status: 400 });
      }
      user.Pin = Number(pinStr);
      updated = true;
    }
    
    if (updated) {
      writeData(data);
    }
    
    const { Pin, ...safeUser } = user;
    return NextResponse.json({ success: true, user: safeUser, updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { accountNumber } = await request.json();
    
    if (!accountNumber) {
      return NextResponse.json({ success: false, message: "Account number is required." }, { status: 400 });
    }
    
    const data = readData();
    const userIndex = data.findIndex(u => u["Account Number"] === accountNumber);
    if (userIndex === -1) {
      return NextResponse.json({ success: false, message: "Account not found." }, { status: 404 });
    }
    
    const user = data[userIndex];
    if (user.Balance !== 0) {
      return NextResponse.json({ 
        success: false, 
        message: `Cannot close account. You must withdraw or transfer your remaining balance of $${user.Balance.toLocaleString("en-US", { minimumFractionDigits: 2 })} first.` 
      }, { status: 400 });
    }
    
    data.splice(userIndex, 1);
    writeData(data);
    
    return NextResponse.json({ success: true, message: "Account deleted successfully." });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
