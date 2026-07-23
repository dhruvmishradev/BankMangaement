import { NextResponse } from 'next/server';
import { readData, writeData, UserAccount, Transaction } from '../db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { accountNumber, type } = body;
    
    if (!accountNumber || !type) {
      return NextResponse.json({ success: false, message: "Missing account number or transaction type." }, { status: 400 });
    }
    
    const data = readData();
    const userIndex = data.findIndex(u => u["Account Number"] === accountNumber);
    if (userIndex === -1) {
      return NextResponse.json({ success: false, message: "Account not found." }, { status: 404 });
    }
    
    const user = data[userIndex];
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    
    if (type === 'deposit') {
      const { amount, payMethod } = body;
      const parsedAmount = Number(amount);
      
      if (!parsedAmount || parsedAmount <= 0) {
        return NextResponse.json({ success: false, message: "Amount must be greater than zero." }, { status: 400 });
      }
      if (parsedAmount > 10000) {
        return NextResponse.json({ success: false, message: "sorry The Amount Is Too Much You Can Deposit Below 10000." }, { status: 400 });
      }
      
      let savedDetail = "";
      if (payMethod === "UPI") {
        const { upiId } = body;
        if (!upiId || !upiId.includes("@") || upiId.length < 5) {
          return NextResponse.json({ success: false, message: "Please enter a valid UPI ID." }, { status: 400 });
        }
        user.SavedMethods.UPI = upiId.trim();
        savedDetail = upiId.trim();
      } else if (payMethod === "Debit Card" || payMethod === "Credit Card") {
        const { cardNumber, cardHolder, cardExpiry, cardCvv } = body;
        if (!cardNumber || cardNumber.replace(/\s/g, '').length < 12 || !cardExpiry || !cardCvv || cardCvv.length !== 3) {
          return NextResponse.json({ success: false, message: "Invalid Card parameters." }, { status: 400 });
        }
        user.SavedMethods.Card = {
          Number: cardNumber.trim(),
          Holder: cardHolder?.trim() || "",
          Expiry: cardExpiry.trim(),
          CVV: cardCvv.trim()
        };
        savedDetail = `Card ending in •••• ${cardNumber.trim().slice(-4)}`;
      } else if (payMethod === "Net Banking") {
        const { bankName, username, password } = body;
        if (!bankName || !username || !password) {
          return NextResponse.json({ success: false, message: "Net Banking authorization required." }, { status: 400 });
        }
        user.SavedMethods.NetBanking = {
          Bank: bankName,
          Username: username.trim(),
          Password: password
        };
        savedDetail = `${bankName} account`;
      } else {
        return NextResponse.json({ success: false, message: "Invalid payment method." }, { status: 400 });
      }
      
      user.Balance += parsedAmount;
      user.Transactions.push({
        Type: "Deposit",
        Amount: parsedAmount,
        Channel: payMethod,
        Detail: savedDetail,
        Timestamp: timestamp
      });
      
    } else if (type === 'withdraw') {
      const { amount } = body;
      const parsedAmount = Number(amount);
      
      if (!parsedAmount || parsedAmount <= 0) {
        return NextResponse.json({ success: false, message: "Amount must be greater than zero." }, { status: 400 });
      }
      if (user.Balance < parsedAmount) {
        return NextResponse.json({ success: false, message: "Sorry You Don't Have That Much money." }, { status: 400 });
      }
      
      user.Balance -= parsedAmount;
      user.Transactions.push({
        Type: "Withdrawal",
        Amount: parsedAmount,
        Channel: "Internal ATM",
        Detail: "Cash withdrawal request",
        Timestamp: timestamp
      });
      
    } else if (type === 'transfer') {
      const { amount, recipientAccountNumber } = body;
      const parsedAmount = Number(amount);
      
      if (!parsedAmount || parsedAmount <= 0) {
        return NextResponse.json({ success: false, message: "Amount must be greater than zero." }, { status: 400 });
      }
      if (!recipientAccountNumber) {
        return NextResponse.json({ success: false, message: "Recipient account number is required." }, { status: 400 });
      }
      if (recipientAccountNumber === accountNumber) {
        return NextResponse.json({ success: false, message: "You cannot transfer funds to your own account." }, { status: 400 });
      }
      if (user.Balance < parsedAmount) {
        return NextResponse.json({ success: false, message: "Insufficient funds for this transaction." }, { status: 400 });
      }
      
      const recipIndex = data.findIndex(u => u["Account Number"] === recipientAccountNumber);
      if (recipIndex === -1) {
        return NextResponse.json({ success: false, message: "Recipient account not found. Please verify the account number." }, { status: 404 });
      }
      
      const recipient = data[recipIndex];
      
      user.Balance -= parsedAmount;
      recipient.Balance += parsedAmount;
      
      user.Transactions.push({
        Type: "Transfer Out",
        Amount: parsedAmount,
        Channel: "Direct Acc Transfer",
        Detail: `To ${recipient.Name} (${recipient["Account Number"]})`,
        Timestamp: timestamp
      });
      
      recipient.Transactions.push({
        Type: "Transfer In",
        Amount: parsedAmount,
        Channel: "Direct Acc Transfer",
        Detail: `From ${user.Name} (${user["Account Number"]})`,
        Timestamp: timestamp
      });
      
    } else if (type === 'billPay') {
      const { amount, biller, payChannel } = body;
      const parsedAmount = Number(amount);
      
      if (!parsedAmount || parsedAmount <= 0) {
        return NextResponse.json({ success: false, message: "Amount must be greater than zero." }, { status: 400 });
      }
      if (!biller) {
        return NextResponse.json({ success: false, message: "Biller is required." }, { status: 400 });
      }
      if (user.Balance < parsedAmount) {
        return NextResponse.json({ success: false, message: "Insufficient funds for this transaction." }, { status: 400 });
      }
      
      if (payChannel === "UPI") {
        const { upiId } = body;
        if (!upiId || !upiId.includes("@") || upiId.length < 5) {
          return NextResponse.json({ success: false, message: "Invalid UPI ID to authorize." }, { status: 400 });
        }
        user.SavedMethods.UPI = upiId.trim();
      } else if (payChannel === "Linked HDFC Debit Card" || payChannel === "Pre-saved Credit Card") {
        const { cardNumber, cardCvv } = body;
        if (!cardNumber || cardNumber.replace(/\s/g, '').length < 12 || !cardCvv || cardCvv.length !== 3) {
          return NextResponse.json({ success: false, message: "Please enter valid card confirmation details." }, { status: 400 });
        }
        if (!user.SavedMethods.Card) {
          user.SavedMethods.Card = { Number: cardNumber.trim(), CVV: cardCvv.trim() };
        } else {
          user.SavedMethods.Card.Number = cardNumber.trim();
          user.SavedMethods.Card.CVV = cardCvv.trim();
        }
      } else if (payChannel === "HDFC Net Banking Portal") {
        const { username, password } = body;
        if (!username || !password) {
          return NextResponse.json({ success: false, message: "Customer ID and IPIN are required." }, { status: 400 });
        }
        user.SavedMethods.NetBanking = {
          Bank: "HDFC NetBanking Core",
          Username: username.trim(),
          Password: password
        };
      } else {
        return NextResponse.json({ success: false, message: "Invalid payment channel." }, { status: 400 });
      }
      
      user.Balance -= parsedAmount;
      user.Transactions.push({
        Type: "Bill Payment",
        Amount: parsedAmount,
        Channel: payChannel,
        Detail: `To ${biller}`,
        Timestamp: timestamp
      });
      
    } else {
      return NextResponse.json({ success: false, message: "Invalid operation type." }, { status: 400 });
    }
    
    writeData(data);
    
    const { Pin, ...safeUser } = user;
    return NextResponse.json({ success: true, user: safeUser });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
