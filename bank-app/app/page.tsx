"use client";

import React, { useState, useEffect } from "react";
import { 
  CreditCard, 
  ArrowDownLeft, 
  ArrowUpRight, 
  RefreshCw, 
  User, 
  Settings, 
  Trash2, 
  Lock, 
  Mail, 
  LogOut, 
  DollarSign, 
  CheckCircle2, 
  AlertCircle, 
  Plus, 
  Info,
  Calendar,
  Compass,
  FileText,
  UserCheck,
  LayoutDashboard,
  UserPlus,
  ArrowRightLeft,
  Send,
  AlertTriangle
} from "lucide-react";

interface Transaction {
  Type: string;
  Amount: number;
  Channel: string;
  Detail: string;
  Timestamp: string;
}

interface SavedCard {
  Number: string;
  Holder?: string;
  Expiry?: string;
  CVV?: string;
}

interface SavedNetBanking {
  Bank: string;
  Username: string;
}

interface UserProfile {
  Name: string;
  Age: number;
  Email: string;
  "Account Number": string;
  Balance: number;
  SavedMethods: {
    UPI?: string;
    Card?: SavedCard;
    NetBanking?: SavedNetBanking;
  };
  Transactions: Transaction[];
}

export default function Home() {
  const [user, setUser] = useState<UserProfile | null>(null);
  
  // Navigation Menu: "Dashboard & Login" | "Create Account"
  const [sidebarMenu, setSidebarMenu] = useState<"Dashboard & Login" | "Create Account">("Dashboard & Login");
  
  // Operations Tabs inside Dashboard
  const [activeTab, setActiveTab] = useState<string>("transactions");
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Splash Screen Intro active state
  const [isIntro, setIsIntro] = useState<boolean>(true);

  // Login form
  const [loginAcc, setLoginAcc] = useState("");
  const [loginPin, setLoginPin] = useState("");

  // Register form
  const [regName, setRegName] = useState("");
  const [regAge, setRegAge] = useState(18);
  const [regEmail, setRegEmail] = useState("");
  const [regPin, setRegPin] = useState("");
  const [newlyCreatedCard, setNewlyCreatedCard] = useState<UserProfile | null>(null);

  // Deposit states
  const [depAmount, setDepAmount] = useState("");
  const [depMethod, setDepMethod] = useState("UPI");
  const [depUpi, setDepUpi] = useState("");
  const [depCardNum, setDepCardNum] = useState("");
  const [depCardHolder, setDepCardHolder] = useState("");
  const [depCardExpiry, setDepCardExpiry] = useState("");
  const [depCardCvv, setDepCardCvv] = useState("");
  const [depBankSelect, setDepBankSelect] = useState("State Bank of India");
  const [depNbUser, setDepNbUser] = useState("");
  const [depNbPass, setDepNbPass] = useState("");

  // Withdraw states
  const [withAmount, setWithAmount] = useState("");

  // Transfer states
  const [transRecipient, setTransRecipient] = useState("");
  const [transAmount, setTransAmount] = useState("");

  // Bill payment states
  const [billBiller, setBillBiller] = useState("HDFC Credit Card Bill Payment");
  const [billChannel, setBillChannel] = useState("Linked HDFC Debit Card");
  const [billAmount, setBillAmount] = useState("");
  const [billUpi, setBillUpi] = useState("");
  const [billCardNum, setBillCardNum] = useState("");
  const [billCardCvv, setBillCardCvv] = useState("");
  const [billNbUser, setBillNbUser] = useState("");
  const [billNbPass, setBillNbPass] = useState("");

  // Update states
  const [upName, setUpName] = useState("");
  const [upEmail, setUpEmail] = useState("");
  const [upPin, setUpPin] = useState("");

  // Delete state
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Intro Splash timer & cached session load
  useEffect(() => {
    // Load local storage session caching
    const cachedUser = localStorage.getItem("hdfc_logged_in_user");
    if (cachedUser) {
      try {
        setUser(JSON.parse(cachedUser));
      } catch (e) {
        localStorage.removeItem("hdfc_logged_in_user");
      }
    }

    // Deactivate intro splash screen after progress animations finish
    const splashTimer = setTimeout(() => {
      setIsIntro(false);
    }, 2200);

    return () => clearTimeout(splashTimer);
  }, []);

  const triggerAlert = (type: "success" | "error" | "info", message: string) => {
    if (type === "success") {
      setSuccessMsg(message);
      setErrorMsg(null);
      setInfoMsg(null);
    } else if (type === "error") {
      setErrorMsg(message);
      setSuccessMsg(null);
      setInfoMsg(null);
    } else {
      setInfoMsg(message);
      setSuccessMsg(null);
      setErrorMsg(null);
    }
  };

  const clearAlerts = () => {
    setSuccessMsg(null);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginAcc.trim() || !loginPin.trim()) {
      triggerAlert("error", "⚠️ All fields are mandatory.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountNumber: loginAcc.trim(), pin: loginPin.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        localStorage.setItem("hdfc_logged_in_user", JSON.stringify(data.user));
        triggerAlert("success", `👋 Welcome back, ${data.user.Name}!`);
        setLoginAcc("");
        setLoginPin("");
      } else {
        triggerAlert("error", `❌ ${data.message || "Invalid credentials."}`);
      }
    } catch (err) {
      triggerAlert("error", "❌ Failed to connect to server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPin.trim()) {
      triggerAlert("error", "⚠️ Please fill in all fields.");
      return;
    }
    if (regAge < 18) {
      triggerAlert("error", "Sorry, you cannot create your account. (Age must be 18 or above)");
      return;
    }
    if (!/^\d{4}$/.test(regPin)) {
      triggerAlert("error", "Sorry, you cannot create your account. (PIN must be exactly 4 digits)");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName.trim(),
          age: regAge,
          email: regEmail.trim(),
          pin: regPin.trim()
        })
      });
      const data = await res.json();
      if (data.success) {
        setNewlyCreatedCard(data.user);
        triggerAlert("success", "🎉 Account Has Been Created Successfully.");
        setRegName("");
        setRegAge(18);
        setRegEmail("");
        setRegPin("");
      } else {
        triggerAlert("error", `❌ ${data.message}`);
      }
    } catch (err) {
      triggerAlert("error", "❌ Server connection failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setNewlyCreatedCard(null);
    clearAlerts();
    localStorage.removeItem("hdfc_logged_in_user");
  };

  const executeTransaction = async (txData: any) => {
    if (!user) return;
    setIsLoading(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountNumber: user["Account Number"],
          ...txData
        })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        localStorage.setItem("hdfc_logged_in_user", JSON.stringify(data.user));
        return { success: true, message: data.message };
      } else {
        triggerAlert("error", `❌ ${data.message}`);
        return { success: false };
      }
    } catch (err) {
      triggerAlert("error", "❌ Transaction failed to submit.");
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseFloat(depAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      triggerAlert("error", "⚠️ Amount must be greater than zero.");
      return;
    }
    if (amountVal > 10000) {
      triggerAlert("error", "sorry The Amount Is Too Much You Can Deposit Below 10000.");
      return;
    }

    let payload: any = { type: "deposit", amount: amountVal, payMethod: depMethod };

    if (depMethod === "UPI") {
      if (!depUpi.trim() || !depUpi.includes("@")) {
        triggerAlert("error", "⚠️ Please enter a valid UPI ID (e.g. name@bank).");
        return;
      }
      payload.upiId = depUpi.trim();
    } else if (depMethod === "Debit Card" || depMethod === "Credit Card") {
      if (depCardNum.replace(/\s/g, "").length < 12 || !depCardExpiry || depCardCvv.length !== 3) {
        triggerAlert("error", "⚠️ Invalid Card Parameters. Verify Card Number, Expiry, and CVV.");
        return;
      }
      payload.cardNumber = depCardNum;
      payload.cardHolder = depCardHolder;
      payload.cardExpiry = depCardExpiry;
      payload.cardCvv = depCardCvv;
    } else if (depMethod === "Net Banking") {
      if (!depNbUser.trim() || !depNbPass) {
        triggerAlert("error", "⚠️ Net Banking secure authorization is required.");
        return;
      }
      payload.bankName = depBankSelect;
      payload.username = depNbUser;
      payload.password = depNbPass;
    }

    const res = await executeTransaction(payload);
    if (res && res.success) {
      triggerAlert("success", `🎉 Amount Deposited Successfully. Added $${amountVal.toLocaleString()}.00 via ${depMethod}!`);
      setDepAmount("");
      setDepUpi("");
      setDepCardNum("");
      setDepCardHolder("");
      setDepCardExpiry("");
      setDepCardCvv("");
      setDepNbUser("");
      setDepNbPass("");
    }
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const amountVal = parseFloat(withAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      triggerAlert("error", "⚠️ Amount must be greater than zero.");
      return;
    }
    if (user.Balance < amountVal) {
      triggerAlert("error", "Sorry You Don't Have That Much money.");
      return;
    }

    const res = await executeTransaction({ type: "withdraw", amount: amountVal });
    if (res && res.success) {
      triggerAlert("success", `💸 Amount Withdrew Successfully. Withdrew $${amountVal.toLocaleString()}.00!`);
      setWithAmount("");
    }
  };

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const amountVal = parseFloat(transAmount);
    if (!transRecipient.trim()) {
      triggerAlert("error", "⚠️ Recipient account number is required.");
      return;
    }
    if (transRecipient.trim() === user["Account Number"]) {
      triggerAlert("error", "⚠️ You cannot transfer funds to your own account.");
      return;
    }
    if (isNaN(amountVal) || amountVal <= 0) {
      triggerAlert("error", "⚠️ Please specify an amount greater than zero.");
      return;
    }
    if (user.Balance < amountVal) {
      triggerAlert("error", "❌ Insufficient funds for this transaction.");
      return;
    }

    const res = await executeTransaction({ 
      type: "transfer", 
      amount: amountVal, 
      recipientAccountNumber: transRecipient.trim() 
    });
    if (res && res.success) {
      triggerAlert("success", `✅ Successfully transferred $${amountVal.toLocaleString()}.00 to Account ${transRecipient.trim()}!`);
      setTransRecipient("");
      setTransAmount("");
    }
  };

  const handleBillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const amountVal = parseFloat(billAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      triggerAlert("error", "⚠️ Please specify a payment amount greater than zero.");
      return;
    }
    if (user.Balance < amountVal) {
      triggerAlert("error", "❌ Insufficient funds to make this payment.");
      return;
    }

    let payload: any = { 
      type: "billPay", 
      amount: amountVal, 
      biller: billBiller, 
      payChannel: billChannel 
    };

    if (billChannel === "UPI") {
      if (!billUpi.trim() || !billUpi.includes("@")) {
        triggerAlert("error", "⚠️ Please enter a valid UPI ID to authorize.");
        return;
      }
      payload.upiId = billUpi.trim();
    } else if (billChannel === "Linked HDFC Debit Card" || billChannel === "Pre-saved Credit Card") {
      if (billCardNum.replace(/\s/g, "").length < 12 || billCardCvv.length !== 3) {
        triggerAlert("error", "⚠️ Please enter valid card confirmation details (Card Number & 3-Digit CVV).");
        return;
      }
      payload.cardNumber = billCardNum;
      payload.cardCvv = billCardCvv;
    } else if (billChannel === "HDFC Net Banking Portal") {
      if (!billNbUser.trim() || !billNbPass) {
        triggerAlert("error", "⚠️ Customer ID and IPIN are required to authenticate Net Banking.");
        return;
      }
      payload.username = billNbUser;
      payload.password = billNbPass;
    }

    const res = await executeTransaction(payload);
    if (res && res.success) {
      triggerAlert("success", `🎉 Payment of $${amountVal.toLocaleString()}.00 to ${billBiller} processed successfully!`);
      setBillAmount("");
      setBillUpi("");
      setBillCardNum("");
      setBillCardCvv("");
      setBillNbUser("");
      setBillNbPass("");
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (!upName.trim() && !upEmail.trim() && !upPin.trim()) {
      triggerAlert("info", "No changes detected.");
      return;
    }

    if (upPin.trim() && !/^\d{4}$/.test(upPin.trim())) {
      triggerAlert("error", "⚠️ PIN update failed. PIN must be exactly 4 digits.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountNumber: user["Account Number"],
          newName: upName.trim() || undefined,
          newEmail: upEmail.trim() || undefined,
          newPin: upPin.trim() || undefined
        })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        localStorage.setItem("hdfc_logged_in_user", JSON.stringify(data.user));
        triggerAlert("success", "✅ Details Updated Successfully.");
        setUpName("");
        setUpEmail("");
        setUpPin("");
      } else {
        triggerAlert("error", `❌ ${data.message}`);
      }
    } catch (err) {
      triggerAlert("error", "❌ Connection failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !confirmDelete) return;

    setIsLoading(true);
    try {
      const res = await fetch("/api/profile", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountNumber: user["Account Number"] })
      });
      const data = await res.json();
      if (data.success) {
        handleLogout();
        alert("Account Deleted Successfully.");
      } else {
        triggerAlert("error", `❌ ${data.message}`);
      }
    } catch (err) {
      triggerAlert("error", "❌ Connection failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyAccountNumber = () => {
    if (!user) return;
    navigator.clipboard.writeText(user["Account Number"]);
    triggerAlert("success", "📋 Account number copied to clipboard!");
  };

  // Card interactive mouse movements for 3D Parallax Tilt
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * 10; // Max 10 degrees tilt
    const rotateY = ((centerX - x) / centerX) * 10;
    
    card.style.setProperty("--rotateX", `${rotateX}deg`);
    card.style.setProperty("--rotateY", `${rotateY}deg`);
    card.style.setProperty("--mouseX", `${(x / rect.width) * 100}%`);
    card.style.setProperty("--mouseY", `${(y / rect.height) * 100}%`);
  };

  const handleCardMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    card.style.setProperty("--rotateX", "0deg");
    card.style.setProperty("--rotateY", "0deg");
  };

  return (
    <>
      {/* INTRO SPLASH SCREEN LOADER */}
      {isIntro && (
        <div className="intro-splash">
          <div className="intro-card-skeleton">
            <div className="intro-card-skeleton-inner">
              <div className="intro-logo-anim">
                <span className="shimmer-letter letter-w">H</span>
                <span className="shimmer-letter letter-w">D</span>
                <span className="shimmer-letter letter-w">F</span>
                <span className="shimmer-letter letter-w">C</span>
                <span className="shimmer-letter">&nbsp;</span>
                <span className="shimmer-letter letter-b">B</span>
                <span className="shimmer-letter letter-b">A</span>
                <span className="shimmer-letter letter-r">N</span>
                <span className="shimmer-letter letter-r">K</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CORE SIDEBAR LAYOUT */}
      <div className="app-layout">
        {/* SIDEBAR NAVIGATION */}
        <aside className="app-sidebar">
          <div className="sidebar-header">
            {/* Logo Section */}
            <div className="app-title-container">
              <div className="app-title" style={{ fontSize: "2rem", marginTop: 0 }}>
                <span className="logo-white">HDFC</span> <span className="logo-blue">BA</span><span className="logo-red">NK</span>
              </div>
              <div className="app-subtitle" style={{ fontSize: "0.7rem", letterSpacing: "1px" }}>
                Premium Digital Portal
              </div>
            </div>

            <h3 className="sidebar-menu-title">MENU</h3>
            <div className="sidebar-menu">
              <button 
                className={`sidebar-menu-item ${sidebarMenu === "Dashboard & Login" ? "active" : ""}`}
                onClick={() => { setSidebarMenu("Dashboard & Login"); clearAlerts(); }}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard & Login</span>
              </button>
              <button 
                className={`sidebar-menu-item ${sidebarMenu === "Create Account" ? "active" : ""}`}
                onClick={() => { setSidebarMenu("Create Account"); clearAlerts(); }}
              >
                <UserPlus size={18} />
                <span>Create Account</span>
              </button>
            </div>
          </div>

          {/* Sidebar Footer Cache Session */}
          {user && (
            <div className="sidebar-footer">
              <div className="sidebar-holder-info">
                Holder: <strong>{user.Name}</strong>
              </div>
              <div className="sidebar-holder-info" style={{ fontFamily: "monospace", fontSize: "0.85rem" }}>
                Account: <code>{user["Account Number"]}</code>
              </div>
              <button className="btn" style={{ marginTop: "10px" }} onClick={handleLogout}>
                <span><LogOut size={14} /> Log Out of Session</span>
              </button>
            </div>
          )}
        </aside>

        {/* MAIN CONTENT SPACE */}
        <main className="app-main">
          <div className="content-container">
            {/* Header titles */}
            <div className="app-title-container">
              <div className="app-title">
                <span className="logo-white">HDFC</span> <span className="logo-blue">BA</span><span className="logo-red">NK</span>
              </div>
              <div className="app-subtitle">Premium Digital Account Management</div>
            </div>

            {/* Feedback alerts */}
            {successMsg && (
              <div className="alert alert-success">
                <CheckCircle2 size={18} />
                <span>{successMsg}</span>
              </div>
            )}
            {errorMsg && (
              <div className="alert alert-error">
                <AlertCircle size={18} />
                <span>{errorMsg}</span>
              </div>
            )}
            {infoMsg && (
              <div className="alert alert-info">
                <Info size={18} />
                <span>{infoMsg}</span>
              </div>
            )}

            {/* CREATE ACCOUNT ROUTE */}
            {sidebarMenu === "Create Account" && (
              <div className="glass-card">
                {newlyCreatedCard ? (
                  <div>
                    <h3>🎉 Account Setup Successful</h3>
                    <p style={{ marginBottom: "20px" }}>Your HDFC Premium Account has been verified. Copied ledger credential card:</p>

                    <div className="hdfc-credit-card-container">
                      <div 
                        className="hdfc-credit-card" 
                        onMouseMove={handleCardMouseMove}
                        onMouseLeave={handleCardMouseLeave}
                        style={{ cursor: "default" }}
                      >
                        <div className="card-top">
                          <div className="card-chip"></div>
                          <div className="card-logo">
                            <span className="logo-white">HDFC</span>&nbsp;<span className="logo-blue">BA</span><span className="logo-red">NK</span>
                          </div>
                        </div>
                        <div className="card-number">ACC: {newlyCreatedCard["Account Number"]}</div>
                        <div className="card-footer">
                          <div className="card-holder-section">
                            <span className="card-lbl">ACCOUNT HOLDER</span>
                            <span className="card-val">{newlyCreatedCard.Name}</span>
                          </div>
                          <div className="card-balance-section">
                            <span className="card-lbl">INITIAL BALANCE</span>
                            <span className="card-val green-glow">$0.00</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="glass-card" style={{ borderColor: "var(--accent-red)", background: "rgba(227, 30, 36, 0.05)", padding: "16px" }}>
                      <p style={{ color: "var(--accent-red)", fontWeight: "bold", margin: 0 }}>
                        ⚠️ IMPORTANT: Please copy down your Account Number. You will need it to log in.
                      </p>
                    </div>

                    <button className="btn" onClick={() => { setNewlyCreatedCard(null); setSidebarMenu("Dashboard & Login"); }}>
                      <span>Proceed to Login</span>
                    </button>
                  </div>
                ) : (
                  <div>
                    <h3>🆕 Open Premium Account</h3>
                    <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
                      Provide details to initialize your HDFC Premium Account immediately.
                    </p>

                    <form onSubmit={handleRegister}>
                      <div className="form-group">
                        <label htmlFor="regName">Full Name</label>
                        <input 
                          id="regName"
                          className="input-field" 
                          type="text" 
                          placeholder="e.g. Rahul Sharma" 
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                        />
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label htmlFor="regAge">Age</label>
                          <input 
                            id="regAge"
                            className="input-field" 
                            type="number" 
                            min={0}
                            max={120}
                            value={regAge}
                            onChange={(e) => setRegAge(parseInt(e.target.value) || 0)}
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor="regPin">4-Digit Security PIN</label>
                          <input 
                            id="regPin"
                            className="input-field" 
                            type="password" 
                            maxLength={4}
                            placeholder="Only digits" 
                            value={regPin}
                            onChange={(e) => setRegPin(e.target.value.replace(/\D/g, ""))}
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label htmlFor="regEmail">Email Address</label>
                        <input 
                          id="regEmail"
                          className="input-field" 
                          type="email" 
                          placeholder="e.g. rahul@example.com" 
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                        />
                      </div>

                      <button className="btn" type="submit" disabled={isLoading}>
                        <span>{isLoading ? "Submitting Application..." : "Submit Application"}</span>
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* DASHBOARD & LOGIN ROUTE */}
            {sidebarMenu === "Dashboard & Login" && (
              <div>
                {!user ? (
                  /* LOGIN SCREEN */
                  <div className="glass-card">
                    <h3 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <Lock size={20} style={{ color: "var(--accent-blue)" }} />
                      Secure Access Portal
                    </h3>
                    <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
                      Input your HDFC credentials to access account operations.
                    </p>

                    <form onSubmit={handleLogin}>
                      <div className="form-group">
                        <label htmlFor="loginAcc">Account Number</label>
                        <input 
                          id="loginAcc"
                          className="input-field" 
                          type="text" 
                          placeholder="Enter Account Number" 
                          value={loginAcc}
                          onChange={(e) => setLoginAcc(e.target.value)}
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="loginPin">Security PIN</label>
                        <input 
                          id="loginPin"
                          className="input-field" 
                          type="password" 
                          maxLength={4}
                          placeholder="Enter PIN" 
                          value={loginPin}
                          onChange={(e) => setLoginPin(e.target.value)}
                        />
                      </div>

                      <button className="btn" type="submit" disabled={isLoading}>
                        <span>{isLoading ? "Authorizing..." : "Authorize Session"}</span>
                      </button>
                    </form>
                  </div>
                ) : (
                  /* LOGGED IN ACCOUNT CONTENT */
                  <div>
                    {/* 3D TILT CREDIT CARD WIDGET */}
                    <div className="hdfc-credit-card-container">
                      <div 
                        className="hdfc-credit-card" 
                        onMouseMove={handleCardMouseMove}
                        onMouseLeave={handleCardMouseLeave}
                        onClick={copyAccountNumber} 
                        title="Click to copy Account Number"
                      >
                        <div className="card-top">
                          <div className="card-chip"></div>
                          <div className="card-logo">
                            <span className="logo-white">HDFC</span>&nbsp;<span className="logo-blue">BA</span><span className="logo-red">NK</span>
                          </div>
                        </div>
                        <div className="card-number">ACC: {user["Account Number"]}</div>
                        <div className="card-footer">
                          <div className="card-holder-section">
                            <span className="card-lbl">ACCOUNT HOLDER</span>
                            <span className="card-val">{user.Name}</span>
                          </div>
                          <div className="card-balance-section">
                            <span className="card-lbl">AVAILABLE BALANCE</span>
                            <span className="card-val green-glow">
                              ${user.Balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* OPERATION TABS (Streamlit equivalent st.tabs styling) */}
                    <div className="st-tabs-container">
                      <button 
                        className={`st-tab ${activeTab === "transactions" ? "active" : ""}`}
                        onClick={() => { setActiveTab("transactions"); clearAlerts(); }}
                      >
                        <ArrowRightLeft size={16} />
                        <span>Transactions</span>
                      </button>
                      <button 
                        className={`st-tab ${activeTab === "payTransfer" ? "active" : ""}`}
                        onClick={() => { setActiveTab("payTransfer"); clearAlerts(); }}
                      >
                        <Send size={16} />
                        <span>Pay & Transfer</span>
                      </button>
                      <button 
                        className={`st-tab ${activeTab === "details" ? "active" : ""}`}
                        onClick={() => { setActiveTab("details"); clearAlerts(); }}
                      >
                        <User size={16} />
                        <span>View Details</span>
                      </button>
                      <button 
                        className={`st-tab ${activeTab === "updateProfile" ? "active" : ""}`}
                        onClick={() => { setActiveTab("updateProfile"); clearAlerts(); }}
                      >
                        <Settings size={16} />
                        <span>Update Details</span>
                      </button>
                      <button 
                        className={`st-tab ${activeTab === "closeAccount" ? "active" : ""}`}
                        onClick={() => { setActiveTab("closeAccount"); clearAlerts(); }}
                      >
                        <AlertTriangle size={16} style={{ color: "var(--rose)" }} />
                        <span>Close Account</span>
                      </button>
                    </div>

                    {/* TAB 1: TRANSACTIONS (DEPOSIT / WITHDRAWAL) */}
                    {activeTab === "transactions" && (
                      <div className="glass-card animate-slide-up">
                        <h3>Execute Transaction</h3>
                        
                        <div className="radio-select-group">
                          <input 
                            type="radio" 
                            id="tx-op-dep" 
                            name="tx-op-type" 
                            className="radio-select-input"
                            checked={depMethod !== "Withdraw"} 
                            onChange={() => setDepMethod("UPI")} 
                          />
                          <label htmlFor="tx-op-dep" className="radio-select-label">Deposit Funds</label>

                          <input 
                            type="radio" 
                            id="tx-op-with" 
                            name="tx-op-type" 
                            className="radio-select-input"
                            checked={depMethod === "Withdraw"} 
                            onChange={() => setDepMethod("Withdraw")} 
                          />
                          <label htmlFor="tx-op-with" className="radio-select-label">Withdraw Funds</label>
                        </div>

                        {depMethod !== "Withdraw" ? (
                          /* DEPOSIT PANEL */
                          <form onSubmit={handleDepositSubmit}>
                            <div className="alert alert-info">
                              <Info size={16} />
                              <span>💡 Deposit Limit: Up to $10,000 per transaction.</span>
                            </div>

                            <div className="form-group">
                              <label htmlFor="depMethodSelect">Select Deposit Channel / Payment Method:</label>
                              <select 
                                id="depMethodSelect"
                                className="select-field" 
                                value={depMethod} 
                                onChange={(e) => setDepMethod(e.target.value)}
                              >
                                <option value="UPI">UPI</option>
                                <option value="Debit Card">Debit Card</option>
                                <option value="Credit Card">Credit Card</option>
                                <option value="Net Banking">Net Banking</option>
                              </select>
                            </div>

                            <div className="form-group">
                              <label htmlFor="depAmountInput">Deposit Amount ($)</label>
                              <input 
                                id="depAmountInput"
                                className="input-field" 
                                type="number" 
                                min={1}
                                max={10000}
                                placeholder="Enter deposit amount" 
                                value={depAmount}
                                onChange={(e) => setDepAmount(e.target.value)}
                              />
                            </div>

                            {/* Payment method forms */}
                            {depMethod === "UPI" && (
                              <div className="form-group animate-slide-up">
                                <label htmlFor="depUpiInput">Enter UPI ID</label>
                                <input 
                                  id="depUpiInput"
                                  className="input-field" 
                                  type="text" 
                                  placeholder="e.g. 9876543210@ybl" 
                                  value={depUpi}
                                  onChange={(e) => setDepUpi(e.target.value)}
                                />
                              </div>
                            )}

                            {(depMethod === "Debit Card" || depMethod === "Credit Card") && (
                              <div className="animate-slide-up">
                                <div className="form-row">
                                  <div className="form-group">
                                    <label htmlFor="depCardNumInput">Card Number</label>
                                    <input 
                                      id="depCardNumInput"
                                      className="input-field" 
                                      type="text" 
                                      maxLength={19}
                                      placeholder="1234 5678 1234 5678" 
                                      value={depCardNum}
                                      onChange={(e) => setDepCardNum(e.target.value)}
                                    />
                                  </div>
                                  <div className="form-group">
                                    <label htmlFor="depCardHolderInput">Cardholder Name</label>
                                    <input 
                                      id="depCardHolderInput"
                                      className="input-field" 
                                      type="text" 
                                      placeholder="Rahul Sharma" 
                                      value={depCardHolder}
                                      onChange={(e) => setDepCardHolder(e.target.value)}
                                    />
                                  </div>
                                </div>
                                <div className="form-row">
                                  <div className="form-group">
                                    <label htmlFor="depCardExpiryInput">Expiry Date</label>
                                    <input 
                                      id="depCardExpiryInput"
                                      className="input-field" 
                                      type="text" 
                                      maxLength={5}
                                      placeholder="MM/YY" 
                                      value={depCardExpiry}
                                      onChange={(e) => setDepCardExpiry(e.target.value)}
                                    />
                                  </div>
                                  <div className="form-group">
                                    <label htmlFor="depCardCvvInput">CVV</label>
                                    <input 
                                      id="depCardCvvInput"
                                      className="input-field" 
                                      type="password" 
                                      maxLength={3}
                                      placeholder="123" 
                                      value={depCardCvv}
                                      onChange={(e) => setDepCardCvv(e.target.value.replace(/\D/g, ""))}
                                    />
                                  </div>
                                </div>
                              </div>
                            )}

                            {depMethod === "Net Banking" && (
                              <div className="animate-slide-up">
                                <div className="form-group">
                                  <label htmlFor="depBankSelect">Select Bank Portal:</label>
                                  <select 
                                    id="depBankSelect"
                                    className="select-field" 
                                    value={depBankSelect} 
                                    onChange={(e) => setDepBankSelect(e.target.value)}
                                  >
                                    <option value="State Bank of India">State Bank of India</option>
                                    <option value="ICICI Bank">ICICI Bank</option>
                                    <option value="Axis Bank">Axis Bank</option>
                                    <option value="HDFC NetBanking Core">HDFC NetBanking Core</option>
                                  </select>
                                </div>
                                <div className="form-row">
                                  <div className="form-group">
                                    <label htmlFor="depNbUserInput">Net Banking Customer ID / Username</label>
                                    <input 
                                      id="depNbUserInput"
                                      className="input-field" 
                                      type="text" 
                                      placeholder="Enter Username" 
                                      value={depNbUser}
                                      onChange={(e) => setDepNbUser(e.target.value)}
                                    />
                                  </div>
                                  <div className="form-group">
                                    <label htmlFor="depNbPassInput">Net Banking Secure Password</label>
                                    <input 
                                      id="depNbPassInput"
                                      className="input-field" 
                                      type="password" 
                                      placeholder="Enter Password" 
                                      value={depNbPass}
                                      onChange={(e) => setDepNbPass(e.target.value)}
                                    />
                                  </div>
                                </div>
                              </div>
                            )}

                            <button className="btn" type="submit" disabled={isLoading}>
                              <span>Submit Deposit Request</span>
                            </button>
                          </form>
                        ) : (
                          /* WITHDRAWAL PANEL */
                          <form onSubmit={handleWithdrawSubmit}>
                            <div className="alert alert-info">
                              <Info size={16} />
                              <span>💡 Available Balance: ${user.Balance.toLocaleString()}.00</span>
                            </div>

                            <div className="form-group">
                              <label htmlFor="withAmountInput">Withdrawal Amount ($)</label>
                              <input 
                                id="withAmountInput"
                                className="input-field" 
                                type="number" 
                                min={1}
                                placeholder="Enter withdrawal amount" 
                                value={withAmount}
                                onChange={(e) => setWithAmount(e.target.value)}
                              />
                            </div>

                            <button className="btn" type="submit" disabled={isLoading}>
                              <span>Submit Withdrawal</span>
                            </button>
                          </form>
                        )}
                      </div>
                    )}

                    {/* TAB 2: PAY & TRANSFER */}
                    {activeTab === "payTransfer" && (
                      <div className="glass-card animate-slide-up">
                        <h3>Pay & Transfer Services</h3>
                        
                        <div className="radio-select-group">
                          <input 
                            type="radio" 
                            id="pay-op-trans" 
                            name="pay-op-type" 
                            className="radio-select-input"
                            checked={billAmount === ""} 
                            onChange={() => setBillAmount("")} 
                          />
                          <label htmlFor="pay-op-trans" className="radio-select-label">Transfer to HDFC Account</label>

                          <input 
                            type="radio" 
                            id="pay-op-bills" 
                            name="pay-op-type" 
                            className="radio-select-input"
                            checked={billAmount !== ""} 
                            onChange={() => setBillAmount("0")} 
                          />
                          <label htmlFor="pay-op-bills" className="radio-select-label">Pay Utility Bills</label>
                        </div>

                      {billAmount === "" ? (
                        /* ACCOUNT TRANSFER FORM */
                        <form onSubmit={handleTransferSubmit}>
                          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "15px" }}>
                            Instantly send money to any other registered HDFC account holder.
                          </p>

                          <div className="form-group">
                            <label htmlFor="transRecipientInput">Recipient Account Number</label>
                            <input 
                              id="transRecipientInput"
                              className="input-field" 
                              type="text" 
                              placeholder="e.g. aB1!2c3" 
                              value={transRecipient}
                              onChange={(e) => setTransRecipient(e.target.value)}
                            />
                          </div>

                          <div className="form-group">
                            <label htmlFor="transAmountInput">Amount to Transfer ($)</label>
                            <input 
                              id="transAmountInput"
                              className="input-field" 
                              type="number" 
                              min={1}
                              placeholder="Enter transfer amount" 
                              value={transAmount}
                              onChange={(e) => setTransAmount(e.target.value)}
                            />
                          </div>

                          <button className="btn" type="submit" disabled={isLoading}>
                            <span>Confirm & Complete Transfer</span>
                          </button>
                        </form>
                      ) : (
                        /* UTILITY BILLS PAYMENT */
                        <form onSubmit={handleBillSubmit}>
                          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "15px" }}>
                            Complete direct utility bill payments using secure channels.
                          </p>

                          <div className="form-group">
                            <label htmlFor="billChannelSelect">Select Payment Source / Channel:</label>
                            <select 
                              id="billChannelSelect"
                              className="select-field" 
                              value={billChannel} 
                              onChange={(e) => setBillChannel(e.target.value)}
                            >
                              <option value="Linked HDFC Debit Card">Linked HDFC Debit Card</option>
                              <option value="UPI">UPI</option>
                              <option value="HDFC Net Banking Portal">HDFC Net Banking Portal</option>
                              <option value="Pre-saved Credit Card">Pre-saved Credit Card</option>
                            </select>
                          </div>

                          <div className="form-group">
                            <label htmlFor="billerSelect">Select Biller / Service Provider:</label>
                            <select 
                              id="billerSelect"
                              className="select-field" 
                              value={billBiller} 
                              onChange={(e) => setBillBiller(e.target.value)}
                            >
                              <option value="HDFC Credit Card Bill Payment">HDFC Credit Card Bill Payment</option>
                              <option value="Tata Power (Electricity)">Tata Power (Electricity)</option>
                              <option value="Airtel Fiber (Internet/Wifi)">Airtel Fiber (Internet/Wifi)</option>
                              <option value="Municipal Corporation (Water Supply)">Municipal Corporation (Water Supply)</option>
                            </select>
                          </div>

                          <div className="form-group">
                            <label htmlFor="billAmountInput">Bill Payment Amount ($)</label>
                            <input 
                              id="billAmountInput"
                              className="input-field" 
                              type="number" 
                              min={1}
                              placeholder="Enter bill amount" 
                              value={billAmount === "0" ? "" : billAmount}
                              onChange={(e) => setBillAmount(e.target.value)}
                            />
                          </div>

                          {/* Dynamic Auth fields */}
                          {billChannel === "UPI" && (
                            <div className="form-group animate-slide-up">
                              <label htmlFor="billUpiInput">Enter UPI ID to Authorize Payment</label>
                              <input 
                                id="billUpiInput"
                                className="input-field" 
                                type="text" 
                                placeholder="e.g. username@ybl" 
                                value={billUpi}
                                onChange={(e) => setBillUpi(e.target.value)}
                              />
                            </div>
                          )}

                          {(billChannel === "Linked HDFC Debit Card" || billChannel === "Pre-saved Credit Card") && (
                            <div className="animate-slide-up">
                              <div className="form-row">
                                <div className="form-group">
                                  <label htmlFor="billCardInput">Enter Card Number</label>
                                  <input 
                                    id="billCardInput"
                                    className="input-field" 
                                    type="text" 
                                    placeholder="•••• •••• •••• 1234" 
                                    value={billCardNum}
                                    onChange={(e) => setBillCardNum(e.target.value)}
                                  />
                                </div>
                                <div className="form-group">
                                  <label htmlFor="billCvvInput">Enter 3-Digit CVV</label>
                                  <input 
                                    id="billCvvInput"
                                    className="input-field" 
                                    type="password" 
                                    maxLength={3}
                                    placeholder="•••" 
                                    value={billCardCvv}
                                    onChange={(e) => setBillCardCvv(e.target.value.replace(/\D/g, ""))}
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                          {billChannel === "HDFC Net Banking Portal" && (
                            <div className="animate-slide-up">
                              <div className="form-row">
                                <div className="form-group">
                                  <label htmlFor="billNbUserInput">Net Banking Customer ID</label>
                                  <input 
                                    id="billNbUserInput"
                                    className="input-field" 
                                    type="text" 
                                    placeholder="Enter Customer ID" 
                                    value={billNbUser}
                                    onChange={(e) => setBillNbUser(e.target.value)}
                                  />
                                </div>
                                <div className="form-group">
                                  <label htmlFor="billNbPassInput">Net Banking Secure IPIN</label>
                                  <input 
                                    id="billNbPassInput"
                                    className="input-field" 
                                    type="password" 
                                    placeholder="Enter IPIN" 
                                    value={billNbPass}
                                    onChange={(e) => setBillNbPass(e.target.value)}
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                          <button className="btn" type="submit" disabled={isLoading}>
                            <span>Complete Bill Payment</span>
                          </button>
                        </form>
                      )}
                    </div>
                  )}

                  {/* TAB 3: DETAILS */}
                  {activeTab === "details" && (
                    <div className="animate-slide-up">
                      {/* Summary */}
                      <div className="glass-card">
                        <h3>HDFC Account Summary</h3>
                        
                        <div className="info-row">
                          <span className="info-label">Account Holder Name</span>
                          <span className="info-value">{user.Name}</span>
                        </div>
                        <div className="info-row">
                          <span className="info-label">Registered Age</span>
                          <span className="info-value">{user.Age} Years</span>
                        </div>
                        <div className="info-row">
                          <span className="info-label">Primary Email Address</span>
                          <span className="info-value">{user.Email}</span>
                        </div>
                        <div className="info-row">
                          <span className="info-label">Unique Account ID</span>
                          <span className="info-value blue-bold">{user["Account Number"]}</span>
                        </div>
                        <div className="info-row">
                          <span className="info-label">Current Ledger Balance</span>
                          <span className="info-value highlight">${user.Balance.toLocaleString()}.00</span>
                        </div>
                      </div>

                      {/* Saved methods */}
                      <div className="glass-card">
                        <h3>Saved Secure Payment Methods</h3>
                        
                        {!user.SavedMethods.Card && !user.SavedMethods.UPI && !user.SavedMethods.NetBanking ? (
                          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                            No saved payment methods found. Make a transaction to save parameters.
                          </p>
                        ) : (
                          <>
                            {user.SavedMethods.Card && (
                              <div className="saved-credential-box">
                                <span className="saved-credential-title">💳 Saved Credit/Debit Card</span>
                                <div className="saved-credential-info">
                                  Card Number: <span>•••• •••• •••• {user.SavedMethods.Card.Number.replace(/\s/g, "").slice(-4)}</span><br />
                                  Expiry Date: <span>{user.SavedMethods.Card.Expiry || "MM/YY"}</span>
                                </div>
                              </div>
                            )}
                            {user.SavedMethods.UPI && (
                              <div className="saved-credential-box">
                                <span className="saved-credential-title">📱 Saved UPI ID</span>
                                <div className="saved-credential-info">
                                  UPI Address: <span>{user.SavedMethods.UPI}</span>
                                </div>
                              </div>
                            )}
                            {user.SavedMethods.NetBanking && (
                              <div className="saved-credential-box">
                                <span className="saved-credential-title">💻 Saved Net Banking Credentials</span>
                                <div className="saved-credential-info">
                                  Authorized Bank: <span>{user.SavedMethods.NetBanking.Bank}</span><br />
                                  Customer ID: <span>{user.SavedMethods.NetBanking.Username}</span>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>

                      {/* Ledger History */}
                      <div className="glass-card">
                        <h3>Account Ledger History</h3>
                        
                        {(!user.Transactions || user.Transactions.length === 0) ? (
                          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                            No recorded transactions found for this account.
                          </p>
                        ) : (
                          [...user.Transactions].reverse().map((tx, idx) => {
                            const isCredit = tx.Type === "Deposit" || tx.Type === "Transfer In";
                            return (
                              <div className="ledger-item animate-slide-up" key={idx}>
                                <div className="ledger-left">
                                  <div className="ledger-title-line">
                                    <span className="ledger-title">{tx.Type}</span>
                                    <span className="ledger-time">{tx.Timestamp}</span>
                                  </div>
                                  <div className="ledger-subtext">{tx.Detail} • via {tx.Channel}</div>
                                </div>
                                <span className={`ledger-amount ${isCredit ? "credit" : "debit"}`}>
                                  {isCredit ? "+" : "-"}${tx.Amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: UPDATE DETAILS */}
                  {activeTab === "updateProfile" && (
                    <div className="glass-card animate-slide-up">
                      <h3>Modify Account Details</h3>
                      <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "20px" }}>
                        Fields left blank will retain their current values. Account parameters like Age and Balance are fixed.
                      </p>

                      <form onSubmit={handleProfileUpdate}>
                        <div className="form-row" style={{ marginBottom: "20px" }}>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label>Registered Holder Name</label>
                            <input 
                              className="input-field" 
                              type="text" 
                              value={user.Name} 
                              disabled 
                              style={{ opacity: 0.6, cursor: "not-allowed", backgroundColor: "rgba(255,255,255,0.02)" }}
                            />
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "4px", display: "block" }}>
                              🔒 Locked • KYC Verified
                            </span>
                          </div>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label>Account Holder Age</label>
                            <input 
                              className="input-field" 
                              type="text" 
                              value={`${user.Age} Years`} 
                              disabled 
                              style={{ opacity: 0.6, cursor: "not-allowed", backgroundColor: "rgba(255,255,255,0.02)" }}
                            />
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "4px", display: "block" }}>
                              🔒 Locked • KYC Verified
                            </span>
                          </div>
                        </div>

                        <div className="form-group">
                          <label htmlFor="upEmailInput">Change Email <span style={{ textTransform: "none" }}>(Current: {user.Email})</span></label>
                          <input 
                            id="upEmailInput"
                            className="input-field" 
                            type="email" 
                            placeholder="Enter new email" 
                            value={upEmail}
                            onChange={(e) => setUpEmail(e.target.value)}
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor="upPinInput">Change PIN (Leave blank to keep current)</label>
                          <input 
                            id="upPinInput"
                            className="input-field" 
                            type="password" 
                            maxLength={4}
                            placeholder="Enter 4-digit PIN" 
                            value={upPin}
                            onChange={(e) => setUpPin(e.target.value.replace(/\D/g, ""))}
                          />
                        </div>

                        <button className="btn" type="submit" disabled={isLoading}>
                          <span>Confirm Changes</span>
                        </button>
                      </form>
                    </div>
                  )}

                  {/* TAB 5: DELETE ACCOUNT */}
                  {activeTab === "closeAccount" && (
                    <div className="glass-card animate-slide-up">
                      <h3>Request Account Deletion</h3>
                      
                      <div style={{ border: "1px solid #3f1a1d", padding: "15px", borderRadius: "8px", backgroundColor: "rgba(227, 30, 36, 0.05)", marginBottom: "20px" }}>
                        <p style={{ color: "#ff6b6b", margin: 0, fontWeight: "500", fontSize: "0.9rem" }}>
                          ⚠️ WARNING: Deleting your account will immediately freeze access and permanently delete records. Please withdraw all funds beforehand.
                        </p>
                      </div>

                      <form onSubmit={handleDeleteAccount}>
                        <label className="checkbox-wrap">
                          <input 
                            type="checkbox" 
                            checked={confirmDelete}
                            onChange={(e) => setConfirmDelete(e.target.checked)}
                          />
                          <span>Yes, I want to permanently terminate my HDFC Bank account.</span>
                        </label>

                        <button className="btn btn-destructive" type="submit" disabled={!confirmDelete || isLoading}>
                          <span>Permanently Close Account</span>
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  </>
  );
}
