import fs from 'fs';
import path from 'path';

// Resolve database path relative to project
const dbPath = path.resolve(process.cwd(), '../data.json');

export interface Transaction {
  Type: string;
  Amount: number;
  Channel: string;
  Detail: string;
  Timestamp: string;
}

export interface UserAccount {
  Name: string;
  Age: number;
  Email: string;
  Pin: number;
  "Account Number": string;
  Balance: number;
  SavedMethods: {
    UPI?: string;
    Card?: {
      Number: string;
      Holder?: string;
      Expiry?: string;
      CVV?: string;
    };
    NetBanking?: {
      Bank: string;
      Username: string;
      Password?: string;
    };
  };
  Transactions: Transaction[];
}

export function readData(): UserAccount[] {
  try {
    if (fs.existsSync(dbPath)) {
      const content = fs.readFileSync(dbPath, 'utf-8');
      const data = JSON.parse(content);
      // Clean and normalize
      return data.map((user: any) => {
        if (!user.SavedMethods) user.SavedMethods = {};
        if (!user.Transactions) user.Transactions = [];
        return user as UserAccount;
      });
    }
  } catch (error) {
    console.error("Error reading database:", error);
  }
  return [];
}

export function writeData(data: UserAccount[]): boolean {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 4), 'utf-8');
    return true;
  } catch (error) {
    console.error("Error writing database:", error);
    return false;
  }
}
