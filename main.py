# =====================================================================
# HDFC BANK - PREMIUM CLI ACCOUNT MANAGEMENT
# =====================================================================
# This file provides a command line interface for HDFC Bank operations.
# It integrates a JSON database, transaction logging, UPI/Card channels,
# peer-to-peer transfers, and utility billing, matching the web app logic.
# =====================================================================

import json
import random 
import string
import datetime
from pathlib import Path

class Bank:
    database = 'bank-app/data.json' if Path('bank-app/data.json').exists() else 'data.json'
    data = []

    # --- DATABASE SYNCHRONIZATION ---
    # Load database on startup if it exists
    try: 
        if Path(database).exists():
            with open(database) as fs:
                data = json.loads(fs.read())
        else:
            print("[System] No existing database file found. Creating new data list.")
    except Exception as err:
        print(f"[System Error] Failed to read database: {err}") 

    @classmethod
    def __update(cls):
        """Save current memory data state into data.json database file."""
        try:
            with open(cls.database, 'w') as fs:
                fs.write(json.dumps(Bank.data, indent=4))
        except Exception as err:
            print(f"[System Error] Failed to write database: {err}")

    @classmethod
    def __accountgenerate(cls):
        """Generate a unique 12-digit numeric account number starting with HDFC branch code 50100."""
        while True:
            random_digits = "".join(random.choices(string.digits, k=7))
            acc_num = f"50100{random_digits}"
            if not any(u.get('Account Number') == acc_num for u in cls.data):
                return acc_num

    @classmethod
    def clean_user_data(cls, user):
        """Initialize required structures in case profile data is outdated."""
        if 'SavedMethods' not in user:
            user['SavedMethods'] = {}
        if 'Transactions' not in user:
            user['Transactions'] = []
        return user


    # --- SECTION 1: CREATE ACCOUNT ---
    def createaccount(self):
        print("\n=== CREATE HDFC PREMIUM ACCOUNT ===")
        name = input("Enter Full Name: ").strip()
        
        try:
            age = int(input("Enter Age: "))
        except ValueError:
            print("Invalid age entered. Account creation terminated.")
            return

        email = input("Enter Email Address: ").strip()
        
        pin_str = input("Enter 4-Digit Security PIN: ").strip()

        # Validate inputs
        if age < 18:
            print("Sorry, you cannot create your account. (Minimum age is 18)")
            return
        if not pin_str.isdigit() or len(pin_str) != 4:
            print("Sorry, you cannot create your account. (PIN must be exactly 4 digits)")
            return
        if not name or not email:
            print("Sorry, you cannot create your account. (Fields cannot be empty)")
            return

        acc_num = Bank.__accountgenerate()
        info = {
            "Name": name,
            "Age": age,
            "Email": email,
            "Pin": int(pin_str),
            "Account Number": acc_num,
            "Balance": 0,
            "SavedMethods": {},
            "Transactions": []
        }

        print("\n[Success] HDFC Premium Account has been created successfully!")
        print(f"Account Holder : {info['Name']}")
        print(f"Account Number : {info['Account Number']}")
        print(f"Email Registered: {info['Email']}")
        print("Please NOTE DOWN your Account Number for secure login operations.")

        Bank.data.append(info)
        Bank.__update() 


    # --- SECTION 2: DEPOSIT MONEY ---
    def depositmoney(self):
        print("\n=== DEPOSIT FUNDS VIA SECURE CHANNELS ===")
        acc_num = input("Enter Account Number: ").strip()
        try:
            pin = int(input("Enter Security PIN: "))
        except ValueError:
            print("PIN must be numerical. Request denied.")
            return

        # Find user record
        userdata = [i for i in Bank.data if i['Account Number'] == acc_num and i['Pin'] == pin]

        if not userdata:
            print("[Error] Invalid credentials. Access denied.")
            return

        user = Bank.clean_user_data(userdata[0])

        print("\nSelect Payment Channel / Deposit Source:")
        print("1. UPI ID")
        print("2. Credit / Debit Card")
        print("3. Net Banking")
        try:
            choice = int(input("Tell Your Response (1-3): "))
        except ValueError:
            print("Invalid selection. Request aborted.")
            return

        pay_method = ""
        saved_detail = ""

        # Validate payment channels
        if choice == 1:
            pay_method = "UPI"
            upi_id = input("Enter UPI ID (e.g. username@ybl): ").strip()
            if "@" not in upi_id or len(upi_id) < 5:
                print("[Error] Invalid UPI ID format.")
                return
            user['SavedMethods']['UPI'] = upi_id
            saved_detail = upi_id

        elif choice in [2, 3]:
            # Credit/Debit Card
            if choice == 2:
                pay_method = input("Select: 1. Debit Card | 2. Credit Card: ")
                pay_method = "Debit Card" if pay_method == "1" else "Credit Card"
                
                card_num = input("Enter 16-Digit Card Number: ").strip()
                card_holder = input("Enter Cardholder Name: ").strip()
                card_expiry = input("Enter Card Expiry (MM/YY): ").strip()
                card_cvv = input("Enter 3-Digit CVV: ").strip()
                
                if len(card_num.replace(" ", "")) < 12 or not card_expiry or len(card_cvv) != 3:
                    print("[Error] Invalid Card details. Verification failed.")
                    return
                
                user['SavedMethods']['Card'] = {
                    "Number": card_num,
                    "Holder": card_holder,
                    "Expiry": card_expiry,
                    "CVV": card_cvv
                }
                saved_detail = f"Card ending in •••• {card_num[-4:]}"
            
            # Net Banking
            else:
                pay_method = "Net Banking"
                bank_select = input("Enter Bank Name (e.g. State Bank of India): ").strip()
                nb_username = input("Enter Customer Username: ").strip()
                nb_password = input("Enter Net Banking Password: ").strip()
                
                if not nb_username or not nb_password or not bank_select:
                    print("[Error] Net banking authorization credentials are required.")
                    return
                
                user['SavedMethods']['NetBanking'] = {
                    "Bank": bank_select,
                    "Username": nb_username,
                    "Password": nb_password
                }
                saved_detail = f"{bank_select} account"
        else:
            print("Invalid payment channel.")
            return

        try:
            amount = int(input("Enter Deposit Amount: "))
        except ValueError:
            print("Amount must be numerical. Request denied.")
            return

        if amount <= 0:
            print("Amount must be greater than zero.")
            return
        if amount > 10000:
            print("sorry The Amount Is Too Much You Can Deposit Below 10000.")
            return

        # Credit funds and log transaction
        user['Balance'] += amount
        tx_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        new_tx = {
            "Type": "Deposit",
            "Amount": float(amount),
            "Channel": pay_method,
            "Detail": saved_detail,
            "Timestamp": tx_time
        }
        user['Transactions'].append(new_tx)

        print(f"[Success] Deposited ${amount:,}.00 successfully via {pay_method}!")
        Bank.__update()


    # --- SECTION 3: WITHDRAW MONEY ---
    def withdrawmoney(self):
        print("\n=== WITHDRAW CASH FROM ATM ===")
        acc_num = input("Enter Account Number: ").strip()
        try:
            pin = int(input("Enter Security PIN: "))
        except ValueError:
            print("PIN must be numerical. Request denied.")
            return

        userdata = [i for i in Bank.data if i['Account Number'] == acc_num and i['Pin'] == pin]

        if not userdata:
            print("[Error] Invalid credentials. Access denied.")
            return

        user = Bank.clean_user_data(userdata[0])

        try:
            amount = int(input("Enter Cash Amount to Withdraw: "))
        except ValueError:
            print("Amount must be numerical.")
            return

        if amount <= 0:
            print("Amount must be greater than zero.")
            return
        if user['Balance'] < amount:
            print("Sorry You Don't Have That Much money.")
            return

        # Deduct balance and log transaction
        user['Balance'] -= amount
        tx_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        new_tx = {
            "Type": "Withdrawal",
            "Amount": float(amount),
            "Channel": "Internal ATM",
            "Detail": "Cash withdrawal request",
            "Timestamp": tx_time
        }
        user['Transactions'].append(new_tx)

        print(f"[Success] Withdrew ${amount:,}.00 successfully. Please collect cash.")
        Bank.__update()


    # --- SECTION 4: SHOW DETAILS & TRANSACTION HISTORY ---
    def showdetails(self):
        print("\n=== HDFC ACCOUNT SUMMARY ===")
        acc_num = input("Enter Account Number: ").strip()
        try:
            pin = int(input("Enter PIN: "))
        except ValueError:
            print("PIN must be numerical.")
            return

        userdata = [i for i in Bank.data if i['Account Number'] == acc_num and i['Pin'] == pin]

        if not userdata:
            print("[Error] Invalid credentials. Access denied.")
            return

        user = Bank.clean_user_data(userdata[0])

        print(f"\nHolder Name     : {user['Name']}")
        print(f"Registered Age  : {user['Age']}")
        print(f"Email Address   : {user['Email']}")
        print(f"Account Number  : {user['Account Number']}")
        print(f"Ledger Balance  : ${user['Balance']:,}.00")

        # Display Saved Profiles
        print("\n--- SAVED PAYMENT PROFILES ---")
        saved_card = user['SavedMethods'].get('Card', {})
        saved_upi = user['SavedMethods'].get('UPI', '')
        saved_nb = user['SavedMethods'].get('NetBanking', {})

        if not saved_card and not saved_upi and not saved_nb:
            print("No saved credentials on record.")
        else:
            if saved_card:
                masked = "•••• •••• •••• " + saved_card.get('Number', '')[-4:] if len(saved_card.get('Number', '')) >= 4 else "••••"
                print(f"- Saved Card: {masked} | Exp: {saved_card.get('Expiry', 'MM/YY')}")
            if saved_upi:
                print(f"- Saved UPI : {saved_upi}")
            if saved_nb:
                print(f"- Saved NetBanking: {saved_nb.get('Bank')} | User: {saved_nb.get('Username')}")

        # Display Ledger Logs
        print("\n--- ACCOUNT LEDGER HISTORY ---")
        tx_history = user.get('Transactions', [])
        if not tx_history:
            print("No recorded transactions found.")
        else:
            for tx in reversed(tx_history):
                sign = "+" if tx.get('Type') in ["Deposit", "Transfer In"] else "-"
                print(f"[{tx.get('Timestamp')}] {tx.get('Type')} via {tx.get('Channel')}: {sign}${tx.get('Amount'):,.2f} ({tx.get('Detail')})")


    # --- SECTION 5: UPDATE ACCOUNT DETAILS ---
    def updatedetails(self):
        print("\n=== MODIFY REGISTERED PROFILE ===")
        acc_num = input("Enter Account Number: ").strip()
        try:
            pin = int(input("Enter PIN: "))
        except ValueError:
            print("PIN must be numerical.")
            return

        userdata = [i for i in Bank.data if i['Account Number'] == acc_num and i['Pin'] == pin]

        if not userdata:
            print("[Error] Account not found or invalid credentials.")
            return

        user = userdata[0]
        print("\n* Name, Age, Account Number, and Balance are locked for online banking.")
        print("* To request a name change, please submit KYC documents at a branch.")
        print("* Press Enter to skip updating a parameter.")

        new_email = input(f"New Email (Current: {user['Email']}): ").strip()
        new_pin_str = input("New 4-Digit PIN: ").strip()

        updated = False
        if new_email and new_email != user['Email']:
            user['Email'] = new_email
            updated = True

        if new_pin_str:
            if not new_pin_str.isdigit() or len(new_pin_str) != 4:
                print("[Error] Failed to update PIN. PIN must be exactly 4 digits.")
            else:
                user['Pin'] = int(new_pin_str)
                updated = True

        if updated:
            Bank.__update()
            print("[Success] Profile details updated successfully.")
        else:
            print("[Info] No modifications detected.")


    # --- SECTION 6: DELETE ACCOUNT ---
    def Delete(self):
        print("\n=== TERMINATE HDFC ACCOUNT ===")
        acc_num = input("Enter Account Number: ").strip()
        try:
            pin = int(input("Enter PIN: "))
        except ValueError:
            print("PIN must be numerical.")
            return

        userdata = [i for i in Bank.data if i['Account Number'] == acc_num and i['Pin'] == pin]

        if not userdata:
            print("[Error] Account not found. Termination aborted.")
            return

        user = userdata[0]
        if user['Balance'] != 0:
            print(f"[Error] Cannot close account. You must withdraw or transfer your remaining balance of ${user['Balance']:,}.00 first.")
            return

        check = input("Are you sure you want to permanently delete this account? (Y/N): ").strip()
        if check.lower() == 'y':
            index = Bank.data.index(user)
            Bank.data.pop(index)
            print("[Success] HDFC Account has been permanently deleted.")
            Bank.__update()
        else:
            print("[Cancelled] Account deletion bypassed.")


    # --- SECTION 7: TRANSFER FUNDS (P2P) ---
    def transfermoney(self):
        print("\n=== TRANSFER FUNDS BETWEEN HDFC ACCOUNTS ===")
        sender_acc = input("Enter Your Account Number: ").strip()
        try:
            sender_pin = int(input("Enter Your Security PIN: "))
        except ValueError:
            print("PIN must be numerical.")
            return

        # Find sender
        sender_data = [i for i in Bank.data if i['Account Number'] == sender_acc and i['Pin'] == sender_pin]
        if not sender_data:
            print("[Error] Sender authentication failed.")
            return

        sender = Bank.clean_user_data(sender_data[0])

        recipient_acc = input("Enter Recipient's Account Number: ").strip()
        if recipient_acc == sender['Account Number']:
            print("[Error] You cannot transfer funds to your own account.")
            return

        # Find recipient
        recipient_data = [i for i in Bank.data if i['Account Number'] == recipient_acc]
        if not recipient_data:
            print("[Error] Recipient account not found. Verify account details.")
            return

        recipient = Bank.clean_user_data(recipient_data[0])

        try:
            amount = int(input(f"Enter Transfer Amount (Available: ${sender['Balance']:,}.00): "))
        except ValueError:
            print("Amount must be numerical.")
            return

        if amount <= 0:
            print("Amount must be greater than zero.")
            return
        if sender['Balance'] < amount:
            print("[Error] Insufficient funds to process transfer.")
            return

        # Execute transaction
        sender['Balance'] -= amount
        recipient['Balance'] += amount

        tx_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        # Sender transaction ledger entry
        sender['Transactions'].append({
            "Type": "Transfer Out",
            "Amount": float(amount),
            "Channel": "Direct Acc Transfer",
            "Detail": f"To {recipient['Name']} ({recipient['Account Number']})",
            "Timestamp": tx_time
        })

        # Recipient transaction ledger entry
        recipient['Transactions'].append({
            "Type": "Transfer In",
            "Amount": float(amount),
            "Channel": "Direct Acc Transfer",
            "Detail": f"From {sender['Name']} ({sender['Account Number']})",
            "Timestamp": tx_time
        })

        print(f"[Success] Transferred ${amount:,}.00 successfully to {recipient['Name']}.")
        Bank.__update()


    # --- SECTION 8: UTILITY BILLS PAYMENT ---
    def payutilitybills(self):
        print("\n=== SECURE UTILITY BILL PAYMENT ===")
        acc_num = input("Enter Account Number: ").strip()
        try:
            pin = int(input("Enter PIN: "))
        except ValueError:
            print("PIN must be numerical.")
            return

        userdata = [i for i in Bank.data if i['Account Number'] == acc_num and i['Pin'] == pin]
        if not userdata:
            print("[Error] Invalid credentials. Authentication failed.")
            return

        user = Bank.clean_user_data(userdata[0])

        print("\nSelect Bill Provider:")
        print("1. HDFC Credit Card Bill Payment")
        print("2. Tata Power (Electricity)")
        print("3. Airtel Fiber (Internet/Wifi)")
        print("4. Municipal Corporation (Water Supply)")
        try:
            biller_choice = int(input("Select Provider (1-4): "))
        except ValueError:
            print("Invalid choice.")
            return

        billers = {
            1: "HDFC Credit Card Bill Payment",
            2: "Tata Power (Electricity)",
            3: "Airtel Fiber (Internet/Wifi)",
            4: "Municipal Corporation (Water Supply)"
        }
        biller = billers.get(biller_choice)
        if not biller:
            print("Invalid service provider chosen.")
            return

        print("\nSelect Secure Channel:")
        print("1. Linked HDFC Debit Card")
        print("2. UPI Network")
        print("3. Net Banking")
        try:
            chan_choice = int(input("Select Channel (1-3): "))
        except ValueError:
            print("Invalid selection.")
            return

        channel_map = {
            1: "Linked HDFC Debit Card",
            2: "UPI",
            3: "HDFC Net Banking Portal"
        }
        channel = channel_map.get(chan_choice)
        if not channel:
            print("Invalid payment channel chosen.")
            return

        # Secure authorization simulations
        if channel == "UPI":
            upi_id = input("Enter Authorizing UPI ID (e.g. username@ybl): ").strip()
            if "@" not in upi_id or len(upi_id) < 5:
                print("[Error] Invalid UPI ID format.")
                return
            user['SavedMethods']['UPI'] = upi_id
        elif channel == "Linked HDFC Debit Card":
            card_num = input("Enter 16-Digit Card Number: ").strip()
            card_cvv = input("Enter 3-Digit CVV: ").strip()
            if len(card_num.replace(" ", "")) < 12 or len(card_cvv) != 3:
                print("[Error] Authentication details invalid.")
                return
            user['SavedMethods']['Card'] = {
                "Number": card_num,
                "CVV": card_cvv
            }
        elif channel == "HDFC Net Banking Portal":
            cust_id = input("Enter Customer ID: ").strip()
            ipin = input("Enter Net Banking IPIN: ").strip()
            if not cust_id or not ipin:
                print("[Error] Net banking credentials required.")
                return
            user['SavedMethods']['NetBanking'] = {
                "Username": cust_id,
                "Password": ipin
            }

        try:
            amount = int(input(f"Enter Bill Amount to Pay (Available Balance: ${user['Balance']:,}.00): "))
        except ValueError:
            print("Amount must be numerical.")
            return

        if amount <= 0:
            print("Amount must be greater than zero.")
            return
        if user['Balance'] < amount:
            print("[Error] Insufficient funds for bill payment.")
            return

        # Deduct balance and log transaction
        user['Balance'] -= amount
        tx_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        user['Transactions'].append({
            "Type": "Bill Payment",
            "Amount": float(amount),
            "Channel": channel,
            "Detail": f"To {biller}",
            "Timestamp": tx_time
        })

        print(f"[Success] Paid ${amount:,}.00 successfully to {biller} via {channel}!")
        Bank.__update()


# --- CLI CONTROL LOOP ---
def run_cli():
    user = Bank()
    while True:
        print("\n====================================")
        print("         WELCOME TO HDFC BANK       ")
        print("====================================")
        print("1. Create Premium Account")
        print("2. Deposit Funds")
        print("3. Withdraw Funds")
        print("4. View Account Ledger/Details")
        print("5. Modify Account Profile")
        print("6. Terminate Account")
        print("7. Transfer Funds (P2P)")
        print("8. Pay Utility Bills")
        print("9. Exit Application")
        print("====================================")
        
        try:
            response = int(input("Select Action (1-9): "))
        except ValueError:
            print("Please enter a number between 1 and 9.")
            continue

        if response == 1:
            user.createaccount()
        elif response == 2:
            user.depositmoney()
        elif response == 3:
            user.withdrawmoney()
        elif response == 4:
            user.showdetails()
        elif response == 5:
            user.updatedetails()
        elif response == 6:
            user.Delete()
        elif response == 7:
            user.transfermoney()
        elif response == 8:
            user.payutilitybills()
        elif response == 9:
            print("[System] Session ended. Goodbye!")
            break
        else:
            print("Choice out of range. Choose a valid option.")

if __name__ == "__main__":
    run_cli()