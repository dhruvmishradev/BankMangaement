import fs from 'fs';
import path from 'path';

// Resolve database path relative to project
const dbPath = path.join(process.cwd(), 'data.json');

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

// Global in-memory cache for serverless environments (Vercel)
let cachedData: UserAccount[] | null = null;

export function readData(): UserAccount[] {
  if (cachedData !== null) {
    return cachedData;
  }

  try {
    if (fs.existsSync(dbPath)) {
      const content = fs.readFileSync(dbPath, 'utf-8');
      const data = JSON.parse(content);
      // Clean and normalize
      cachedData = data.map((user: any) => {
        if (!user.SavedMethods) user.SavedMethods = {};
        if (!user.Transactions) user.Transactions = [];
        return user as UserAccount;
      });
      return cachedData!;
    }
  } catch (error) {
    console.error("Error reading database:", error);
  }
  return [];
}

export function writeData(data: UserAccount[]): boolean {
  // Always update in-memory cache first so session remains updated
  cachedData = data;

  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 4), 'utf-8');
    return true;
  } catch (error) {
    // EROFS/Permission errors are expected on Vercel's read-only filesystem.
    // We log a warning but return true since the in-memory cache was updated successfully.
    console.warn("Could not write database to persistent file (expected in serverless environments):", error);
    return true;
  }
}
