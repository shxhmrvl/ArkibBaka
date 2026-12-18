import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom/client";
import "./style.css";
import {
  Coins, TrendingUp, TrendingDown, ArrowUpDown, Wallet, KeyRound,
  User, LogIn, LogOut, UserPlus, ShieldAlert, X, Copy, Ticket,
  MessageCircle, Sparkles, ArrowRight, Search, Check, Send, LifeBuoy,
  Clock, ShieldCheck, Menu, Bell, CheckCheck, Trash2, Activity,
  Flame, Repeat, Landmark, Lock, Unlock, RefreshCw, ArrowUpRight,
  ArrowDownLeft, Layers, Database, BarChart2, Target, Ban, Gift,
  Users, Calendar, Award, BellRing, Calculator, CheckCircle2, Link
} from "lucide-react";

// ADMINISTRATIVE & SUPPORT CONFIGURATION
const ADMIN_PIN = "200200";
const SUPPORT_EMAIL = "shhmrvl@gmail.com";
const WHATSAPP_PHONE = "018-3915460";
const WHATSAPP_LINK =
  "https://wa.me/60183915460?text=Hello%20Admin,%20I%20would%20like%20to%20purchase%20a%20BakaCoin%20(BKC)%20Deposit%20PIN.";

const TOTAL_MAX_SUPPLY = 1000000;
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;
const MONTH_MS = 30 * DAY_MS;

const REWARD_CONFIG = {
  daily: { amount: 2.5, cooldownMs: DAY_MS, label: "Daily Check-In" },
  weekly: { amount: 15.0, cooldownMs: WEEK_MS, label: "Weekly Loyalty" },
  monthly: { amount: 60.0, cooldownMs: MONTH_MS, label: "Monthly Genesis" }
};

const REFERRAL_REWARDS = {
  inviterSignupBkc: 10.0,
  inviteeWelcomeBkc: 5.0,
  inviterFirstTradeBkc: 5.0
};

// STAKING VAULTS (CALIBRATED FOR CENT-LEVEL ASSET ENTRY)
const STAKING_POOLS = [
  {
    id: "flex",
    name: "Flexible Liquidity Vault",
    apy: 8,
    lockDays: 0,
    minStake: 20,
    badge: "Instant Redemption",
    desc: "Withdraw principal and accrued yield at any time with zero lock-up penalty."
  },
  {
    id: "growth30",
    name: "Growth Validator 30D",
    apy: 18,
    lockDays: 30,
    minStake: 100,
    badge: "Standard Tier",
    desc: "Balanced staking allocation with a 30-day maturity horizon."
  },
  {
    id: "diamond90",
    name: "Institutional Node 90D",
    apy: 32,
    lockDays: 90,
    minStake: 500,
    badge: "Maximum APY",
    desc: "Highest network yield tier reserved for long-term BKC validators."
  }
];

// ATOMIC LOCAL STORAGE HELPERS
const loadStorage = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};

const saveStorage = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
};

// UNIVERSAL CLIPBOARD HELPER
const copyToClipboard = (text, onSuccess) => {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(text)
      .then(() => onSuccess && onSuccess())
      .catch(() => fallbackCopy(text, onSuccess));
  } else {
    fallbackCopy(text, onSuccess);
  }
};

const fallbackCopy = (text, onSuccess) => {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed";
  textArea.style.left = "-9999px";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand("copy");
    if (onSuccess) onSuccess();
  } catch (err) {
    console.error("Clipboard copy failed", err);
  }
  document.body.removeChild(textArea);
};

// CRYPTO & CODE GENERATORS
const genPinWithVal = (value) =>
  `BK${value}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

const genWalletAddress = () => {
  const p1 = Math.random().toString(36).substring(2, 6).toUpperCase();
  const p2 = Math.floor(1000 + Math.random() * 9000);
  const p3 = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `BKC${p1}${p2}${p3}`;
};

const genReferralCode = () =>
  `BKC-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

const genTxHash = () => {
  let hex = "";
  for (let i = 0; i < 14; i++) {
    hex += Math.floor(Math.random() * 16).toString(16).toUpperCase();
  }
  return `0xBKC${hex}`;
};

const formatCountdown = (ms) => {
  if (ms <= 0) return "Ready";
  const totalSec = Math.ceil(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(
    2,
    "0"
  )}:${String(secs).padStart(2, "0")}`;
};

// INITIAL LOW-CENT MARKET DATA (STARTING AT RM 0.0500 / 5 SEN)
const buildInitialCandles = () => {
  const closes = [
    0.036, 0.0372, 0.0368, 0.0385, 0.0394, 0.0389, 0.0405, 0.0412,
    0.0408, 0.042, 0.0431, 0.0426, 0.044, 0.0452, 0.0448, 0.0465,
    0.0472, 0.0469, 0.0481, 0.0488, 0.0482, 0.0494, 0.0506, 0.05
  ];
  return closes.map((close, idx) => {
    const open = idx === 0 ? 0.0355 : closes[idx - 1];
    const high = +Math.max(open, close, close * 1.018).toFixed(4);
    const low = +Math.min(open, close, close * 0.982).toFixed(4);
    return {
      time: `T-${closes.length - idx}`,
      open: +open.toFixed(4),
      high,
      low,
      close: +close.toFixed(4)
    };
  });
};

const INITIAL_MARKET = {
  price: 0.05,
  openPrice: 0.042,
  high24h: 0.0545,
  low24h: 0.0355,
  volumeMyr: 2480.5,
  circulatingBkc: 145000,
  tradingFeePercent: 0.5,
  autoTick: true,
  candles: buildInitialCandles()
};

const INITIAL_TX = [
  {
    txHash: "0xBKC9F2A18D4E011",
    type: "GENESIS_MINT",
    from: "GENESIS_VAULT",
    to: "LIQUIDITY_POOL",
    bkcAmount: 145000,
    myrAmount: 7250,
    feeMyr: 0,
    priceAtTx: 0.05,
    status: "CONFIRMED",
    note: "Initial network liquidity allocation at RM 0.0500",
    createdAt: "Genesis Block"
  }
];

function App() {
  // USER ACCOUNTS & SESSION
  const [usersDb, setUsersDb] = useState(() =>
    loadStorage("bakacoin_users_v3", [])
  );
  const [currentUsername, setCurrentUsername] = useState(() =>
    loadStorage("bakacoin_session_v3", "")
  );
  const currentUser =
    usersDb.find((u) => u.username === currentUsername) || null;

  // MARKET, ORDERS, ALERTS, LEDGER, STAKING, WITHDRAWALS
  const [market, setMarket] = useState(() =>
    loadStorage("bakacoin_market_v3", INITIAL_MARKET)
  );
  const [limitOrders, setLimitOrders] = useState(() =>
    loadStorage("bakacoin_limit_orders_v3", [])
  );
  const [priceAlerts, setPriceAlerts] = useState(() =>
    loadStorage("bakacoin_alerts_v3", [])
  );
  const [txLedger, setTxLedger] = useState(() =>
    loadStorage("bakacoin_tx_v3", INITIAL_TX)
  );
  const [stakes, setStakes] = useState(() =>
    loadStorage("bakacoin_stakes_v3", [])
  );
  const [withdraws, setWithdraws] = useState(() =>
    loadStorage("bakacoin_withdraws_v3", [])
  );

  // PINS, AUDIT, NOTIFICATIONS, TICKETS, SETTINGS
  const [pinDb, setPinDb] = useState(() =>
    loadStorage("bakacoin_pins_v3", [
      { code: "BK5-8888-9999", value: 5, status: "AVAILABLE" },
      { code: "BK10-1111-2222", value: 10, status: "AVAILABLE" },
      { code: "BK50-3333-4444", value: 50, status: "AVAILABLE" }
    ])
  );
  const [auditLogs, setAuditLogs] = useState(() =>
    loadStorage("bakacoin_audit_v3", [
      {
        id: 1,
        action: "NETWORK_INITIALIZED",
        actor: "SYSTEM",
        details: "BakaCoin Institutional Terminal v3 initialized at RM 0.0500/BKC.",
        date: new Date().toLocaleString("en-MY")
      }
    ])
  );
  const [notifications, setNotifications] = useState(() =>
    loadStorage("bakacoin_notifications_v3", [
      {
        id: 1,
        targetUser: "all",
        title: "Welcome to BakaCoin Exchange",
        message:
          "Trade BKC starting from RM 0.0500, claim Daily/Weekly/Monthly allocations, and earn referral rewards.",
        read: false,
        date: "Today"
      }
    ])
  );
  const [supportTickets, setSupportTickets] = useState(() =>
    loadStorage("bakacoin_tickets_v3", [])
  );
  const [storeSettings, setStoreSettings] = useState(() =>
    loadStorage("bakacoin_settings_v3", {
      announcement:
        "BakaCoin (BKC) Early Access Live: Entry price RM 0.0500. Claim Daily, Weekly & Monthly BKC allocations and invite partners for +10 BKC per signup.",
      announcementActive: true,
      maintenance: false
    })
  );

  // NAVIGATION & MODALS
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const [showAuth, setShowAuth] = useState(false);
  const [authTab, setAuthTab] = useState("login");
  const [authForm, setAuthForm] = useState({
    user: "",
    pass: "",
    referralCode: "",
    err: ""
  });

  const [showRedeem, setShowRedeem] = useState(false);
  const [inputPin, setInputPin] = useState("");

  const [showDashboard, setShowDashboard] = useState(false);
  const [dashboardTab, setDashboardTab] = useState("overview");
  const [selectedTx, setSelectedTx] = useState(null);

  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    name: "",
    email: "",
    category: "Deposit PIN / Wallet Inquiry",
    message: ""
  });
  const [isSendingTicket, setIsSendingTicket] = useState(false);

  // TERMINAL & INTERACTIVE TOOL STATES
  const [chartMode, setChartMode] = useState("candle"); // "candle" | "area"
  const [chartWindow, setChartWindow] = useState(24); // 12 | 24 | 30
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [orderType, setOrderType] = useState("market"); // "market" | "limit"
  const [tradeSide, setTradeSide] = useState("buy"); // "buy" | "sell"
  const [tradeInput, setTradeInput] = useState("");
  const [limitPriceInput, setLimitPriceInput] = useState("");

  const [calcMyr, setCalcMyr] = useState("5.00");
  const [calcBkc, setCalcBkc] = useState("100.0000");

  const [alertForm, setAlertForm] = useState({
    condition: "ABOVE",
    targetPrice: ""
  });

  const [transferForm, setTransferForm] = useState({
    recipient: "",
    amount: "",
    note: ""
  });

  const [stakePoolModal, setStakePoolModal] = useState(null);
  const [stakeAmountInput, setStakeAmountInput] = useState("");
  const [withdrawForm, setWithdrawForm] = useState({
    amountMyr: "",
    bankName: "Maybank",
    accountNo: "",
    accountHolder: ""
  });

  const [ledgerFilter, setLedgerFilter] = useState("ALL");
  const [ledgerSearch, setLedgerSearch] = useState("");

  // ADMIN PORTAL STATES
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminTab, setAdminTab] = useState("analytics");
  const [adminPriceInput, setAdminPriceInput] = useState("");
  const [adminFeeInput, setAdminFeeInput] = useState(
    String(market.tradingFeePercent ?? 0.5)
  );
  const [customPinVal, setCustomPinVal] = useState("100");
  const [airdropForm, setAirdropForm] = useState({ username: "", bkc: "100" });
  const [restoreInput, setRestoreInput] = useState("");

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toast, setToast] = useState("");
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3600);
  };

  // DETECT REFERRAL CODE FROM URL (?ref=BKC-XXXXX)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get("ref");
      if (ref && ref.trim()) {
        setAuthForm((prev) => ({
          ...prev,
          referralCode: ref.trim().toUpperCase()
        }));
      }
    } catch {}
  }, []);

  // PERSISTENCE
  useEffect(() => saveStorage("bakacoin_users_v3", usersDb), [usersDb]);
  useEffect(() => saveStorage("bakacoin_session_v3", currentUsername), [currentUsername]);
  useEffect(() => saveStorage("bakacoin_market_v3", market), [market]);
  useEffect(() => saveStorage("bakacoin_limit_orders_v3", limitOrders), [limitOrders]);
  useEffect(() => saveStorage("bakacoin_alerts_v3", priceAlerts), [priceAlerts]);
  useEffect(() => saveStorage("bakacoin_tx_v3", txLedger), [txLedger]);
  useEffect(() => saveStorage("bakacoin_stakes_v3", stakes), [stakes]);
  useEffect(() => saveStorage("bakacoin_withdraws_v3", withdraws), [withdraws]);
  useEffect(() => saveStorage("bakacoin_pins_v3", pinDb), [pinDb]);
  useEffect(() => saveStorage("bakacoin_audit_v3", auditLogs), [auditLogs]);
  useEffect(() => saveStorage("bakacoin_notifications_v3", notifications), [notifications]);
  useEffect(() => saveStorage("bakacoin_tickets_v3", supportTickets), [supportTickets]);
  useEffect(() => saveStorage("bakacoin_settings_v3", storeSettings), [storeSettings]);

  // REAL-TIME 1-SECOND CLOCK FOR STAKING & REWARD COOLDOWNS
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // APPEND NEW OHLC CANDLE TO MARKET
  const pushCandleToMarket = (prev, nextPrice, extraVolume = 0, extraCirculating = 0) => {
    const open = prev.price;
    const close = Math.max(0.005, +nextPrice.toFixed(4));
    const wickUp = Math.max(open, close) * (1 + Math.random() * 0.014);
    const wickDown = Math.min(open, close) * (1 - Math.random() * 0.014);
    const timeStr = new Date().toLocaleTimeString("en-MY", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    const newCandle = {
      time: timeStr,
      open: +open.toFixed(4),
      high: +wickUp.toFixed(4),
      low: +Math.max(0.005, wickDown).toFixed(4),
      close
    };
    return {
      ...prev,
      price: close,
      high24h: Math.max(prev.high24h, newCandle.high),
      low24h: Math.min(prev.low24h, newCandle.low),
      volumeMyr: +(prev.volumeMyr + extraVolume).toFixed(2),
      circulatingBkc: +(prev.circulatingBkc + extraCirculating).toFixed(4),
      candles: [...(prev.candles || []).slice(-29), newCandle]
    };
  };

  // LIVE MARKET TICKER (EVERY 3.5 SECONDS)
  useEffect(() => {
    if (!market.autoTick) return;
    const id = setInterval(() => {
      setMarket((prev) => {
        const delta = (Math.random() - 0.49) * 0.032; // ±1.6% micro fluctuation
        return pushCandleToMarket(prev, prev.price * (1 + delta));
      });
    }, 3500);
    return () => clearInterval(id);
  }, [market.autoTick]);

  // PRICE ALERTS WATCHER
  useEffect(() => {
    const triggered = priceAlerts.filter(
      (a) =>
        a.status === "ACTIVE" &&
        ((a.condition === "ABOVE" && market.price >= a.targetPrice) ||
          (a.condition === "BELOW" && market.price <= a.targetPrice))
    );
    if (triggered.length === 0) return;

    const triggeredIds = new Set(triggered.map((t) => t.id));
    setPriceAlerts((prev) =>
      prev.map((a) =>
        triggeredIds.has(a.id)
          ? { ...a, status: "TRIGGERED", triggeredAt: new Date().toLocaleTimeString("en-MY") }
          : a
      )
    );
    triggered.forEach((a) => {
      pushNotification(
        a.username,
        "Price Alert Triggered",
        `BKC/MYR reached RM ${market.price.toFixed(4)} (Target: ${a.condition} RM ${a.targetPrice.toFixed(4)}).`
      );
    });
    showToast(
      `Price Alert Triggered: BKC/MYR is now RM ${market.price.toFixed(4)}.`
    );
  }, [market.price, priceAlerts]);

  // AUTOMATIC LIMIT ORDER MATCHING ENGINE
  useEffect(() => {
    const matched = limitOrders.filter(
      (o) =>
        o.status === "OPEN" &&
        ((o.side === "buy" && market.price <= o.targetPrice) ||
          (o.side === "sell" && market.price >= o.targetPrice))
    );
    if (matched.length === 0) return;

    const feeRateNow = (market.tradingFeePercent || 0) / 100;
    const matchedIds = new Set(matched.map((m) => m.id));
    const execPrice = market.price;

    setLimitOrders((prev) =>
      prev.map((o) =>
        matchedIds.has(o.id)
          ? {
              ...o,
              status: "FILLED",
              filledPrice: execPrice,
              filledAt: new Date().toLocaleString("en-MY")
            }
          : o
      )
    );

    const newTxs = [];
    const newNotifs = [];
    let addedVol = 0;
    let addedCirc = 0;

    setUsersDb((prevUsers) => {
      let updated = [...prevUsers];
      matched.forEach((ord) => {
        if (ord.side === "buy") {
          const fee = +(ord.amountMyr * feeRateNow).toFixed(2);
          const netMyr = ord.amountMyr - fee;
          const bkcBought = +(netMyr / execPrice).toFixed(4);
          addedVol += ord.amountMyr;
          addedCirc += bkcBought;

          const buyer = updated.find((u) => u.username === ord.username);
          const payRefBonus =
            buyer && !buyer.firstTradeReferralPaid && buyer.referredBy;

          updated = updated.map((u) => {
            if (u.username === ord.username) {
              return {
                ...u,
                bkcBalance: +(u.bkcBalance + bkcBought).toFixed(4),
                totalInvestedMyr: +((u.totalInvestedMyr || 0) + ord.amountMyr).toFixed(2),
                totalBoughtBkc: +((u.totalBoughtBkc || 0) + bkcBought).toFixed(4),
                firstTradeReferralPaid: u.firstTradeReferralPaid || Boolean(payRefBonus)
              };
            }
            if (payRefBonus && u.username === buyer.referredBy) {
              return {
                ...u,
                bkcBalance: +(u.bkcBalance + REFERRAL_REWARDS.inviterFirstTradeBkc).toFixed(4),
                referralEarnedBkc: +((u.referralEarnedBkc || 0) + REFERRAL_REWARDS.inviterFirstTradeBkc).toFixed(4)
              };
            }
            return u;
          });

          if (payRefBonus) {
            addedCirc += REFERRAL_REWARDS.inviterFirstTradeBkc;
            newNotifs.push({
              id: Date.now() + Math.random(),
              targetUser: buyer.referredBy,
              title: "Referral Trade Commission Credited",
              message: `Your invited partner ${buyer.username} completed their first trade. You earned +${REFERRAL_REWARDS.inviterFirstTradeBkc.toFixed(2)} BKC.`,
              read: false,
              date: new Date().toLocaleTimeString("en-MY", { hour: "2-digit", minute: "2-digit" })
            });
          }

          newTxs.push({
            txHash: genTxHash(),
            type: "LIMIT_BUY",
            from: "ORDER_BOOK",
            to: ord.walletAddress,
            bkcAmount: bkcBought,
            myrAmount: ord.amountMyr,
            feeMyr: fee,
            priceAtTx: execPrice,
            status: "CONFIRMED",
            note: `Limit Buy ${ord.id} executed at RM ${execPrice.toFixed(4)}`,
            createdAt: new Date().toLocaleString("en-MY")
          });
          newNotifs.push({
            id: Date.now() + Math.random(),
            targetUser: ord.username,
            title: "Limit Buy Filled",
            message: `Order ${ord.id} acquired ${bkcBought} BKC at RM ${execPrice.toFixed(4)}.`,
            read: false,
            date: new Date().toLocaleTimeString("en-MY", { hour: "2-digit", minute: "2-digit" })
          });
        } else {
          const grossMyr = +(ord.bkcAmount * execPrice).toFixed(2);
          const fee = +(grossMyr * feeRateNow).toFixed(2);
          const netMyr = +(grossMyr - fee).toFixed(2);
          addedVol += grossMyr;

          updated = updated.map((u) =>
            u.username === ord.username
              ? { ...u, myrBalance: +(u.myrBalance + netMyr).toFixed(2) }
              : u
          );

          newTxs.push({
            txHash: genTxHash(),
            type: "LIMIT_SELL",
            from: ord.walletAddress,
            to: "ORDER_BOOK",
            bkcAmount: ord.bkcAmount,
            myrAmount: netMyr,
            feeMyr: fee,
            priceAtTx: execPrice,
            status: "CONFIRMED",
            note: `Limit Sell ${ord.id} executed at RM ${execPrice.toFixed(4)}`,
            createdAt: new Date().toLocaleString("en-MY")
          });
          newNotifs.push({
            id: Date.now() + Math.random(),
            targetUser: ord.username,
            title: "Limit Sell Filled",
            message: `Order ${ord.id} sold ${ord.bkcAmount} BKC for RM ${netMyr.toFixed(2)}.`,
            read: false,
            date: new Date().toLocaleTimeString("en-MY", { hour: "2-digit", minute: "2-digit" })
          });
        }
      });
      return updated;
    });

    if (newTxs.length > 0) setTxLedger((prev) => [...newTxs, ...prev]);
    if (newNotifs.length > 0) setNotifications((prev) => [...newNotifs, ...prev]);
    if (addedVol > 0 || addedCirc > 0) {
      setMarket((prev) => ({
        ...prev,
        volumeMyr: +(prev.volumeMyr + addedVol).toFixed(2),
        circulatingBkc: +(prev.circulatingBkc + addedCirc).toFixed(4)
      }));
    }
    showToast(`${matched.length} Limit Order(s) matched at RM ${execPrice.toFixed(4)}.`);
  }, [market.price, limitOrders]);

  // OUTSIDE CLICK & ESCAPE HANDLERS
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [menuOpen]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setShowAuth(false);
        setShowRedeem(false);
        setShowDashboard(false);
        setShowTicketModal(false);
        setShowAdmin(false);
        setSelectedTx(null);
        setStakePoolModal(null);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const markNotificationsAsRead = () => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.targetUser === "all" ||
        (currentUser && n.targetUser === currentUser.username)
          ? { ...n, read: true }
          : n
      )
    );
  };

  useEffect(() => {
    if (showDashboard && dashboardTab === "notifications") {
      markNotificationsAsRead();
    }
  }, [showDashboard, dashboardTab]);

  // SYSTEM HELPERS
  const logAuditAction = (action, details = "", actorOverride) => {
    setAuditLogs((prev) => [
      {
        id: Date.now() + Math.random(),
        action,
        actor: actorOverride || currentUsername || "GUEST",
        details,
        date: new Date().toLocaleString("en-MY")
      },
      ...prev
    ]);
  };

  const pushNotification = (targetUser, title, message) => {
    setNotifications((prev) => [
      {
        id: Date.now() + Math.random(),
        targetUser,
        title,
        message,
        read: false,
        date: new Date().toLocaleTimeString("en-MY", {
          hour: "2-digit",
          minute: "2-digit"
        })
      },
      ...prev
    ]);
  };

  const recordLedgerTx = ({
    type,
    from,
    to,
    bkcAmount = 0,
    myrAmount = 0,
    feeMyr = 0,
    priceAtTx = market.price,
    status = "CONFIRMED",
    note = ""
  }) => {
    const entry = {
      txHash: genTxHash(),
      type,
      from,
      to,
      bkcAmount: +Number(bkcAmount).toFixed(4),
      myrAmount: +Number(myrAmount).toFixed(2),
      feeMyr: +Number(feeMyr).toFixed(2),
      priceAtTx: +Number(priceAtTx).toFixed(4),
      status,
      note,
      createdAt: new Date().toLocaleString("en-MY")
    };
    setTxLedger((prev) => [entry, ...prev]);
    return entry;
  };

  const requireUser = (fn) => {
    if (!currentUser) {
      setAuthForm((prev) => ({
        ...prev,
        err: "Authentication required. Please sign in or register an account."
      }));
      setShowAuth(true);
      return;
    }
    if (storeSettings.maintenance && !isAdmin) {
      return showToast(
        "Maintenance Active: Trading and wallet operations are temporarily suspended."
      );
    }
    fn();
  };

  // AUTHENTICATION & REFERRAL SIGNUP ENGINE
  const handleAuthSubmit = (e) => {
    e.preventDefault();
    const u = authForm.user.trim();
    const p = authForm.pass;
    const refInput = authForm.referralCode.trim().toUpperCase();

    if (!u || !p) {
      return setAuthForm({ ...authForm, err: "All required fields must be completed." });
    }
    if (u.length < 3) {
      return setAuthForm({ ...authForm, err: "Username must be at least 3 characters." });
    }

    if (authTab === "register") {
      if (usersDb.some((x) => x.username.toLowerCase() === u.toLowerCase())) {
        return setAuthForm({ ...authForm, err: "Username is already registered." });
      }

      let inviter = null;
      if (refInput) {
        inviter = usersDb.find(
          (x) => (x.referralCode || "").toUpperCase() === refInput
        );
        if (!inviter) {
          return setAuthForm({
            ...authForm,
            err: "Invalid referral code. Leave blank or verify the code."
          });
        }
      }

      const walletAddress = genWalletAddress();
      const referralCode = genReferralCode();
      const welcomeBkc = inviter ? REFERRAL_REWARDS.inviteeWelcomeBkc : 0;

      const newUser = {
        id: `USR-${Date.now()}`,
        username: u,
        password: p,
        myrBalance: 0.0,
        bkcBalance: welcomeBkc,
        totalInvestedMyr: 0.0,
        totalBoughtBkc: 0.0,
        walletAddress,
        referralCode,
        referredBy: inviter ? inviter.username : null,
        referralCount: 0,
        referralEarnedBkc: 0,
        firstTradeReferralPaid: false,
        hasClaimedFirstRechargeBonus: false,
        lastDailyClaimMs: 0,
        dailyStreak: 0,
        lastWeeklyClaimMs: 0,
        lastMonthlyClaimMs: 0,
        recharges: [],
        createdAt: new Date().toLocaleString("en-MY")
      };

      setUsersDb((prev) => {
        const updated = prev.map((usr) =>
          inviter && usr.username === inviter.username
            ? {
                ...usr,
                bkcBalance: +(usr.bkcBalance + REFERRAL_REWARDS.inviterSignupBkc).toFixed(4),
                referralCount: (usr.referralCount || 0) + 1,
                referralEarnedBkc: +(
                  (usr.referralEarnedBkc || 0) + REFERRAL_REWARDS.inviterSignupBkc
                ).toFixed(4)
              }
            : usr
        );
        return [...updated, newUser];
      });

      if (inviter) {
        setMarket((prev) => ({
          ...prev,
          circulatingBkc: +(
            prev.circulatingBkc +
            welcomeBkc +
            REFERRAL_REWARDS.inviterSignupBkc
          ).toFixed(4)
        }));
        recordLedgerTx({
          type: "REFERRAL_REWARD",
          from: "REFERRAL_TREASURY",
          to: inviter.walletAddress,
          bkcAmount: REFERRAL_REWARDS.inviterSignupBkc,
          myrAmount: +(REFERRAL_REWARDS.inviterSignupBkc * market.price).toFixed(2),
          note: `Partner signup reward for inviting ${u}`
        });
        recordLedgerTx({
          type: "REFERRAL_WELCOME",
          from: "REFERRAL_TREASURY",
          to: walletAddress,
          bkcAmount: welcomeBkc,
          myrAmount: +(welcomeBkc * market.price).toFixed(2),
          note: `Welcome referral allocation via ${inviter.referralCode}`
        });
        pushNotification(
          inviter.username,
          "Referral Reward Credited",
          `User ${u} registered using your invite code. +${REFERRAL_REWARDS.inviterSignupBkc.toFixed(
            2
          )} BKC has been credited to your wallet.`
        );
      }

      setCurrentUsername(u);
      setShowAuth(false);
      logAuditAction("WALLET_CREATED", `${u} (${walletAddress})`, u);
      pushNotification(
        u,
        "Account & Wallet Provisioned",
        `Wallet Address: ${walletAddress}. Referral Code: ${referralCode}.${
          welcomeBkc > 0 ? ` Welcome bonus +${welcomeBkc} BKC credited.` : ""
        }`
      );
      showToast(
        inviter
          ? `Account created. +${welcomeBkc} BKC referral welcome bonus credited.`
          : `Account registered successfully. Welcome, ${u}.`
      );
    } else {
      const found = usersDb.find(
        (x) => x.username.toLowerCase() === u.toLowerCase() && x.password === p
      );
      if (!found) {
        return setAuthForm({ ...authForm, err: "Invalid username or password." });
      }
      setCurrentUsername(found.username);
      setShowAuth(false);
      logAuditAction("USER_LOGIN", `Session opened: ${found.username}`, found.username);
      showToast(`Session authenticated. Welcome back, ${found.username}.`);
    }
    setAuthForm({ user: "", pass: "", referralCode: "", err: "" });
  };

  const handleLogout = () => {
    logAuditAction("USER_LOGOUT", `Session closed: ${currentUsername}`);
    setCurrentUsername("");
    setMenuOpen(false);
    setShowDashboard(false);
    showToast("You have been signed out.");
  };

  // DEPOSIT PIN REDEMPTION (MYR + FIRST DEPOSIT BONUS)
  const handleRedeem = (e) => {
    e.preventDefault();
    requireUser(() => {
      const code = inputPin.trim().toUpperCase();
      const target = pinDb.find((p) => p.code.toUpperCase() === code);
      if (!target) return showToast("Invalid Voucher PIN code.");
      if (target.status === "USED") {
        return showToast(`This PIN was already redeemed by ${target.usedBy}.`);
      }

      const isFirstRecharge = !currentUser.hasClaimedFirstRechargeBonus;
      let bonusEarned = 0;
      if (isFirstRecharge) {
        if (target.value >= 100) bonusEarned = +(target.value * 0.1).toFixed(2);
        else if (target.value >= 50) bonusEarned = 5;
        else if (target.value >= 10) bonusEarned = 2;
        else if (target.value >= 5) bonusEarned = 1;
        else if (target.value >= 1) bonusEarned = 0.25;
      }

      const totalCredited = +(target.value + bonusEarned).toFixed(2);
      const rechargeRecord = {
        txId: `TX-DEP-${Date.now()}`,
        pinCode: target.code,
        pinValue: target.value,
        bonusGiven: bonusEarned,
        totalCredited,
        status: "SETTLED",
        date: new Date().toLocaleString("en-MY")
      };

      setUsersDb((prev) =>
        prev.map((u) =>
          u.username === currentUser.username
            ? {
                ...u,
                myrBalance: +(u.myrBalance + totalCredited).toFixed(2),
                hasClaimedFirstRechargeBonus:
                  u.hasClaimedFirstRechargeBonus ||
                  (isFirstRecharge && bonusEarned > 0),
                recharges: [rechargeRecord, ...(u.recharges || [])]
              }
            : u
        )
      );

      setPinDb((prev) =>
        prev.map((p) =>
          p.code.toUpperCase() === code
            ? {
                ...p,
                status: "USED",
                usedBy: currentUser.username,
                usedDate: new Date().toLocaleString("en-MY")
              }
            : p
        )
      );

      recordLedgerTx({
        type: "RECHARGE",
        from: "DEPOSIT_VOUCHER",
        to: currentUser.username,
        myrAmount: totalCredited,
        note: `PIN ${code} settled (First Deposit Bonus: RM ${bonusEarned.toFixed(2)})`
      });
      logAuditAction(
        "MYR_DEPOSIT",
        `PIN ${code} (RM ${target.value}) + Bonus RM ${bonusEarned}`
      );
      pushNotification(
        currentUser.username,
        "MYR Deposit Settled",
        `RM ${totalCredited.toFixed(2)} credited to your fiat wallet (Bonus: RM ${bonusEarned.toFixed(2)}).`
      );

      setInputPin("");
      setShowRedeem(false);
      showToast(
        bonusEarned > 0
          ? `Deposit settled: RM ${target.value} + RM ${bonusEarned.toFixed(2)} welcome bonus.`
          : `Deposit settled: RM ${target.value.toFixed(2)} credited to MYR wallet.`
      );
    });
  };

  // DAILY, WEEKLY & MONTHLY REWARD CLAIMS
  const handleClaimPeriodicReward = (period) => {
    requireUser(() => {
      const cfg = REWARD_CONFIG[period];
      if (!cfg) return;

      const fieldMap = {
        daily: "lastDailyClaimMs",
        weekly: "lastWeeklyClaimMs",
        monthly: "lastMonthlyClaimMs"
      };
      const lastMs = currentUser[fieldMap[period]] || 0;
      const elapsed = nowMs - lastMs;
      if (lastMs > 0 && elapsed < cfg.cooldownMs) {
        return showToast(
          `${cfg.label} cooldown active. Next claim available in ${formatCountdown(
            cfg.cooldownMs - elapsed
          )}.`
        );
      }

      let rewardBkc = cfg.amount;
      let nextStreak = currentUser.dailyStreak || 0;
      let streakBonus = 0;

      if (period === "daily") {
        // Streak continues if claimed within 48 hours of prior daily claim
        nextStreak = lastMs > 0 && elapsed <= DAY_MS * 2 ? nextStreak + 1 : 1;
        if (nextStreak % 7 === 0) {
          streakBonus = 2.5;
          rewardBkc = +(rewardBkc + streakBonus).toFixed(2);
        }
      }

      setUsersDb((prev) =>
        prev.map((u) => {
          if (u.username !== currentUser.username) return u;
          return {
            ...u,
            bkcBalance: +(u.bkcBalance + rewardBkc).toFixed(4),
            [fieldMap[period]]: nowMs,
            dailyStreak: period === "daily" ? nextStreak : u.dailyStreak || 0
          };
        })
      );

      setMarket((prev) => ({
        ...prev,
        circulatingBkc: +(prev.circulatingBkc + rewardBkc).toFixed(4)
      }));

      const txType =
        period === "daily"
          ? "REWARD_DAILY"
          : period === "weekly"
          ? "REWARD_WEEKLY"
          : "REWARD_MONTHLY";

      recordLedgerTx({
        type: txType,
        from: "COMMUNITY_REWARD_POOL",
        to: currentUser.walletAddress,
        bkcAmount: rewardBkc,
        myrAmount: +(rewardBkc * market.price).toFixed(2),
        note: `${cfg.label} allocation claimed${
          streakBonus > 0 ? ` (7-Day Streak Bonus +${streakBonus} BKC)` : ""
        }`
      });
      logAuditAction(
        txType,
        `${currentUser.username} claimed ${rewardBkc} BKC`
      );
      pushNotification(
        currentUser.username,
        `${cfg.label} Claimed`,
        `+${rewardBkc.toFixed(2)} BKC has been credited to your wallet.`
      );
      showToast(
        `${cfg.label} claimed: +${rewardBkc.toFixed(2)} BKC credited.${
          streakBonus > 0 ? " 7-Day Streak Bonus included." : ""
        }`
      );
    });
  };

  // TRADING ENGINE (SPOT MARKET & LIMIT ORDERS IN SEN / RINGGIT)
  const feeRate = (market.tradingFeePercent || 0) / 100;
  const parsedTradeAmt = parseFloat(tradeInput) || 0;
  const effectivePrice =
    orderType === "limit"
      ? parseFloat(limitPriceInput) || market.price
      : market.price;

  const estimatedBuyFee =
    tradeSide === "buy" ? +(parsedTradeAmt * feeRate).toFixed(2) : 0;
  const estimatedBuyBkc =
    tradeSide === "buy" && parsedTradeAmt > 0 && effectivePrice > 0
      ? +((parsedTradeAmt - estimatedBuyFee) / effectivePrice).toFixed(4)
      : 0;

  const estimatedSellGrossMyr =
    tradeSide === "sell" && parsedTradeAmt > 0
      ? +(parsedTradeAmt * effectivePrice).toFixed(2)
      : 0;
  const estimatedSellFee =
    tradeSide === "sell" ? +(estimatedSellGrossMyr * feeRate).toFixed(2) : 0;
  const estimatedSellNetMyr = +(
    estimatedSellGrossMyr - estimatedSellFee
  ).toFixed(2);

  const handleQuickPercent = (pct) => {
    if (!currentUser) return requireUser(() => {});
    if (tradeSide === "buy") {
      const val = +(currentUser.myrBalance * pct).toFixed(2);
      setTradeInput(val > 0 ? String(val) : "");
    } else {
      const val = +(currentUser.bkcBalance * pct).toFixed(4);
      setTradeInput(val > 0 ? String(val) : "");
    }
  };

  const handleExecuteTrade = (e) => {
    e.preventDefault();
    requireUser(() => {
      if (parsedTradeAmt <= 0) {
        return showToast("Please enter a valid transaction amount.");
      }

      if (orderType === "limit") {
        const targetPrice = parseFloat(limitPriceInput);
        if (!Number.isFinite(targetPrice) || targetPrice < 0.005) {
          return showToast("Target price must be at least RM 0.0050.");
        }

        if (tradeSide === "buy") {
          if (parsedTradeAmt < 0.5) return showToast("Minimum Limit Buy is RM 0.50.");
          if (currentUser.myrBalance < parsedTradeAmt) {
            return showToast("Insufficient MYR balance for this limit order.");
          }

          const newOrd = {
            id: `LMT-${Math.floor(10000 + Math.random() * 90000)}`,
            username: currentUser.username,
            walletAddress: currentUser.walletAddress,
            side: "buy",
            amountMyr: +parsedTradeAmt.toFixed(2),
            bkcAmount: 0,
            targetPrice: +targetPrice.toFixed(4),
            status: "OPEN",
            createdAt: new Date().toLocaleString("en-MY")
          };

          setUsersDb((prev) =>
            prev.map((u) =>
              u.username === currentUser.username
                ? { ...u, myrBalance: +(u.myrBalance - parsedTradeAmt).toFixed(2) }
                : u
            )
          );
          setLimitOrders((prev) => [newOrd, ...prev]);
          logAuditAction(
            "LIMIT_BUY_PLACED",
            `${newOrd.id}: RM ${newOrd.amountMyr} @ RM ${newOrd.targetPrice}`
          );
          setTradeInput("");
          return showToast(
            `Limit Buy ${newOrd.id} placed at target RM ${newOrd.targetPrice.toFixed(4)}.`
          );
        } else {
          if (parsedTradeAmt < 1) return showToast("Minimum Limit Sell is 1 BKC.");
          if (currentUser.bkcBalance < parsedTradeAmt) {
            return showToast("Insufficient BKC balance for this limit order.");
          }

          const newOrd = {
            id: `LMT-${Math.floor(10000 + Math.random() * 90000)}`,
            username: currentUser.username,
            walletAddress: currentUser.walletAddress,
            side: "sell",
            amountMyr: 0,
            bkcAmount: +parsedTradeAmt.toFixed(4),
            targetPrice: +targetPrice.toFixed(4),
            status: "OPEN",
            createdAt: new Date().toLocaleString("en-MY")
          };

          setUsersDb((prev) =>
            prev.map((u) =>
              u.username === currentUser.username
                ? { ...u, bkcBalance: +(u.bkcBalance - parsedTradeAmt).toFixed(4) }
                : u
            )
          );
          setLimitOrders((prev) => [newOrd, ...prev]);
          logAuditAction(
            "LIMIT_SELL_PLACED",
            `${newOrd.id}: ${newOrd.bkcAmount} BKC @ RM ${newOrd.targetPrice}`
          );
          setTradeInput("");
          return showToast(
            `Limit Sell ${newOrd.id} placed at target RM ${newOrd.targetPrice.toFixed(4)}.`
          );
        }
      }

      // MARKET ORDER EXECUTION
      if (tradeSide === "buy") {
        if (parsedTradeAmt < 0.5) return showToast("Minimum Market Buy is RM 0.50.");
        if (currentUser.myrBalance < parsedTradeAmt) {
          return showToast("Insufficient MYR balance. Please redeem a deposit PIN.");
        }

        const fee = +(parsedTradeAmt * feeRate).toFixed(2);
        const netMyr = parsedTradeAmt - fee;
        const executionPrice = market.price;
        const bkcBought = +(netMyr / executionPrice).toFixed(4);
        const payRefCommission =
          !currentUser.firstTradeReferralPaid && Boolean(currentUser.referredBy);

        setUsersDb((prev) =>
          prev.map((u) => {
            if (u.username === currentUser.username) {
              return {
                ...u,
                myrBalance: +(u.myrBalance - parsedTradeAmt).toFixed(2),
                bkcBalance: +(u.bkcBalance + bkcBought).toFixed(4),
                totalInvestedMyr: +((u.totalInvestedMyr || 0) + parsedTradeAmt).toFixed(2),
                totalBoughtBkc: +((u.totalBoughtBkc || 0) + bkcBought).toFixed(4),
                firstTradeReferralPaid: u.firstTradeReferralPaid || payRefCommission
              };
            }
            if (payRefCommission && u.username === currentUser.referredBy) {
              return {
                ...u,
                bkcBalance: +(u.bkcBalance + REFERRAL_REWARDS.inviterFirstTradeBkc).toFixed(4),
                referralEarnedBkc: +(
                  (u.referralEarnedBkc || 0) + REFERRAL_REWARDS.inviterFirstTradeBkc
                ).toFixed(4)
              };
            }
            return u;
          })
        );

        const impact = Math.min(0.025, parsedTradeAmt / 1200);
        const extraCirc =
          bkcBought + (payRefCommission ? REFERRAL_REWARDS.inviterFirstTradeBkc : 0);
        setMarket((prev) =>
          pushCandleToMarket(
            prev,
            prev.price * (1 + impact),
            parsedTradeAmt,
            extraCirc
          )
        );

        recordLedgerTx({
          type: "BUY_BKC",
          from: "LIQUIDITY_POOL",
          to: currentUser.walletAddress,
          bkcAmount: bkcBought,
          myrAmount: parsedTradeAmt,
          feeMyr: fee,
          priceAtTx: executionPrice,
          note: `Spot buy ${bkcBought} BKC at RM ${executionPrice.toFixed(4)}`
        });

        if (payRefCommission) {
          const inviterUser = usersDb.find((u) => u.username === currentUser.referredBy);
          if (inviterUser) {
            recordLedgerTx({
              type: "REFERRAL_REWARD",
              from: "REFERRAL_TREASURY",
              to: inviterUser.walletAddress,
              bkcAmount: REFERRAL_REWARDS.inviterFirstTradeBkc,
              myrAmount: +(REFERRAL_REWARDS.inviterFirstTradeBkc * executionPrice).toFixed(2),
              note: `First-trade commission from ${currentUser.username}`
            });
            pushNotification(
              inviterUser.username,
              "Referral Trade Commission Credited",
              `${currentUser.username} completed their first trade. +${REFERRAL_REWARDS.inviterFirstTradeBkc.toFixed(
                2
              )} BKC credited.`
            );
          }
        }

        logAuditAction(
          "SPOT_BUY",
          `${currentUser.username} bought ${bkcBought} BKC (RM ${parsedTradeAmt.toFixed(2)})`
        );
        pushNotification(
          currentUser.username,
          "Buy Order Executed",
          `Acquired ${bkcBought} BKC at RM ${executionPrice.toFixed(4)}.`
        );
        setTradeInput("");
        showToast(`Order executed: Acquired ${bkcBought} BKC at RM ${executionPrice.toFixed(4)}.`);
      } else {
        if (parsedTradeAmt < 1) return showToast("Minimum Market Sell is 1 BKC.");
        if (currentUser.bkcBalance < parsedTradeAmt) {
          return showToast("Insufficient BKC balance.");
        }

        const executionPrice = market.price;
        const grossMyr = +(parsedTradeAmt * executionPrice).toFixed(2);
        const fee = +(grossMyr * feeRate).toFixed(2);
        const netMyr = +(grossMyr - fee).toFixed(2);

        setUsersDb((prev) =>
          prev.map((u) =>
            u.username === currentUser.username
              ? {
                  ...u,
                  bkcBalance: +(u.bkcBalance - parsedTradeAmt).toFixed(4),
                  myrBalance: +(u.myrBalance + netMyr).toFixed(2)
                }
              : u
          )
        );

        const impact = Math.min(0.025, grossMyr / 1200);
        setMarket((prev) =>
          pushCandleToMarket(prev, prev.price * (1 - impact), grossMyr, 0)
        );

        recordLedgerTx({
          type: "SELL_BKC",
          from: currentUser.walletAddress,
          to: "LIQUIDITY_POOL",
          bkcAmount: parsedTradeAmt,
          myrAmount: netMyr,
          feeMyr: fee,
          priceAtTx: executionPrice,
          note: `Spot sell ${parsedTradeAmt} BKC at RM ${executionPrice.toFixed(4)}`
        });
        logAuditAction(
          "SPOT_SELL",
          `${currentUser.username} sold ${parsedTradeAmt} BKC for RM ${netMyr.toFixed(2)}`
        );
        pushNotification(
          currentUser.username,
          "Sell Order Executed",
          `Sold ${parsedTradeAmt} BKC for net proceeds of RM ${netMyr.toFixed(2)}.`
        );
        setTradeInput("");
        showToast(`Order executed: Sold ${parsedTradeAmt} BKC for RM ${netMyr.toFixed(2)}.`);
      }
    });
  };

  const handleCancelLimitOrder = (ord) => {
    if (ord.status !== "OPEN") return;
    setLimitOrders((prev) =>
      prev.map((o) => (o.id === ord.id ? { ...o, status: "CANCELLED" } : o))
    );
    setUsersDb((prev) =>
      prev.map((u) => {
        if (u.username !== ord.username) return u;
        return ord.side === "buy"
          ? { ...u, myrBalance: +(u.myrBalance + ord.amountMyr).toFixed(2) }
          : { ...u, bkcBalance: +(u.bkcBalance + ord.bkcAmount).toFixed(4) };
      })
    );
    logAuditAction("LIMIT_CANCELLED", `Order ${ord.id} cancelled and escrowed funds returned.`);
    showToast(`Limit Order ${ord.id} cancelled. Escrowed balance restored.`);
  };

  // PRICE ALERT CREATION
  const handleCreatePriceAlert = (e) => {
    e.preventDefault();
    requireUser(() => {
      const target = parseFloat(alertForm.targetPrice);
      if (!Number.isFinite(target) || target < 0.005) {
        return showToast("Enter a valid target price (minimum RM 0.0050).");
      }
      const newAlert = {
        id: `ALT-${Date.now()}`,
        username: currentUser.username,
        condition: alertForm.condition,
        targetPrice: +target.toFixed(4),
        status: "ACTIVE",
        createdAt: new Date().toLocaleTimeString("en-MY")
      };
      setPriceAlerts((prev) => [newAlert, ...prev]);
      setAlertForm({ condition: "ABOVE", targetPrice: "" });
      showToast(
        `Price Alert set: Notify when BKC/MYR moves ${newAlert.condition.toLowerCase()} RM ${newAlert.targetPrice.toFixed(4)}.`
      );
    });
  };

  // CONVERTER HANDLERS
  const handleCalcMyrChange = (val) => {
    setCalcMyr(val);
    const num = parseFloat(val);
    if (Number.isFinite(num) && num >= 0 && market.price > 0) {
      setCalcBkc((num / market.price).toFixed(4));
    } else {
      setCalcBkc("");
    }
  };

  const handleCalcBkcChange = (val) => {
    setCalcBkc(val);
    const num = parseFloat(val);
    if (Number.isFinite(num) && num >= 0) {
      setCalcMyr((num * market.price).toFixed(2));
    } else {
      setCalcMyr("");
    }
  };

  // P2P TRANSFER
  const handleTransferBkc = (e) => {
    e.preventDefault();
    requireUser(() => {
      const targetKey = transferForm.recipient.trim();
      const amount = parseFloat(transferForm.amount);
      if (!targetKey || !Number.isFinite(amount) || amount <= 0) {
        return showToast("Provide a valid recipient and transfer amount.");
      }
      if (currentUser.bkcBalance < amount) {
        return showToast("Insufficient BKC balance for this transfer.");
      }

      const recipientUser = usersDb.find(
        (u) =>
          u.username.toLowerCase() === targetKey.toLowerCase() ||
          u.walletAddress.toLowerCase() === targetKey.toLowerCase()
      );
      if (!recipientUser) {
        return showToast("Recipient username or wallet address not found.");
      }
      if (recipientUser.username === currentUser.username) {
        return showToast("Self-transfers are not permitted.");
      }

      setUsersDb((prev) =>
        prev.map((u) => {
          if (u.username === currentUser.username) {
            return { ...u, bkcBalance: +(u.bkcBalance - amount).toFixed(4) };
          }
          if (u.username === recipientUser.username) {
            return { ...u, bkcBalance: +(u.bkcBalance + amount).toFixed(4) };
          }
          return u;
        })
      );

      recordLedgerTx({
        type: "P2P_TRANSFER",
        from: currentUser.walletAddress,
        to: recipientUser.walletAddress,
        bkcAmount: amount,
        myrAmount: +(amount * market.price).toFixed(2),
        note:
          transferForm.note.trim() ||
          `P2P Transfer: ${currentUser.username} to ${recipientUser.username}`
      });
      logAuditAction(
        "P2P_TRANSFER",
        `${currentUser.username} transferred ${amount} BKC to ${recipientUser.username}`
      );
      pushNotification(
        recipientUser.username,
        "Incoming P2P Transfer",
        `Received +${amount} BKC from ${currentUser.username}.`
      );
      setTransferForm({ recipient: "", amount: "", note: "" });
      showToast(`Transfer completed: ${amount} BKC sent to ${recipientUser.username}.`);
    });
  };

  // STAKING ENGINE (10s = 1 SIMULATED DAY FOR LIVE DEMO)
  const calcAccruedReward = (stake) => {
    if (stake.status !== "ACTIVE") return 0;
    const elapsedDays = Math.max(0, (nowMs - stake.lastClaimMs) / 10000);
    return +(stake.amountBkc * (stake.apy / 100) * (elapsedDays / 365)).toFixed(6);
  };

  const handleConfirmStake = (e) => {
    e.preventDefault();
    requireUser(() => {
      if (!stakePoolModal) return;
      const amt = parseFloat(stakeAmountInput);
      if (!Number.isFinite(amt) || amt < stakePoolModal.minStake) {
        return showToast(`Minimum allocation is ${stakePoolModal.minStake} BKC.`);
      }
      if (currentUser.bkcBalance < amt) {
        return showToast("Insufficient BKC balance.");
      }

      const now = Date.now();
      const newStake = {
        id: `STK-${Math.floor(10000 + Math.random() * 90000)}`,
        username: currentUser.username,
        poolId: stakePoolModal.id,
        poolName: stakePoolModal.name,
        apy: stakePoolModal.apy,
        lockDays: stakePoolModal.lockDays,
        amountBkc: +amt.toFixed(4),
        startedAtMs: now,
        lastClaimMs: now,
        unlockAtMs: now + stakePoolModal.lockDays * 10000,
        totalClaimedBkc: 0,
        status: "ACTIVE"
      };

      setUsersDb((prev) =>
        prev.map((u) =>
          u.username === currentUser.username
            ? { ...u, bkcBalance: +(u.bkcBalance - amt).toFixed(4) }
            : u
        )
      );
      setStakes((prev) => [newStake, ...prev]);

      recordLedgerTx({
        type: "STAKE",
        from: currentUser.walletAddress,
        to: `VAULT_${stakePoolModal.id.toUpperCase()}`,
        bkcAmount: amt,
        myrAmount: +(amt * market.price).toFixed(2),
        note: `Allocated ${amt} BKC to ${stakePoolModal.name}`
      });
      logAuditAction("BKC_STAKED", `${currentUser.username} staked ${amt} BKC`);
      setStakeAmountInput("");
      setStakePoolModal(null);
      showToast(`Staking confirmed: ${amt} BKC locked in ${stakePoolModal.name}.`);
    });
  };

  const handleClaimStakeReward = (stake) => {
    requireUser(() => {
      const reward = calcAccruedReward(stake);
      if (reward < 0.0001) {
        return showToast("Accrued yield is below the 0.0001 BKC claim threshold.");
      }

      setUsersDb((prev) =>
        prev.map((u) =>
          u.username === currentUser.username
            ? { ...u, bkcBalance: +(u.bkcBalance + reward).toFixed(6) }
            : u
        )
      );
      setStakes((prev) =>
        prev.map((s) =>
          s.id === stake.id
            ? {
                ...s,
                lastClaimMs: Date.now(),
                totalClaimedBkc: +(s.totalClaimedBkc + reward).toFixed(6)
              }
            : s
        )
      );
      setMarket((prev) => ({
        ...prev,
        circulatingBkc: +(prev.circulatingBkc + reward).toFixed(4)
      }));

      recordLedgerTx({
        type: "STAKE_REWARD",
        from: "STAKING_REWARD_POOL",
        to: currentUser.walletAddress,
        bkcAmount: reward,
        myrAmount: +(reward * market.price).toFixed(2),
        note: `Staking yield claimed from ${stake.poolName}`
      });
      showToast(`Yield claimed: +${reward.toFixed(4)} BKC credited to wallet.`);
    });
  };

  const handleUnstake = (stake) => {
    requireUser(() => {
      if (nowMs < stake.unlockAtMs) {
        const remainSec = Math.ceil((stake.unlockAtMs - nowMs) / 1000);
        return showToast(`Position is locked. Maturity remaining: ${remainSec}s.`);
      }

      const finalReward = calcAccruedReward(stake);
      const totalReturn = +(stake.amountBkc + finalReward).toFixed(6);

      setUsersDb((prev) =>
        prev.map((u) =>
          u.username === currentUser.username
            ? { ...u, bkcBalance: +(u.bkcBalance + totalReturn).toFixed(4) }
            : u
        )
      );
      setStakes((prev) =>
        prev.map((s) =>
          s.id === stake.id
            ? {
                ...s,
                status: "UNSTAKED",
                lastClaimMs: Date.now(),
                totalClaimedBkc: +(s.totalClaimedBkc + finalReward).toFixed(6)
              }
            : s
        )
      );

      recordLedgerTx({
        type: "UNSTAKE",
        from: `VAULT_${stake.poolId.toUpperCase()}`,
        to: currentUser.walletAddress,
        bkcAmount: totalReturn,
        myrAmount: +(totalReturn * market.price).toFixed(2),
        note: `Redeemed ${stake.amountBkc} BKC principal + ${finalReward.toFixed(4)} BKC yield`
      });
      showToast(`Position redeemed: ${totalReturn.toFixed(4)} BKC returned to wallet.`);
    });
  };

  // MYR WITHDRAWAL
  const handleWithdrawSubmit = (e) => {
    e.preventDefault();
    requireUser(() => {
      const amt = parseFloat(withdrawForm.amountMyr);
      if (!Number.isFinite(amt) || amt < 5) {
        return showToast("Minimum MYR withdrawal is RM 5.00.");
      }
      if (currentUser.myrBalance < amt) {
        return showToast("Insufficient MYR balance.");
      }
      if (!withdrawForm.accountNo.trim() || !withdrawForm.accountHolder.trim()) {
        return showToast("Please provide bank account number and holder name.");
      }

      const req = {
        id: `WD-${Math.floor(10000 + Math.random() * 90000)}`,
        username: currentUser.username,
        amountMyr: +amt.toFixed(2),
        bankName: withdrawForm.bankName,
        accountNo: withdrawForm.accountNo.trim(),
        accountHolder: withdrawForm.accountHolder.trim(),
        status: "PENDING",
        createdAt: new Date().toLocaleString("en-MY"),
        processedAt: null
      };

      setUsersDb((prev) =>
        prev.map((u) =>
          u.username === currentUser.username
            ? { ...u, myrBalance: +(u.myrBalance - amt).toFixed(2) }
            : u
        )
      );
      setWithdraws((prev) => [req, ...prev]);

      recordLedgerTx({
        type: "WITHDRAW",
        from: currentUser.username,
        to: `${req.bankName} (${req.accountNo})`,
        myrAmount: amt,
        status: "PENDING",
        note: `Withdrawal request ${req.id}`
      });
      logAuditAction("WITHDRAW_REQUEST", `${currentUser.username} requested RM ${amt.toFixed(2)}`);
      pushNotification(
        currentUser.username,
        "Withdrawal Request Submitted",
        `Request ${req.id} for RM ${amt.toFixed(2)} is awaiting administrative settlement.`
      );
      setWithdrawForm({
        amountMyr: "",
        bankName: "Maybank",
        accountNo: "",
        accountHolder: ""
      });
      showToast(`Withdrawal request ${req.id} submitted for processing.`);
    });
  };

  const handleProcessWithdraw = (wdId, action) => {
    const target = withdraws.find((w) => w.id === wdId);
    if (!target || target.status !== "PENDING") return;
    const newStatus = action === "APPROVE" ? "COMPLETED" : "REJECTED";

    setWithdraws((prev) =>
      prev.map((w) =>
        w.id === wdId
          ? { ...w, status: newStatus, processedAt: new Date().toLocaleString("en-MY") }
          : w
      )
    );

    if (action === "REJECT") {
      setUsersDb((prev) =>
        prev.map((u) =>
          u.username === target.username
            ? { ...u, myrBalance: +(u.myrBalance + target.amountMyr).toFixed(2) }
            : u
        )
      );
      pushNotification(
        target.username,
        "Withdrawal Declined (Refunded)",
        `Request ${wdId} was declined. RM ${target.amountMyr.toFixed(2)} has been refunded to your MYR wallet.`
      );
    } else {
      pushNotification(
        target.username,
        "Withdrawal Settled",
        `RM ${target.amountMyr.toFixed(2)} has been remitted to your ${target.bankName} account.`
      );
    }
    logAuditAction("WITHDRAW_PROCESSED", `${wdId} marked ${newStatus}`, "ADMIN");
    showToast(`Withdrawal ${wdId} marked as ${newStatus}.`);
  };

  // SUPPORT TICKET
  const handleSendTicket = async (e) => {
    e.preventDefault();
    if (!ticketForm.email || !ticketForm.message) {
      return showToast("Email address and message are required.");
    }
    setIsSendingTicket(true);
    const ticketId = `#TKT-${Math.floor(1000 + Math.random() * 9000)}`;
    setSupportTickets((prev) => [
      {
        id: ticketId,
        name: ticketForm.name || currentUser?.username || "Guest",
        email: ticketForm.email,
        category: ticketForm.category,
        message: ticketForm.message,
        status: "OPEN",
        createdAt: new Date().toLocaleString("en-MY")
      },
      ...prev
    ]);

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${SUPPORT_EMAIL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          Ticket_ID: ticketId,
          Sender_Name: ticketForm.name || (currentUser ? currentUser.username : "Guest"),
          Sender_Email: ticketForm.email,
          Category: ticketForm.category,
          Message: ticketForm.message,
          Timestamp: new Date().toLocaleString("en-MY")
        })
      });
      if (res.ok) {
        logAuditAction("TICKET_CREATED", `Support ticket ${ticketId}`);
        showToast(`Support ticket ${ticketId} dispatched to ${SUPPORT_EMAIL}.`);
      } else throw new Error();
    } catch {
      window.open(
        `mailto:${SUPPORT_EMAIL}?subject=[BakaCoin Support ${ticketId}]&body=${encodeURIComponent(
          ticketForm.message
        )}`,
        "_blank"
      );
      showToast(`Support ticket opened for ${SUPPORT_EMAIL}.`);
    } finally {
      setIsSendingTicket(false);
      setShowTicketModal(false);
      setTicketForm({
        name: "",
        email: "",
        category: "Deposit PIN / Wallet Inquiry",
        message: ""
      });
    }
  };

  // ADMIN CONTROLS
  const handleAdminSetPrice = (e) => {
    e.preventDefault();
    const p = parseFloat(adminPriceInput);
    if (!Number.isFinite(p) || p < 0.005) {
      return showToast("Minimum asset price is RM 0.0050.");
    }
    setMarket((prev) => pushCandleToMarket(prev, p));
    logAuditAction("ADMIN_PRICE_SET", `Price updated to RM ${p.toFixed(4)}`, "ADMIN");
    setAdminPriceInput("");
    showToast(`Market price set to RM ${p.toFixed(4)}.`);
  };

  const handleAdminPumpDump = (multiplier) => {
    const nextPrice = Math.max(0.005, +(market.price * multiplier).toFixed(4));
    setMarket((prev) => pushCandleToMarket(prev, nextPrice));
    logAuditAction(
      multiplier > 1 ? "MARKET_SURGE" : "MARKET_CORRECTION",
      `Adjusted price: RM ${nextPrice}`,
      "ADMIN"
    );
    showToast(
      `${multiplier > 1 ? "Market Surge +10%" : "Market Correction -10%"}: RM ${nextPrice.toFixed(4)}`
    );
  };

  const handleAdminAirdrop = (e) => {
    e.preventDefault();
    const targetName = airdropForm.username.trim();
    const amt = parseFloat(airdropForm.bkc);
    if (!targetName || !Number.isFinite(amt) || amt <= 0) {
      return showToast("Enter valid recipient username and BKC allocation.");
    }
    const found = usersDb.find(
      (u) => u.username.toLowerCase() === targetName.toLowerCase()
    );
    if (!found) return showToast("User account not found.");

    setUsersDb((prev) =>
      prev.map((u) =>
        u.username === found.username
          ? { ...u, bkcBalance: +(u.bkcBalance + amt).toFixed(4) }
          : u
      )
    );
    setMarket((prev) => ({
      ...prev,
      circulatingBkc: +(prev.circulatingBkc + amt).toFixed(4)
    }));
    recordLedgerTx({
      type: "AIRDROP",
      from: "TREASURY_ADMIN",
      to: found.walletAddress,
      bkcAmount: amt,
      myrAmount: +(amt * market.price).toFixed(2),
      note: `Treasury allocation to ${found.username}`
    });
    pushNotification(
      found.username,
      "Treasury Allocation Received",
      `+${amt} BKC has been credited to your wallet by Administration.`
    );
    logAuditAction("ADMIN_AIRDROP", `+${amt} BKC to ${found.username}`, "ADMIN");
    setAirdropForm({ username: "", bkc: "100" });
    showToast(`Treasury allocation of ${amt} BKC sent to ${found.username}.`);
  };

  const handleGeneratePin = (val) => {
    const num = parseFloat(val);
    if (!Number.isFinite(num) || num <= 0) return showToast("Invalid PIN value.");
    const code = genPinWithVal(num);
    setPinDb((prev) => [{ code, value: num, status: "AVAILABLE" }, ...prev]);
    logAuditAction("PIN_GENERATED", `Generated RM ${num} PIN: ${code}`, "ADMIN");
    showToast(`PIN RM ${num} generated: ${code}`);
  };

  const handleDeletePin = (code) => {
    setPinDb((prev) => prev.filter((p) => p.code !== code));
    logAuditAction("PIN_DELETED", `Removed PIN: ${code}`, "ADMIN");
    showToast(`PIN ${code} removed.`);
  };

  const exportBackup = () => {
    const backup = {
      platform: "BakaCoinInstitutional",
      version: 3,
      exportedAt: new Date().toISOString(),
      usersDb,
      market,
      limitOrders,
      priceAlerts,
      txLedger,
      stakes,
      withdraws,
      pinDb,
      auditLogs,
      notifications,
      supportTickets,
      storeSettings
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bakacoin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    logAuditAction("BACKUP_EXPORTED", "System snapshot exported.", "ADMIN");
    showToast("JSON system backup downloaded.");
  };

  const restoreBackup = () => {
    try {
      const data = JSON.parse(restoreInput);
      if (!data || !Array.isArray(data.usersDb) || !data.market) {
        throw new Error("Invalid BakaCoin backup schema.");
      }
      if (!window.confirm("Restore system snapshot? Current state will be replaced.")) return;
      if (data.usersDb) setUsersDb(data.usersDb);
      if (data.market) setMarket(data.market);
      if (data.limitOrders) setLimitOrders(data.limitOrders);
      if (data.priceAlerts) setPriceAlerts(data.priceAlerts);
      if (data.txLedger) setTxLedger(data.txLedger);
      if (data.stakes) setStakes(data.stakes);
      if (data.withdraws) setWithdraws(data.withdraws);
      if (data.pinDb) setPinDb(data.pinDb);
      if (data.auditLogs) setAuditLogs(data.auditLogs);
      if (data.notifications) setNotifications(data.notifications);
      if (data.supportTickets) setSupportTickets(data.supportTickets);
      if (data.storeSettings) setStoreSettings(data.storeSettings);
      setRestoreInput("");
      showToast("System backup restored successfully.");
    } catch (err) {
      showToast(err.message || "Invalid backup payload.");
    }
  };

  // DERIVED METRICS
  const priceChangePct =
    ((market.price - market.openPrice) / market.openPrice) * 100;
  const isUp = priceChangePct >= 0;
  const marketCapMyr = market.price * market.circulatingBkc;
  const supplyRatioPct = Math.min(
    100,
    (market.circulatingBkc / TOTAL_MAX_SUPPLY) * 100
  );
  const totalNetworkStakedBkc = stakes
    .filter((s) => s.status === "ACTIVE")
    .reduce((acc, s) => acc + s.amountBkc, 0);

  const myStakes = stakes.filter(
    (s) => currentUser && s.username === currentUser.username
  );
  const myActiveStakes = myStakes.filter((s) => s.status === "ACTIVE");
  const myTotalStakedBkc = myActiveStakes.reduce((acc, s) => acc + s.amountBkc, 0);
  const myOpenLimits = limitOrders.filter(
    (o) => currentUser && o.username === currentUser.username && o.status === "OPEN"
  );
  const myAlerts = priceAlerts.filter(
    (a) => currentUser && a.username === currentUser.username
  );
  const myWithdraws = withdraws.filter(
    (w) => currentUser && w.username === currentUser.username
  );
  const myLedger = txLedger.filter(
    (t) =>
      currentUser &&
      (t.from === currentUser.username ||
        t.to === currentUser.username ||
        t.from === currentUser.walletAddress ||
        t.to === currentUser.walletAddress)
  );
  const myReferrals = usersDb.filter(
    (u) => currentUser && u.referredBy === currentUser.username
  );

  // PORTFOLIO PNL
  const totalHeldBkc = currentUser
    ? currentUser.bkcBalance + myTotalStakedBkc
    : 0;
  const avgEntryPrice =
    currentUser && (currentUser.totalBoughtBkc || 0) > 0
      ? currentUser.totalInvestedMyr / currentUser.totalBoughtBkc
      : 0;
  const unrealizedPnlMyr =
    avgEntryPrice > 0 ? (market.price - avgEntryPrice) * totalHeldBkc : 0;
  const unrealizedPnlPct =
    avgEntryPrice > 0 ? ((market.price - avgEntryPrice) / avgEntryPrice) * 100 : 0;

  const myPortfolioMyr = currentUser
    ? currentUser.myrBalance + totalHeldBkc * market.price
    : 0;

  const myUnreadNotifications = notifications.filter(
    (n) =>
      (n.targetUser === "all" ||
        (currentUser && n.targetUser === currentUser.username)) &&
      !n.read
  ).length;
  const pendingWithdrawsCount = withdraws.filter(
    (w) => w.status === "PENDING"
  ).length;

  const filteredLedger = txLedger.filter((t) => {
    const matchType = ledgerFilter === "ALL" || t.type === ledgerFilter;
    const q = ledgerSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      t.txHash.toLowerCase().includes(q) ||
      t.from.toLowerCase().includes(q) ||
      t.to.toLowerCase().includes(q) ||
      (t.note && t.note.toLowerCase().includes(q));
    return matchType && matchQ;
  });

  const recentMarketTrades = txLedger
    .filter((t) =>
      ["BUY_BKC", "SELL_BKC", "LIMIT_BUY", "LIMIT_SELL"].includes(t.type)
    )
    .slice(0, 7);

  // ORDER BOOK DEPTH (CENTERED ON LOW-CENT MARKET PRICE)
  const askLevels = [0.035, 0.025, 0.018, 0.012, 0.006].map((step, i) => {
    const p = +(market.price * (1 + step)).toFixed(4);
    const size = +(480 + i * 145 + (Math.round(p * 10000) % 90)).toFixed(0);
    return { price: p, size, depthPct: Math.min(100, 25 + i * 16) };
  });
  const bidLevels = [0.006, 0.012, 0.018, 0.025, 0.035].map((step, i) => {
    const p = Math.max(0.005, +(market.price * (1 - step)).toFixed(4));
    const size = +(520 + (4 - i) * 140 + (Math.round(p * 10000) % 85)).toFixed(0);
    return { price: p, size, depthPct: Math.min(100, 90 - i * 15) };
  });

  // SVG CHART GEOMETRY
  const candles = (market.candles || []).slice(-chartWindow);
  const chartW = 640;
  const chartH = 240;
  const padX = 18;
  const padY = 18;
  const allHighs = candles.map((c) => c.high);
  const allLows = candles.map((c) => c.low);
  const minChart = (allLows.length ? Math.min(...allLows) : 0.03) * 0.992;
  const maxChart = (allHighs.length ? Math.max(...allHighs) : 0.06) * 1.008;
  const spanChart = Math.max(0.0005, maxChart - minChart);
  const yOf = (val) =>
    chartH - padY - ((val - minChart) / spanChart) * (chartH - padY * 2);

  const slotW = (chartW - padX * 2) / Math.max(1, candles.length);
  const candleBodyW = Math.max(5, Math.min(16, slotW * 0.58));

  const areaPts = candles.map((c, idx) => ({
    x: padX + idx * slotW + slotW / 2,
    y: yOf(c.close),
    ...c
  }));
  const areaLineD = areaPts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaFillD =
    areaPts.length > 0
      ? `${areaLineD} L ${areaPts[areaPts.length - 1].x.toFixed(1)} ${
          chartH - padY
        } L ${areaPts[0].x.toFixed(1)} ${chartH - padY} Z`
      : "";

  const activeCandle =
    hoveredIdx !== null && candles[hoveredIdx]
      ? candles[hoveredIdx]
      : candles[candles.length - 1];

  const totalFeeRevenue = txLedger.reduce((acc, t) => acc + (t.feeMyr || 0), 0);

  const referralInviteUrl = currentUser
    ? `${window.location.origin}${window.location.pathname}?ref=${currentUser.referralCode}`
    : "";

  // PERIODIC REWARD STATUS CALCULATION
  const getRewardState = (period) => {
    const cfg = REWARD_CONFIG[period];
    const fieldMap = {
      daily: "lastDailyClaimMs",
      weekly: "lastWeeklyClaimMs",
      monthly: "lastMonthlyClaimMs"
    };
    if (!currentUser) {
      return { eligible: false, remainingMs: 0, label: "Sign In Required" };
    }
    const lastMs = currentUser[fieldMap[period]] || 0;
    const elapsed = nowMs - lastMs;
    if (lastMs === 0 || elapsed >= cfg.cooldownMs) {
      return { eligible: true, remainingMs: 0, label: "Available to Claim" };
    }
    const rem = cfg.cooldownMs - elapsed;
    return {
      eligible: false,
      remainingMs: rem,
      label: `Next in ${formatCountdown(rem)}`
    };
  };

  return (
    <div className="app-wrapper">
      {toast && <div className="toast-msg">{toast}</div>}

      {storeSettings.announcementActive && storeSettings.announcement && (
        <div className="announcement-bar mono">{storeSettings.announcement}</div>
      )}

      {storeSettings.maintenance && !isAdmin && (
        <div className="maintenance-banner mono">
          System Maintenance Notice: Market execution and transfers are temporarily paused.
        </div>
      )}

      {/* HEADER NAVIGATION */}
      <header className="navbar-luxury" ref={menuRef}>
        <div
          className="brand-wrapper"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <div className="brand-icon-lux">
            <Coins size={24} />
          </div>
          <div className="brand-meta">
            <h1>BakaCoin Exchange (BKC)</h1>
            <p className="mono">
              RM {market.price.toFixed(4)} •{" "}
              <span style={{ color: isUp ? "var(--emerald)" : "var(--danger)" }}>
                {isUp ? "+" : ""}
                {priceChangePct.toFixed(2)}%
              </span>
            </p>
          </div>
        </div>

        <button
          className="hamburger-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Primary Navigation"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
          {myUnreadNotifications > 0 && (
            <span className="badge-alert-dot">{myUnreadNotifications}</span>
          )}
        </button>

        {menuOpen && (
          <div className="hamburger-dropdown">
            <button
              className="menu-item-btn"
              onClick={() => {
                setMenuOpen(false);
                const el = document.getElementById("rewards-hub");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <div className="item-left">
                <Gift size={16} /> Rewards & Referrals
              </div>
            </button>

            <button
              className="menu-item-btn"
              onClick={() => {
                setMenuOpen(false);
                setShowTicketModal(true);
              }}
            >
              <div className="item-left">
                <LifeBuoy size={16} /> Support Desk
              </div>
            </button>

            {currentUser ? (
              <>
                <button
                  className="menu-item-btn"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowDashboard(true);
                    setDashboardTab("notifications");
                    markNotificationsAsRead();
                  }}
                >
                  <div className="item-left">
                    <Bell size={16} /> Notifications
                  </div>
                  {myUnreadNotifications > 0 && (
                    <span className="bonus-pill-tag">{myUnreadNotifications}</span>
                  )}
                </button>

                <button
                  className="menu-item-btn"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowDashboard(true);
                    setDashboardTab("overview");
                  }}
                >
                  <div className="item-left">
                    <Wallet size={16} /> Portfolio & PnL
                  </div>
                </button>

                <button
                  className="menu-item-btn"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowDashboard(true);
                    setDashboardTab("referrals");
                  }}
                >
                  <div className="item-left">
                    <Users size={16} /> Referral Console
                  </div>
                  <span className="bonus-pill-tag">{currentUser.referralCount || 0}</span>
                </button>

                <button
                  className="menu-item-btn"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowDashboard(true);
                    setDashboardTab("withdraw");
                  }}
                >
                  <div className="item-left">
                    <Landmark size={16} /> Withdraw MYR
                  </div>
                </button>

                <button
                  className="menu-item-btn"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowRedeem(true);
                  }}
                >
                  <div className="item-left">
                    <KeyRound size={16} /> Redeem Deposit PIN
                  </div>
                </button>

                <button
                  className="menu-item-btn"
                  onClick={handleLogout}
                  style={{ color: "var(--danger)" }}
                >
                  <div className="item-left">
                    <LogOut size={16} /> Sign Out ({currentUser.username})
                  </div>
                </button>
              </>
            ) : (
              <>
                <button
                  className="menu-item-btn"
                  onClick={() => {
                    setMenuOpen(false);
                    setAuthTab("login");
                    setShowAuth(true);
                  }}
                >
                  <div className="item-left">
                    <LogIn size={16} /> Sign In
                  </div>
                </button>
                <button
                  className="menu-item-btn accent-register"
                  onClick={() => {
                    setMenuOpen(false);
                    setAuthTab("register");
                    setShowAuth(true);
                  }}
                >
                  <div className="item-left">
                    <UserPlus size={16} /> Create Wallet
                  </div>
                </button>
              </>
            )}

            <button
              className="menu-item-btn accent-admin"
              onClick={() => {
                setMenuOpen(false);
                setShowAdmin(true);
              }}
            >
              <div className="item-left">
                <ShieldAlert size={16} /> Admin Portal
              </div>
              {pendingWithdrawsCount > 0 && (
                <span
                  className="bonus-pill-tag"
                  style={{
                    color: "var(--admin-accent)",
                    borderColor: "var(--admin-accent)"
                  }}
                >
                  {pendingWithdrawsCount}
                </span>
              )}
            </button>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="hero-glass-card">
        <div className="hero-label-tag mono">
          <Sparkles size={13} /> EARLY-STAGE DIGITAL ASSET • CENT-LEVEL ENTRY
        </div>
        <h2 className="hero-main-title">
          Institutional Trading & Staking for{" "}
          <span className="gradient-teal">BakaCoin (BKC)</span>
        </h2>
        <p className="hero-subtext">
          Enter the BakaCoin ecosystem starting at RM 0.0500 per token. Execute Spot and Limit orders from RM 0.50, claim Daily, Weekly, and Monthly token allocations, and earn partner referral commissions.
        </p>

        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            flexWrap: "wrap",
            justifyContent: "center",
            marginTop: "1.6rem"
          }}
        >
          <button
            className="hero-cta-btn mono"
            style={{ marginTop: 0 }}
            onClick={() => {
              const el = document.getElementById("exchange-terminal");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
          >
            Open Trading Terminal <ArrowRight size={18} />
          </button>
          <button
            className="hero-secondary-btn mono"
            onClick={() => {
              const el = document.getElementById("rewards-hub");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <Gift size={17} /> Claim Rewards & Invite
          </button>
        </div>
      </section>

      {/* DUAL WALLET & PNL CARDS */}
      <section className="wallet-card-grid">
        <div className="glass-card">
          <span className="mono card-micro-label">Fiat Balance (MYR)</span>
          <div className="mono card-big-val">
            {currentUser ? `RM ${currentUser.myrBalance.toFixed(2)}` : "Authentication Required"}
          </div>
          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.85rem", flexWrap: "wrap" }}>
            <button
              className="btn-buy-now mono"
              onClick={() => requireUser(() => setShowRedeem(true))}
            >
              <KeyRound size={14} /> Redeem Deposit PIN
            </button>
            <button
              className="btn-action-icon mono"
              style={{ width: "auto", padding: "0 0.85rem", fontSize: "0.75rem" }}
              onClick={() =>
                requireUser(() => {
                  setShowDashboard(true);
                  setDashboardTab("withdraw");
                })
              }
            >
              Withdraw
            </button>
          </div>
        </div>

        <div className="glass-card">
          <span className="mono card-micro-label">Digital Asset Balance (BKC)</span>
          <div className="mono card-big-val" style={{ color: "var(--emerald)" }}>
            {currentUser ? `${currentUser.bkcBalance.toFixed(4)} BKC` : "-- BKC"}
          </div>
          <div className="mono" style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "0.35rem" }}>
            {currentUser
              ? `Est. RM ${(currentUser.bkcBalance * market.price).toFixed(2)} • Staked: ${myTotalStakedBkc.toFixed(2)} BKC`
              : "Live valuation synchronized to BKC/MYR"}
          </div>
          {currentUser && (
            <div className="wallet-addr-chip mono">
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                {currentUser.walletAddress}
              </span>
              <button
                onClick={() =>
                  copyToClipboard(currentUser.walletAddress, () =>
                    showToast("Wallet address copied to clipboard.")
                  )
                }
                title="Copy Wallet Address"
              >
                <Copy size={13} />
              </button>
            </div>
          )}
        </div>

        <div className="glass-card">
          <span className="mono card-micro-label">Net Portfolio & Unrealized PnL</span>
          <div className="mono card-big-val" style={{ color: "var(--neon-cyan)" }}>
            {currentUser ? `RM ${myPortfolioMyr.toFixed(2)}` : "RM 0.00"}
          </div>
          {currentUser && avgEntryPrice > 0 ? (
            <div style={{ marginTop: "0.5rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
              <span
                className={`pnl-badge mono ${
                  unrealizedPnlMyr >= 0 ? "pnl-up" : "pnl-down"
                }`}
              >
                {unrealizedPnlMyr >= 0 ? "+" : ""}
                RM {unrealizedPnlMyr.toFixed(2)} ({unrealizedPnlPct >= 0 ? "+" : ""}
                {unrealizedPnlPct.toFixed(2)}%)
              </span>
              <span className="mono" style={{ fontSize: "0.7rem", color: "var(--text-secondary)" }}>
                Avg. Entry: RM {avgEntryPrice.toFixed(4)} / BKC
              </span>
            </div>
          ) : (
            <p style={{ fontSize: "0.76rem", color: "var(--text-secondary)", marginTop: "0.45rem", lineHeight: 1.5 }}>
              Automated cost-basis and profit tracking activates upon your first BKC acquisition.
            </p>
          )}
        </div>
      </section>

      {/* MARKET TELEMETRY & TOKENOMICS BAR */}
      <section className="market-ticker-strip mono">
        <div className="ticker-stat-item">
          <span className="ticker-lbl">SPOT PRICE (BKC/MYR)</span>
          <strong style={{ color: isUp ? "var(--emerald)" : "var(--danger)" }}>
            RM {market.price.toFixed(4)}
          </strong>
        </div>
        <div className="ticker-stat-item">
          <span className="ticker-lbl">24H CHANGE</span>
          <strong
            style={{
              color: isUp ? "var(--emerald)" : "var(--danger)",
              display: "flex",
              alignItems: "center",
              gap: "0.25rem"
            }}
          >
            {isUp ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
            {isUp ? "+" : ""}
            {priceChangePct.toFixed(2)}%
          </strong>
        </div>
        <div className="ticker-stat-item">
          <span className="ticker-lbl">24H HIGH / LOW</span>
          <strong>
            RM {market.high24h.toFixed(4)} / RM {market.low24h.toFixed(4)}
          </strong>
        </div>
        <div className="ticker-stat-item">
          <span className="ticker-lbl">MARKET CAPITALIZATION</span>
          <strong style={{ color: "var(--neon-cyan)" }}>
            RM {marketCapMyr.toLocaleString("en-MY", { maximumFractionDigits: 2 })}
          </strong>
        </div>
        <div className="ticker-stat-item">
          <span className="ticker-lbl">STAKED TVL / SUPPLY ({supplyRatioPct.toFixed(1)}%)</span>
          <strong>
            {totalNetworkStakedBkc.toFixed(0)} BKC Locked
          </strong>
        </div>
      </section>

      {/* 3-COLUMN PRO TRADING TERMINAL: OHLC CHART | ORDER BOOK | EXECUTION */}
      <div id="exchange-terminal"></div>
      <section className="exchange-pro-grid">
        {/* 1. OHLC CANDLESTICK & AREA CHART */}
        <div className="glass-card chart-panel">
          <div className="chart-header-row">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Activity size={18} color="var(--neon-cyan)" />
                <h3 style={{ fontSize: "1.08rem", fontWeight: 800 }}>BKC / MYR Market Chart</h3>
                <span className="live-pill mono">LIVE FEED</span>
              </div>
              {activeCandle && (
                <div className="ohlc-readout-bar mono">
                  <span>O: <strong>{activeCandle.open.toFixed(4)}</strong></span>
                  <span>H: <strong style={{ color: "var(--emerald)" }}>{activeCandle.high.toFixed(4)}</strong></span>
                  <span>L: <strong style={{ color: "var(--danger)" }}>{activeCandle.low.toFixed(4)}</strong></span>
                  <span>C: <strong style={{ color: "var(--neon-cyan)" }}>{activeCandle.close.toFixed(4)}</strong></span>
                </div>
              )}
            </div>

            <div className="chart-mode-group mono">
              {[12, 24, 30].map((w) => (
                <button
                  key={w}
                  className={`filter-btn ${chartWindow === w ? "active" : ""}`}
                  style={{ padding: "0.35rem 0.55rem", fontSize: "0.68rem" }}
                  onClick={() => setChartWindow(w)}
                >
                  {w === 30 ? "ALL" : `${w}C`}
                </button>
              ))}
              <button
                className={`filter-btn ${chartMode === "candle" ? "active" : ""}`}
                style={{ padding: "0.35rem 0.6rem", fontSize: "0.7rem" }}
                onClick={() => setChartMode("candle")}
              >
                <BarChart2 size={13} /> OHLC
              </button>
              <button
                className={`filter-btn ${chartMode === "area" ? "active" : ""}`}
                style={{ padding: "0.35rem 0.6rem", fontSize: "0.7rem" }}
                onClick={() => setChartMode("area")}
              >
                <Activity size={13} /> Line
              </button>
              <button
                className={`filter-btn ${market.autoTick ? "active" : ""}`}
                style={{ padding: "0.35rem 0.55rem", fontSize: "0.7rem" }}
                onClick={() =>
                  setMarket((prev) => ({ ...prev, autoTick: !prev.autoTick }))
                }
                title="Toggle Live Auto-Ticker"
              >
                <RefreshCw size={13} />
              </button>
            </div>
          </div>

          <div
            className="svg-chart-wrap"
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="bkc-svg-chart"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="bkcChartGrad3" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={isUp ? "#00D49A" : "#F43F5E"}
                    stopOpacity="0.35"
                  />
                  <stop
                    offset="100%"
                    stopColor={isUp ? "#00D49A" : "#F43F5E"}
                    stopOpacity="0.0"
                  />
                </linearGradient>
              </defs>

              {[0.2, 0.4, 0.6, 0.8].map((ratio, idx) => {
                const y = padY + ratio * (chartH - padY * 2);
                return (
                  <line
                    key={idx}
                    x1={padX}
                    y1={y}
                    x2={chartW - padX}
                    y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {chartMode === "area" ? (
                <>
                  {areaFillD && <path d={areaFillD} fill="url(#bkcChartGrad3)" />}
                  {areaLineD && (
                    <path
                      d={areaLineD}
                      fill="none"
                      stroke={isUp ? "#00D49A" : "#F43F5E"}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {areaPts.map((pt, idx) => (
                    <rect
                      key={idx}
                      x={pt.x - slotW / 2}
                      y={0}
                      width={slotW}
                      height={chartH}
                      fill="transparent"
                      onMouseEnter={() => setHoveredIdx(idx)}
                    />
                  ))}
                </>
              ) : (
                candles.map((c, idx) => {
                  const cx = padX + idx * slotW + slotW / 2;
                  const bullish = c.close >= c.open;
                  const color = bullish ? "#00D49A" : "#F43F5E";
                  const yHigh = yOf(c.high);
                  const yLow = yOf(c.low);
                  const yOpen = yOf(c.open);
                  const yClose = yOf(c.close);
                  const bodyTop = Math.min(yOpen, yClose);
                  const bodyH = Math.max(3, Math.abs(yClose - yOpen));
                  const isHov = hoveredIdx === idx;

                  return (
                    <g
                      key={idx}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      style={{ cursor: "crosshair" }}
                    >
                      {isHov && (
                        <line
                          x1={cx}
                          y1={padY}
                          x2={cx}
                          y2={chartH - padY}
                          stroke="rgba(0, 217, 245, 0.35)"
                          strokeDasharray="3 3"
                        />
                      )}
                      <line
                        x1={cx}
                        y1={yHigh}
                        x2={cx}
                        y2={yLow}
                        stroke={color}
                        strokeWidth="1.8"
                      />
                      <rect
                        x={cx - candleBodyW / 2}
                        y={bodyTop}
                        width={candleBodyW}
                        height={bodyH}
                        rx="1.5"
                        fill={color}
                        opacity={isHov ? 1 : 0.9}
                      />
                      <rect
                        x={cx - slotW / 2}
                        y={0}
                        width={slotW}
                        height={chartH}
                        fill="transparent"
                      />
                    </g>
                  );
                })
              )}
            </svg>
          </div>

          <div className="chart-axis-labels mono">
            <span>Low: RM {minChart.toFixed(4)}</span>
            <span>24h Vol: RM {market.volumeMyr.toLocaleString("en-MY", { maximumFractionDigits: 2 })}</span>
            <span>High: RM {maxChart.toFixed(4)}</span>
          </div>
        </div>

        {/* 2. ORDER BOOK DEPTH */}
        <div className="glass-card order-book-panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.65rem" }}>
            <h4 style={{ fontSize: "0.95rem", fontWeight: 800 }}>Order Book</h4>
            <span className="mono" style={{ fontSize: "0.66rem", color: "var(--text-secondary)" }}>
              Click to Limit
            </span>
          </div>

          <div className="ob-head mono">
            <span>Price (MYR)</span>
            <span>Qty (BKC)</span>
          </div>

          <div className="ob-list">
            {askLevels.map((lvl, idx) => (
              <div
                key={`ask-${idx}`}
                className="ob-row ob-ask mono"
                onClick={() => {
                  setOrderType("limit");
                  setTradeSide("buy");
                  setLimitPriceInput(String(lvl.price));
                }}
              >
                <div className="ob-depth-bar" style={{ width: `${lvl.depthPct}%` }} />
                <span className="ob-price">{lvl.price.toFixed(4)}</span>
                <span className="ob-size">{lvl.size}</span>
              </div>
            ))}
          </div>

          <div className="ob-spread-bar mono">
            <strong style={{ color: isUp ? "var(--emerald)" : "var(--danger)" }}>
              RM {market.price.toFixed(4)}
            </strong>
            <span>Fee {market.tradingFeePercent}%</span>
          </div>

          <div className="ob-list">
            {bidLevels.map((lvl, idx) => (
              <div
                key={`bid-${idx}`}
                className="ob-row ob-bid mono"
                onClick={() => {
                  setOrderType("limit");
                  setTradeSide("sell");
                  setLimitPriceInput(String(lvl.price));
                }}
              >
                <div className="ob-depth-bar" style={{ width: `${lvl.depthPct}%` }} />
                <span className="ob-price">{lvl.price.toFixed(4)}</span>
                <span className="ob-size">{lvl.size}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. ORDER EXECUTION PANEL */}
        <div className="glass-card trade-panel">
          <div className="trade-tabs mono">
            <button
              type="button"
              className={`trade-tab-btn ${tradeSide === "buy" ? "buy-active" : ""}`}
              onClick={() => {
                setTradeSide("buy");
                setTradeInput("");
              }}
            >
              <ArrowDownLeft size={15} /> Buy BKC
            </button>
            <button
              type="button"
              className={`trade-tab-btn ${tradeSide === "sell" ? "sell-active" : ""}`}
              onClick={() => {
                setTradeSide("sell");
                setTradeInput("");
              }}
            >
              <ArrowUpRight size={15} /> Sell BKC
            </button>
          </div>

          <div className="order-type-switch mono">
            <button
              type="button"
              className={`filter-btn ${orderType === "market" ? "active" : ""}`}
              style={{ flex: 1, justifyContent: "center", padding: "0.42rem" }}
              onClick={() => setOrderType("market")}
            >
              Market
            </button>
            <button
              type="button"
              className={`filter-btn ${orderType === "limit" ? "active" : ""}`}
              style={{ flex: 1, justifyContent: "center", padding: "0.42rem" }}
              onClick={() => {
                setOrderType("limit");
                if (!limitPriceInput) setLimitPriceInput(String(market.price));
              }}
            >
              <Target size={13} /> Limit
            </button>
          </div>

          <form onSubmit={handleExecuteTrade}>
            <div className="trade-avail-row mono">
              <span>Available:</span>
              <strong>
                {!currentUser
                  ? "--"
                  : tradeSide === "buy"
                  ? `RM ${currentUser.myrBalance.toFixed(2)}`
                  : `${currentUser.bkcBalance.toFixed(4)} BKC`}
              </strong>
            </div>

            {orderType === "limit" && (
              <div style={{ marginBottom: "0.7rem" }}>
                <label className="mono card-micro-label">TARGET LIMIT PRICE (MYR)</label>
                <div className="trade-input-wrap" style={{ marginBottom: 0 }}>
                  <input
                    type="number"
                    step="0.0001"
                    min="0.005"
                    className="input-styled mono"
                    style={{ marginTop: 0, paddingRight: "3.8rem" }}
                    placeholder={market.price.toFixed(4)}
                    value={limitPriceInput}
                    onChange={(e) => setLimitPriceInput(e.target.value)}
                    required
                  />
                  <span className="trade-unit-tag mono">MYR</span>
                </div>
              </div>
            )}

            <label className="mono card-micro-label">
              {tradeSide === "buy" ? "ORDER AMOUNT (MIN RM 0.50)" : "QUANTITY TO SELL (MIN 1 BKC)"}
            </label>
            <div className="trade-input-wrap">
              <input
                type="number"
                step="any"
                min="0"
                className="input-styled mono"
                style={{ marginTop: 0, paddingRight: "3.8rem" }}
                placeholder={tradeSide === "buy" ? "e.g. 2.50" : "e.g. 50"}
                value={tradeInput}
                onChange={(e) => setTradeInput(e.target.value)}
              />
              <span className="trade-unit-tag mono">
                {tradeSide === "buy" ? "MYR" : "BKC"}
              </span>
            </div>

            <div className="pct-btn-row mono">
              {[0.25, 0.5, 0.75, 1].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  className="pct-chip"
                  onClick={() => handleQuickPercent(pct)}
                >
                  {pct * 100}%
                </button>
              ))}
            </div>

            <div className="trade-summary-box mono">
              <div className="summary-line">
                <span>{orderType === "limit" ? "Target Price:" : "Execution Price:"}</span>
                <span>RM {effectivePrice.toFixed(4)}</span>
              </div>
              <div className="summary-line">
                <span>Trading Fee ({market.tradingFeePercent}%):</span>
                <span>
                  RM {(tradeSide === "buy" ? estimatedBuyFee : estimatedSellFee).toFixed(2)}
                </span>
              </div>
              <div className="summary-line total">
                <span>Estimated Output:</span>
                <strong
                  style={{
                    color: tradeSide === "buy" ? "var(--emerald)" : "var(--neon-cyan)"
                  }}
                >
                  {tradeSide === "buy"
                    ? `${estimatedBuyBkc.toFixed(4)} BKC`
                    : `RM ${estimatedSellNetMyr.toFixed(2)}`}
                </strong>
              </div>
            </div>

            <button
              type="submit"
              className={`btn-trade-exec mono ${tradeSide === "buy" ? "is-buy" : "is-sell"}`}
            >
              <ArrowUpDown size={16} />{" "}
              {orderType === "limit"
                ? `Place Limit ${tradeSide === "buy" ? "Buy" : "Sell"}`
                : tradeSide === "buy"
                ? "Execute Market Buy"
                : "Execute Market Sell"}
            </button>
          </form>
        </div>
      </section>

      {/* ACTIVE LIMIT ORDERS */}
      {currentUser && myOpenLimits.length > 0 && (
        <section className="glass-card open-orders-strip">
          <h4 style={{ fontSize: "0.95rem", fontWeight: 800, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <Target size={16} color="var(--neon-cyan)" /> Active Open Limit Orders ({myOpenLimits.length})
          </h4>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {myOpenLimits.map((ord) => (
              <div key={ord.id} className="stake-active-row mono">
                <div>
                  <strong style={{ color: ord.side === "buy" ? "var(--emerald)" : "var(--danger)" }}>
                    {ord.side === "buy" ? "LIMIT BUY" : "LIMIT SELL"} • {ord.id}
                  </strong>
                  <div style={{ fontSize: "0.74rem", color: "var(--text-secondary)", marginTop: "0.15rem" }}>
                    Target: <span style={{ color: "#fff" }}>RM {ord.targetPrice.toFixed(4)}</span> •{" "}
                    Escrowed:{" "}
                    <span style={{ color: "var(--neon-cyan)" }}>
                      {ord.side === "buy"
                        ? `RM ${ord.amountMyr.toFixed(2)}`
                        : `${ord.bkcAmount} BKC`}
                    </span>
                  </div>
                </div>
                <button
                  className="btn-action-icon mono"
                  style={{ width: "auto", padding: "0 0.75rem", fontSize: "0.74rem", color: "var(--danger)" }}
                  onClick={() => handleCancelLimitOrder(ord)}
                >
                  <Ban size={13} /> Cancel & Refund
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* INTERACTIVE UTILITIES: CONVERTER + PRICE ALERTS + RECENT TRADES */}
      <section className="tools-triple-grid">
        {/* LIVE CONVERTER */}
        <div className="glass-card">
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.75rem" }}>
            <Calculator size={18} color="var(--neon-cyan)" />
            <h4 style={{ fontSize: "0.98rem", fontWeight: 800 }}>Live Asset Calculator</h4>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
            <div>
              <label className="mono card-micro-label">FIAT VALUE (MYR)</label>
              <input
                type="number"
                step="any"
                min="0"
                className="input-styled mono"
                value={calcMyr}
                onChange={(e) => handleCalcMyrChange(e.target.value)}
              />
            </div>
            <div>
              <label className="mono card-micro-label">EQUIVALENT BKC (@ RM {market.price.toFixed(4)})</label>
              <input
                type="number"
                step="any"
                min="0"
                className="input-styled mono"
                value={calcBkc}
                onChange={(e) => handleCalcBkcChange(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="btn-action-icon mono"
              style={{ width: "100%", marginTop: "0.25rem", fontSize: "0.75rem" }}
              onClick={() => {
                setOrderType("market");
                setTradeSide("buy");
                setTradeInput(calcMyr);
                const el = document.getElementById("exchange-terminal");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Load Amount to Trade Panel
            </button>
          </div>
        </div>

        {/* PRICE ALERTS */}
        <div className="glass-card">
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.75rem" }}>
            <BellRing size={18} color="var(--admin-accent)" />
            <h4 style={{ fontSize: "0.98rem", fontWeight: 800 }}>Price Alert Monitor</h4>
          </div>
          <form onSubmit={handleCreatePriceAlert} style={{ display: "flex", gap: "0.4rem", marginBottom: "0.7rem" }}>
            <select
              className="input-styled mono"
              style={{ margin: 0, width: "auto" }}
              value={alertForm.condition}
              onChange={(e) => setAlertForm({ ...alertForm, condition: e.target.value })}
            >
              <option value="ABOVE">Above (&ge;)</option>
              <option value="BELOW">Below (&le;)</option>
            </select>
            <input
              type="number"
              step="0.0001"
              min="0.005"
              className="input-styled mono"
              style={{ margin: 0 }}
              placeholder={market.price.toFixed(4)}
              value={alertForm.targetPrice}
              onChange={(e) => setAlertForm({ ...alertForm, targetPrice: e.target.value })}
              required
            />
            <button type="submit" className="btn-buy-now mono" style={{ flexShrink: 0 }}>
              Set
            </button>
          </form>

          <div style={{ maxHeight: "120px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
            {!currentUser || myAlerts.length === 0 ? (
              <p style={{ fontSize: "0.76rem", color: "var(--text-secondary)" }}>
                No active price alerts configured.
              </p>
            ) : (
              myAlerts.map((a) => (
                <div
                  key={a.id}
                  className="mono"
                  style={{
                    background: "#020B16",
                    padding: "0.45rem 0.65rem",
                    borderRadius: "6px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "0.72rem"
                  }}
                >
                  <span>
                    {a.condition} RM {a.targetPrice.toFixed(4)}{" "}
                    <strong style={{ color: a.status === "TRIGGERED" ? "var(--emerald)" : "var(--neon-cyan)" }}>
                      ({a.status})
                    </strong>
                  </span>
                  <button
                    onClick={() => setPriceAlerts((prev) => prev.filter((x) => x.id !== a.id))}
                    style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer" }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RECENT MARKET TRADES TAPE */}
        <div className="glass-card">
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.75rem" }}>
            <Clock size={18} color="var(--emerald)" />
            <h4 style={{ fontSize: "0.98rem", fontWeight: 800 }}>Recent Market Trades</h4>
          </div>
          <div className="ob-head mono">
            <span>Side / Price</span>
            <span>Volume (BKC)</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", maxHeight: "155px", overflowY: "auto" }}>
            {recentMarketTrades.length === 0 ? (
              <p style={{ fontSize: "0.76rem", color: "var(--text-secondary)" }}>
                Awaiting live market executions.
              </p>
            ) : (
              recentMarketTrades.map((t) => {
                const isBuySide = t.type === "BUY_BKC" || t.type === "LIMIT_BUY";
                return (
                  <div
                    key={t.txHash}
                    className="mono"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.73rem",
                      padding: "0.3rem 0.45rem",
                      background: "#020B16",
                      borderRadius: "5px"
                    }}
                  >
                    <span style={{ color: isBuySide ? "var(--emerald)" : "var(--danger)", fontWeight: 700 }}>
                      {isBuySide ? "BUY" : "SELL"} @ RM {t.priceAtTx.toFixed(4)}
                    </span>
                    <span>{t.bkcAmount} BKC</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* REWARDS HUB: DAILY / WEEKLY / MONTHLY CLAIMS & REFERRAL PROGRAM */}
      <div id="rewards-hub"></div>
      <section className="section-block" style={{ marginTop: "2.2rem" }}>
        <div className="section-head-center">
          <h3 className="section-title">Periodic Rewards & Partner Referral Program</h3>
          <p className="section-subtitle">
            Claim scheduled BakaCoin allocations and invite new participants to earn continuous token rewards.
          </p>
        </div>

        {/* DAILY, WEEKLY, MONTHLY CLAIM CARDS */}
        <div className="staking-pools-grid" style={{ marginBottom: "1.5rem" }}>
          {["daily", "weekly", "monthly"].map((period) => {
            const cfg = REWARD_CONFIG[period];
            const state = getRewardState(period);
            return (
              <div key={period} className="prod-card">
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" }}>
                    <span className="prod-tag tag-source" style={{ marginBottom: 0 }}>
                      {period.toUpperCase()} CYCLE
                    </span>
                    <span className="mono" style={{ fontSize: "0.72rem", color: state.eligible ? "var(--emerald)" : "var(--text-secondary)", fontWeight: 700 }}>
                      {state.label}
                    </span>
                  </div>
                  <h3 className="prod-title" style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                    <Calendar size={17} color="var(--neon-cyan)" /> {cfg.label}
                  </h3>
                  <p className="prod-desc">
                    {period === "daily"
                      ? `Claim every 24 hours. Current streak: ${currentUser?.dailyStreak || 0} day(s). Every 7th day grants +2.50 BKC bonus.`
                      : period === "weekly"
                      ? "Weekly loyalty allocation credited directly to your digital asset wallet every 7 days."
                      : "Monthly genesis distribution for long-term BakaCoin ecosystem members."}
                  </p>
                  <div className="mono" style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--emerald)", marginBottom: "0.75rem" }}>
                    +{cfg.amount.toFixed(2)} BKC
                    <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginLeft: "0.4rem" }}>
                      (Est. RM {(cfg.amount * market.price).toFixed(2)})
                    </span>
                  </div>
                </div>

                <div className="prod-footer">
                  <span className="mono" style={{ fontSize: "0.73rem", color: "var(--text-secondary)" }}>
                    {state.eligible ? "Status: Eligible" : "Status: Cooldown"}
                  </span>
                  <button
                    className="btn-buy-now mono"
                    style={{
                      opacity: currentUser && !state.eligible ? 0.55 : 1
                    }}
                    onClick={() => handleClaimPeriodicReward(period)}
                  >
                    <Award size={14} /> {state.eligible || !currentUser ? "Claim Allocation" : formatCountdown(state.remainingMs)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* REFERRAL INVITE CONSOLE */}
        <div className="glass-card referral-banner-box">
          <div style={{ flex: 1, minWidth: "260px" }}>
            <div className="hero-label-tag mono" style={{ marginBottom: "0.65rem" }}>
              <Users size={13} /> PARTNER REFERRAL NETWORK
            </div>
            <h3 style={{ fontSize: "1.35rem", fontWeight: 800, marginBottom: "0.4rem" }}>
              Invite Partners & Earn up to +15.00 BKC per Member
            </h3>
            <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
              Share your unique referral link. You receive <strong>+{REFERRAL_REWARDS.inviterSignupBkc.toFixed(2)} BKC</strong> upon registration, plus an additional <strong>+{REFERRAL_REWARDS.inviterFirstTradeBkc.toFixed(2)} BKC</strong> when they execute their first spot purchase. Your invitee receives <strong>+{REFERRAL_REWARDS.inviteeWelcomeBkc.toFixed(2)} BKC</strong> immediately.
            </p>
          </div>

          <div className="referral-action-box">
            {currentUser ? (
              <>
                <div className="mono" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem", marginBottom: "0.75rem" }}>
                  <div className="admin-stat-box">
                    <span>INVITED PARTNERS</span>
                    <strong style={{ color: "var(--neon-cyan)" }}>{currentUser.referralCount || 0}</strong>
                  </div>
                  <div className="admin-stat-box">
                    <span>REFERRAL EARNINGS</span>
                    <strong style={{ color: "var(--emerald)" }}>{(currentUser.referralEarnedBkc || 0).toFixed(2)} BKC</strong>
                  </div>
                </div>

                <div className="wallet-addr-chip mono" style={{ marginTop: 0, marginBottom: "0.6rem" }}>
                  <span>Code: <strong>{currentUser.referralCode}</strong></span>
                  <button
                    onClick={() =>
                      copyToClipboard(currentUser.referralCode, () =>
                        showToast("Referral code copied to clipboard.")
                      )
                    }
                  >
                    <Copy size={13} />
                  </button>
                </div>

                <button
                  className="btn-buy-now mono"
                  style={{ width: "100%", justifyContent: "center", padding: "0.72rem" }}
                  onClick={() =>
                    copyToClipboard(referralInviteUrl, () =>
                      showToast("Referral invitation link copied.")
                    )
                  }
                >
                  <Link size={14} /> Copy Invitation Link
                </button>
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "0.75rem" }}>
                <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginBottom: "0.8rem" }}>
                  Sign in or create an account to generate your personal referral code and invitation link.
                </p>
                <button
                  className="btn-buy-now mono"
                  style={{ width: "100%", justifyContent: "center", padding: "0.75rem" }}
                  onClick={() => {
                    setAuthTab("register");
                    setShowAuth(true);
                  }}
                >
                  <UserPlus size={15} /> Create Wallet & Get Code
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* P2P TRANSFER & FIRST DEPOSIT BONUS */}
      <section className="dual-action-grid">
        <div className="glass-card">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.85rem" }}>
            <Repeat size={18} color="var(--neon-cyan)" />
            <h3 style={{ fontSize: "1.1rem", fontWeight: 800 }}>Peer-to-Peer Transfer (0% Gas Fee)</h3>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
            Transfer BKC instantaneously to any registered user via Username or BKC Wallet Address.
          </p>

          <form onSubmit={handleTransferBkc} style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
            <input
              type="text"
              className="input-styled mono"
              placeholder="Recipient Username or BKC Address"
              value={transferForm.recipient}
              onChange={(e) =>
                setTransferForm({ ...transferForm, recipient: e.target.value })
              }
              required
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
              <input
                type="number"
                step="any"
                min="0.01"
                className="input-styled mono"
                placeholder="Amount (BKC)"
                value={transferForm.amount}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, amount: e.target.value })
                }
                required
              />
              <input
                type="text"
                className="input-styled mono"
                placeholder="Reference Note (Optional)"
                value={transferForm.note}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, note: e.target.value })
                }
              />
            </div>
            <button
              type="submit"
              className="btn-buy-now mono"
              style={{ width: "100%", justifyContent: "center", padding: "0.75rem", marginTop: "0.25rem" }}
            >
              <Send size={15} /> Dispatch P2P Transfer
            </button>
          </form>
        </div>

        <div className="recharge-promo-compact" style={{ marginBottom: 0 }}>
          <div className="recharge-compact-top">
            <div className="recharge-compact-top-left">
              <span className="promo-tag-badge-compact">
                <Sparkles size={11} /> ONE-TIME WELCOME BONUS
              </span>
              <h3 className="recharge-compact-title">FIRST DEPOSIT INCENTIVE</h3>
              <span className="recharge-compact-sub">
                Redeem your initial MYR Deposit PIN to receive instant bonus liquidity.
              </span>
            </div>

            <div className="mono status-badge-compact">
              {!currentUser ? (
                <span style={{ color: "var(--text-secondary)" }}>Status: Sign In Required</span>
              ) : currentUser.hasClaimedFirstRechargeBonus ? (
                <strong style={{ color: "var(--emerald)" }}>Status: Claimed</strong>
              ) : (
                <strong style={{ color: "var(--neon-cyan)" }}>Status: Eligible</strong>
              )}
            </div>
          </div>

          <div className="recharge-grid-compact">
            <div className="recharge-card-compact">
              <div>
                <span className="mono" style={{ fontSize: "0.78rem", color: "var(--text-secondary)", fontWeight: 700 }}>
                  RM5 PIN
                </span>
                <div>
                  <span className="bonus-pill-tag">+RM1 BONUS</span>
                </div>
              </div>
              <div className="mono total-credit-val">RM6</div>
            </div>

            <div className="recharge-card-compact" style={{ borderColor: "rgba(0, 217, 245, 0.3)" }}>
              <div>
                <span className="mono" style={{ fontSize: "0.78rem", color: "var(--text-secondary)", fontWeight: 700 }}>
                  RM10 PIN
                </span>
                <div>
                  <span className="bonus-pill-tag" style={{ borderColor: "var(--neon-cyan)", color: "var(--neon-cyan)" }}>
                    +RM2 BONUS
                  </span>
                </div>
              </div>
              <div className="mono total-credit-val" style={{ color: "var(--neon-cyan)" }}>
                RM12
              </div>
            </div>

            <div className="recharge-card-compact" style={{ borderColor: "rgba(245, 158, 11, 0.3)" }}>
              <div>
                <span className="mono" style={{ fontSize: "0.78rem", color: "var(--text-secondary)", fontWeight: 700 }}>
                  RM50 PIN
                </span>
                <div>
                  <span className="bonus-pill-tag" style={{ borderColor: "var(--admin-accent)", color: "var(--admin-accent)" }}>
                    +RM5 BONUS
                  </span>
                </div>
              </div>
              <div className="mono total-credit-val" style={{ color: "var(--admin-accent)" }}>
                RM55
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STAKING VAULT */}
      <section className="section-block" style={{ marginTop: "2.5rem" }}>
        <div className="section-head-center">
          <h3 className="section-title">BakaCoin Staking Vaults</h3>
          <p className="section-subtitle">
            Allocate BKC into validator pools starting from 20 BKC (Simulation rate: 10 seconds = 1 APY accrual day).
          </p>
        </div>

        <div className="staking-pools-grid">
          {STAKING_POOLS.map((pool) => (
            <div key={pool.id} className="prod-card">
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" }}>
                  <span className="prod-tag tag-source" style={{ marginBottom: 0 }}>
                    {pool.lockDays === 0 ? "FLEXIBLE" : `LOCK ${pool.lockDays} DAYS`}
                  </span>
                  <span className="mono" style={{ fontSize: "0.72rem", color: "var(--admin-accent)", fontWeight: 700 }}>
                    {pool.badge}
                  </span>
                </div>
                <h3 className="prod-title">{pool.name}</h3>
                <p className="prod-desc">{pool.desc}</p>
                <div className="mono" style={{ fontSize: "1.9rem", fontWeight: 800, color: "var(--emerald)", marginBottom: "0.75rem" }}>
                  {pool.apy}% <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>APY</span>
                </div>
              </div>

              <div className="prod-footer">
                <span className="mono" style={{ fontSize: "0.74rem", color: "var(--text-secondary)" }}>
                  Min: {pool.minStake} BKC (RM {(pool.minStake * market.price).toFixed(2)})
                </span>
                <button
                  className="btn-buy-now mono"
                  onClick={() =>
                    requireUser(() => {
                      setStakePoolModal(pool);
                      setStakeAmountInput(String(pool.minStake));
                    })
                  }
                >
                  <Flame size={14} /> Stake
                </button>
              </div>
            </div>
          ))}
        </div>

        {currentUser && myStakes.length > 0 && (
          <div className="glass-card" style={{ marginTop: "1.25rem" }}>
            <h4 style={{ fontSize: "1rem", fontWeight: 800, marginBottom: "0.85rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
              <Layers size={17} color="var(--neon-cyan)" /> Active Staking Positions ({myStakes.length})
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              {myStakes.map((s) => {
                const liveReward = calcAccruedReward(s);
                const isLocked = nowMs < s.unlockAtMs;
                const remainSec = Math.max(0, Math.ceil((s.unlockAtMs - nowMs) / 1000));
                return (
                  <div key={s.id} className="stake-active-row">
                    <div>
                      <strong style={{ fontSize: "0.92rem" }}>
                        {s.poolName} ({s.apy}% APY)
                      </strong>
                      <div className="mono" style={{ fontSize: "0.74rem", color: "var(--text-secondary)", marginTop: "0.15rem" }}>
                        Principal: <span style={{ color: "#fff" }}>{s.amountBkc} BKC</span> • Status:{" "}
                        <span style={{ color: s.status === "ACTIVE" ? "var(--emerald)" : "var(--text-secondary)" }}>
                          {s.status}
                        </span>
                        {s.status === "ACTIVE" && isLocked && (
                          <span style={{ color: "var(--admin-accent)" }}> • Unlocks in {remainSec}s</span>
                        )}
                      </div>
                    </div>

                    {s.status === "ACTIVE" && (
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                        <span className="mono" style={{ fontSize: "0.82rem", color: "var(--emerald)", fontWeight: 700 }}>
                          +{liveReward.toFixed(6)} BKC
                        </span>
                        <button
                          className="btn-buy-now mono"
                          style={{ padding: "0.45rem 0.75rem", fontSize: "0.75rem" }}
                          onClick={() => handleClaimStakeReward(s)}
                        >
                          Claim Yield
                        </button>
                        <button
                          className="btn-action-icon mono"
                          style={{
                            width: "auto",
                            padding: "0 0.75rem",
                            fontSize: "0.75rem",
                            color: isLocked ? "var(--text-secondary)" : "var(--neon-cyan)"
                          }}
                          onClick={() => handleUnstake(s)}
                        >
                          {isLocked ? <Lock size={13} /> : <Unlock size={13} />} Redeem
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* WHATSAPP CONCIERGE & DEPOSIT SUPPORT */}
      <section className="whatsapp-support-box" style={{ marginTop: "2.5rem" }}>
        <div className="wa-left-meta">
          <span className="wa-label-tag">DEPOSIT PIN CONCIERGE / TECHNICAL DESK</span>
          <h3 style={{ fontSize: "1.55rem", fontWeight: 800, margin: "0.3rem 0" }}>
            Require a Deposit PIN or Desk Assistance?
          </h3>
          <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
            Contact our administration desk via WhatsApp to purchase MYR Deposit PINs (RM5, RM10, RM50, or custom denominations) and receive priority technical support.
          </p>
        </div>

        <div style={{ textAlign: "center" }}>
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="wa-btn-pill"
          >
            <MessageCircle size={19} /> WhatsApp Desk – {WHATSAPP_PHONE}
          </a>
          <p className="mono" style={{ fontSize: "0.72rem", color: "var(--emerald)", marginTop: "0.5rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.35rem" }}>
            <ShieldCheck size={14} /> Verified Support Channel
          </p>
        </div>
      </section>

      {/* BLOCK EXPLORER */}
      <section className="section-block">
        <div className="toolbar-row">
          <div>
            <h3 style={{ fontSize: "1.35rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Database size={20} color="var(--neon-cyan)" /> BakaCoin Block Explorer
            </h3>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "0.2rem" }}>
              Immutable transaction ledger across the BakaCoin network ({txLedger.length} confirmed blocks).
            </p>
          </div>

          <div className="search-input-box">
            <Search size={15} color="var(--text-secondary)" />
            <input
              type="text"
              placeholder="Search TxHash, wallet address, or note..."
              value={ledgerSearch}
              onChange={(e) => setLedgerSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="filter-group mono" style={{ marginBottom: "1rem" }}>
          {[
            "ALL",
            "BUY_BKC",
            "SELL_BKC",
            "LIMIT_BUY",
            "LIMIT_SELL",
            "P2P_TRANSFER",
            "REWARD_DAILY",
            "REFERRAL_REWARD",
            "STAKE",
            "RECHARGE",
            "WITHDRAW"
          ].map((type) => (
            <button
              key={type}
              className={`filter-btn ${ledgerFilter === type ? "active" : ""}`}
              onClick={() => setLedgerFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="glass-card" style={{ padding: "0.9rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem", maxHeight: "360px", overflowY: "auto" }}>
            {filteredLedger.length === 0 ? (
              <p style={{ textAlign: "center", padding: "1.5rem", color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                No matching ledger records found.
              </p>
            ) : (
              filteredLedger.slice(0, 45).map((tx) => (
                <div
                  key={tx.txHash}
                  className="ledger-row mono"
                  onClick={() => setSelectedTx(tx)}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                      <span className={`tx-type-pill type-${tx.type}`}>{tx.type}</span>
                      <strong style={{ fontSize: "0.78rem", color: "var(--neon-cyan)" }}>
                        {tx.txHash}
                      </strong>
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
                      {tx.from} &rarr; {tx.to} {tx.note ? `• ${tx.note}` : ""}
                    </div>
                  </div>

                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    {tx.bkcAmount > 0 && (
                      <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--emerald)" }}>
                        {tx.bkcAmount} BKC
                      </div>
                    )}
                    {tx.myrAmount > 0 && (
                      <div style={{ fontSize: "0.74rem", color: "#fff" }}>
                        RM {tx.myrAmount.toFixed(2)}
                      </div>
                    )}
                    <div style={{ fontSize: "0.66rem", color: "var(--text-secondary)" }}>
                      {tx.createdAt}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <a
        href={WHATSAPP_LINK}
        target="_blank"
        rel="noopener noreferrer"
        className="floating-wa-btn"
        title="Contact WhatsApp Support"
      >
        <MessageCircle size={26} />
      </a>

      {/* MODAL: STAKING CONFIRMATION */}
      {stakePoolModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "460px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800 }}>
                Allocate to {stakePoolModal.name}
              </h3>
              <button
                onClick={() => setStakePoolModal(null)}
                style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="mono" style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "1rem", background: "#020B16", padding: "0.75rem", borderRadius: "8px" }}>
              <div>Annualized Yield: <strong style={{ color: "var(--emerald)" }}>{stakePoolModal.apy}% APY</strong></div>
              <div>Lock Horizon: <strong>{stakePoolModal.lockDays === 0 ? "Flexible (0 Days)" : `${stakePoolModal.lockDays} Days (${stakePoolModal.lockDays * 10}s Demo)`}</strong></div>
              <div>Available BKC: <strong style={{ color: "var(--neon-cyan)" }}>{currentUser ? currentUser.bkcBalance.toFixed(4) : 0} BKC</strong></div>
            </div>

            <form onSubmit={handleConfirmStake}>
              <label className="mono card-micro-label">ALLOCATION AMOUNT (BKC)</label>
              <input
                type="number"
                step="any"
                min={stakePoolModal.minStake}
                className="input-styled mono"
                value={stakeAmountInput}
                onChange={(e) => setStakeAmountInput(e.target.value)}
                required
              />
              <button
                type="submit"
                className="btn-buy-now mono"
                style={{ width: "100%", justifyContent: "center", padding: "0.78rem", marginTop: "1rem" }}
              >
                <Lock size={15} /> Confirm Allocation
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: BLOCK TRANSACTION RECEIPT */}
      {selectedTx && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "480px", background: "#020B16", border: "1px dashed var(--neon-cyan)" }}>
            <div style={{ textAlign: "center", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "0.9rem", marginBottom: "1rem" }}>
              <div className="brand-icon-lux" style={{ margin: "0 auto 0.5rem auto", width: "38px", height: "38px" }}>
                <Coins size={20} />
              </div>
              <h3 style={{ fontSize: "1.05rem" }}>TRANSACTION LEDGER RECEIPT</h3>
              <p className="mono" style={{ fontSize: "0.72rem", color: "var(--neon-cyan)", marginTop: "0.2rem" }}>
                {selectedTx.txHash}
              </p>
            </div>

            <div className="mono" style={{ fontSize: "0.8rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Operation Type:</span>
                <span>{selectedTx.type}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Source:</span>
                <span>{selectedTx.from}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Destination:</span>
                <span>{selectedTx.to}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Asset Volume:</span>
                <span style={{ color: "var(--emerald)", fontWeight: 800 }}>{selectedTx.bkcAmount} BKC</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Fiat Valuation:</span>
                <span>RM {selectedTx.myrAmount.toFixed(2)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Execution Rate:</span>
                <span>RM {selectedTx.priceAtTx.toFixed(4)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Timestamp:</span>
                <span>{selectedTx.createdAt}</span>
              </div>
              {selectedTx.note && (
                <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "0.5rem", color: "var(--text-secondary)" }}>
                  Memo: {selectedTx.note}
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: "0.5rem", marginTop: "1.4rem" }}>
              <button
                className="btn-buy-now mono"
                style={{ flex: 1, justifyContent: "center" }}
                onClick={() => copyToClipboard(selectedTx.txHash, () => showToast("Transaction Hash copied."))}
              >
                <Copy size={14} /> Copy TxHash
              </button>
              <button
                className="btn-action-icon mono"
                style={{ flex: 1 }}
                onClick={() => setSelectedTx(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: USER DASHBOARD */}
      {showDashboard && currentUser && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "760px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <User size={20} color="var(--neon-cyan)" />
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800 }}>
                  Account Portfolio – {currentUser.username}
                </h3>
              </div>
              <button
                onClick={() => setShowDashboard(false)}
                style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                display: "flex",
                gap: "0.4rem",
                overflowX: "auto",
                paddingBottom: "0.5rem",
                marginBottom: "1.2rem",
                borderBottom: "1px solid var(--border-subtle)"
              }}
              className="mono"
            >
              <button className={`filter-btn ${dashboardTab === "overview" ? "active" : ""}`} onClick={() => setDashboardTab("overview")}>
                Overview & PnL
              </button>
              <button className={`filter-btn ${dashboardTab === "referrals" ? "active" : ""}`} onClick={() => setDashboardTab("referrals")}>
                Referrals ({myReferrals.length})
              </button>
              <button className={`filter-btn ${dashboardTab === "history" ? "active" : ""}`} onClick={() => setDashboardTab("history")}>
                Ledger ({myLedger.length})
              </button>
              <button className={`filter-btn ${dashboardTab === "withdraw" ? "active" : ""}`} onClick={() => setDashboardTab("withdraw")}>
                Withdraw MYR
              </button>
              <button
                className={`filter-btn ${dashboardTab === "notifications" ? "active" : ""}`}
                onClick={() => {
                  setDashboardTab("notifications");
                  markNotificationsAsRead();
                }}
              >
                Notifications {myUnreadNotifications > 0 && `(${myUnreadNotifications})`}
              </button>
            </div>

            {dashboardTab === "overview" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div style={{ background: "#020B16", border: "1px solid var(--border-subtle)", borderRadius: "12px", padding: "1rem" }}>
                  <span className="mono card-micro-label">BAKACOIN WALLET ADDRESS</span>
                  <div className="mono" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.35rem", color: "var(--neon-cyan)", fontWeight: 700 }}>
                    <span>{currentUser.walletAddress}</span>
                    <button
                      className="btn-action-icon mono"
                      style={{ width: "auto", padding: "0.3rem 0.7rem", fontSize: "0.75rem" }}
                      onClick={() => copyToClipboard(currentUser.walletAddress, () => showToast("Wallet address copied."))}
                    >
                      <Copy size={13} /> Copy
                    </button>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "0.75rem" }}>
                  <div className="admin-stat-box">
                    <span>FIAT BALANCE</span>
                    <strong>RM {currentUser.myrBalance.toFixed(2)}</strong>
                  </div>
                  <div className="admin-stat-box">
                    <span>BKC BALANCE</span>
                    <strong style={{ color: "var(--emerald)" }}>{currentUser.bkcBalance.toFixed(4)} BKC</strong>
                  </div>
                  <div className="admin-stat-box">
                    <span>STAKED BKC</span>
                    <strong style={{ color: "var(--neon-cyan)" }}>{myTotalStakedBkc.toFixed(2)} BKC</strong>
                  </div>
                  <div className="admin-stat-box">
                    <span>UNREALIZED PNL</span>
                    <strong style={{ color: unrealizedPnlMyr >= 0 ? "var(--emerald)" : "var(--danger)" }}>
                      {unrealizedPnlMyr >= 0 ? "+" : ""}RM {unrealizedPnlMyr.toFixed(2)}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {dashboardTab === "referrals" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                <div style={{ background: "#020B16", padding: "1rem", borderRadius: "10px", border: "1px solid var(--border-subtle)" }}>
                  <div className="mono" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                    <div>
                      <span className="card-micro-label">YOUR REFERRAL CODE</span>
                      <strong style={{ fontSize: "1.1rem", color: "var(--emerald)" }}>{currentUser.referralCode}</strong>
                    </div>
                    <div style={{ display: "flex", gap: "0.45rem" }}>
                      <button className="btn-action-icon mono" style={{ width: "auto", padding: "0 0.75rem", fontSize: "0.75rem" }} onClick={() => copyToClipboard(currentUser.referralCode, () => showToast("Referral code copied."))}>
                        <Copy size={13} /> Code
                      </button>
                      <button className="btn-buy-now mono" style={{ fontSize: "0.75rem" }} onClick={() => copyToClipboard(referralInviteUrl, () => showToast("Invite link copied."))}>
                        <Link size={13} /> Copy Link
                      </button>
                    </div>
                  </div>
                </div>

                <div style={{ maxHeight: "230px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                  {myReferrals.length === 0 ? (
                    <p style={{ textAlign: "center", padding: "1.5rem", color: "var(--text-secondary)", fontSize: "0.84rem" }}>
                      No partners have registered using your referral code yet.
                    </p>
                  ) : (
                    myReferrals.map((refUser) => (
                      <div key={refUser.id} className="mono" style={{ background: "#020B16", padding: "0.7rem 0.85rem", borderRadius: "8px", border: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", fontSize: "0.76rem" }}>
                        <div>
                          <strong>{refUser.username}</strong>
                          <div style={{ fontSize: "0.68rem", color: "var(--text-secondary)" }}>Joined: {refUser.createdAt}</div>
                        </div>
                        <span style={{ color: refUser.firstTradeReferralPaid ? "var(--emerald)" : "var(--neon-cyan)" }}>
                          {refUser.firstTradeReferralPaid ? "Trade Bonus Settled (+15 BKC)" : "Registered (+10 BKC)"}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {dashboardTab === "history" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem", maxHeight: "340px", overflowY: "auto" }}>
                {myLedger.length === 0 ? (
                  <p style={{ textAlign: "center", padding: "2rem", color: "var(--text-secondary)" }}>
                    No account activity recorded yet.
                  </p>
                ) : (
                  myLedger.map((t) => (
                    <div key={t.txHash} className="mono" style={{ background: "#020B16", padding: "0.75rem", borderRadius: "8px", border: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <strong style={{ fontSize: "0.78rem", color: "var(--neon-cyan)" }}>{t.type}</strong>
                        <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)" }}>{t.note || t.txHash}</div>
                        <div style={{ fontSize: "0.66rem", color: "var(--text-secondary)" }}>{t.createdAt}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        {t.bkcAmount > 0 && <div style={{ color: "var(--emerald)", fontWeight: 800 }}>{t.bkcAmount} BKC</div>}
                        {t.myrAmount > 0 && <div style={{ fontSize: "0.75rem" }}>RM {t.myrAmount.toFixed(2)}</div>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {dashboardTab === "withdraw" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <form onSubmit={handleWithdrawSubmit} style={{ background: "#020B16", padding: "1rem", borderRadius: "10px", border: "1px solid var(--border-subtle)", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }} className="mono">
                    <span>Available Fiat Balance:</span>
                    <strong style={{ color: "var(--emerald)" }}>RM {currentUser.myrBalance.toFixed(2)}</strong>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                    <input
                      type="number"
                      step="0.01"
                      min="5"
                      className="input-styled mono"
                      placeholder="Amount MYR (Min RM 5)"
                      value={withdrawForm.amountMyr}
                      onChange={(e) => setWithdrawForm({ ...withdrawForm, amountMyr: e.target.value })}
                      required
                    />
                    <select
                      className="input-styled mono"
                      value={withdrawForm.bankName}
                      onChange={(e) => setWithdrawForm({ ...withdrawForm, bankName: e.target.value })}
                    >
                      <option value="Maybank">Maybank</option>
                      <option value="CIMB Bank">CIMB Bank</option>
                      <option value="Public Bank">Public Bank</option>
                      <option value="RHB Bank">RHB Bank</option>
                      <option value="Bank Islam">Bank Islam</option>
                      <option value="Touch n Go eWallet">Touch 'n Go eWallet</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    className="input-styled mono"
                    placeholder="Bank Account Number"
                    value={withdrawForm.accountNo}
                    onChange={(e) => setWithdrawForm({ ...withdrawForm, accountNo: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    className="input-styled mono"
                    placeholder="Account Holder Full Name"
                    value={withdrawForm.accountHolder}
                    onChange={(e) => setWithdrawForm({ ...withdrawForm, accountHolder: e.target.value })}
                    required
                  />
                  <button type="submit" className="btn-buy-now mono" style={{ justifyContent: "center", padding: "0.75rem" }}>
                    Submit MYR Withdrawal Request
                  </button>
                </form>

                {myWithdraws.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", maxHeight: "180px", overflowY: "auto" }}>
                    {myWithdraws.map((w) => (
                      <div key={w.id} className="mono" style={{ background: "#020B16", padding: "0.65rem 0.85rem", borderRadius: "8px", display: "flex", justifyContent: "space-between", fontSize: "0.76rem" }}>
                        <div>
                          <strong>{w.id}</strong> • {w.bankName} ({w.accountNo})
                          <div style={{ fontSize: "0.68rem", color: "var(--text-secondary)" }}>{w.createdAt}</div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <strong style={{ color: "var(--emerald)" }}>RM {w.amountMyr.toFixed(2)}</strong>
                          <div style={{ fontSize: "0.68rem", color: w.status === "COMPLETED" ? "var(--emerald)" : w.status === "REJECTED" ? "var(--danger)" : "var(--admin-accent)" }}>
                            {w.status}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {dashboardTab === "notifications" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", maxHeight: "320px", overflowY: "auto" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Account Notification Center</span>
                  <button
                    onClick={() => {
                      markNotificationsAsRead();
                      showToast("All notifications marked as read.");
                    }}
                    className="btn-action-icon mono"
                    style={{ width: "auto", padding: "0.3rem 0.6rem", fontSize: "0.72rem", height: "auto" }}
                  >
                    <CheckCheck size={14} /> Mark All Read
                  </button>
                </div>

                {notifications
                  .filter((n) => n.targetUser === "all" || n.targetUser === currentUser.username)
                  .map((n) => (
                    <div
                      key={n.id}
                      style={{
                        background: "#020B16",
                        border: n.read ? "1px solid var(--border-subtle)" : "1px solid var(--emerald)",
                        padding: "0.75rem",
                        borderRadius: "8px"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <strong style={{ fontSize: "0.85rem", color: n.read ? "var(--text-secondary)" : "var(--neon-cyan)" }}>
                          {n.title}
                        </strong>
                        <span className="mono" style={{ fontSize: "0.68rem", color: "var(--text-secondary)" }}>
                          {n.date}
                        </span>
                      </div>
                      <p style={{ fontSize: "0.78rem", color: n.read ? "var(--text-secondary)" : "var(--text-primary)", marginTop: "0.25rem" }}>
                        {n.message}
                      </p>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: SUPPORT TICKET */}
      {showTicketModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.45rem", color: "var(--neon-cyan)" }}>
                <LifeBuoy size={18} /> BakaCoin Support Desk
              </h3>
              <button onClick={() => setShowTicketModal(false)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.9rem" }}>
              Tickets are routed directly to: <strong style={{ color: "var(--emerald)" }}>{SUPPORT_EMAIL}</strong>
            </p>
            <form onSubmit={handleSendTicket}>
              <div style={{ marginBottom: "0.75rem" }}>
                <label className="mono card-micro-label">YOUR EMAIL ADDRESS (REQUIRED)</label>
                <input
                  type="email"
                  className="input-styled mono"
                  placeholder="name@domain.com"
                  value={ticketForm.email}
                  onChange={(e) => setTicketForm({ ...ticketForm, email: e.target.value })}
                  required
                />
              </div>
              <div style={{ marginBottom: "0.75rem" }}>
                <label className="mono card-micro-label">INQUIRY CATEGORY</label>
                <select
                  className="input-styled mono"
                  value={ticketForm.category}
                  onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                >
                  <option value="Deposit PIN / Wallet Inquiry">Deposit PIN / Wallet Inquiry</option>
                  <option value="MYR Withdrawal Settlement">MYR Withdrawal Settlement</option>
                  <option value="Trading / Staking / Referral Issue">Trading / Staking / Referral Issue</option>
                  <option value="General Support">General Support</option>
                </select>
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label className="mono card-micro-label">DETAILED MESSAGE</label>
                <textarea
                  className="input-styled mono"
                  rows="4"
                  placeholder="Describe your inquiry or transaction reference..."
                  value={ticketForm.message}
                  onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                  required
                  style={{ resize: "vertical" }}
                />
              </div>
              <button type="submit" className="btn-buy-now mono" style={{ width: "100%", justifyContent: "center", padding: "0.8rem" }} disabled={isSendingTicket}>
                <Send size={15} /> {isSendingTicket ? "Dispatching..." : "Submit Support Ticket"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: AUTHENTICATION & REFERRAL ENTRY */}
      {showAuth && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "460px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800 }}>BakaCoin Account Access</h3>
              <button onClick={() => setShowAuth(false)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ display: "flex", borderBottom: "1px solid var(--border-subtle)", marginBottom: "1rem" }} className="mono">
              <button
                style={{
                  flex: 1,
                  padding: "0.6rem",
                  background: "none",
                  border: "none",
                  borderBottom: authTab === "login" ? "2px solid var(--emerald)" : "none",
                  color: authTab === "login" ? "var(--emerald)" : "var(--text-secondary)",
                  cursor: "pointer",
                  fontWeight: 700
                }}
                onClick={() => setAuthTab("login")}
              >
                Sign In
              </button>
              <button
                style={{
                  flex: 1,
                  padding: "0.6rem",
                  background: "none",
                  border: "none",
                  borderBottom: authTab === "register" ? "2px solid var(--emerald)" : "none",
                  color: authTab === "register" ? "var(--emerald)" : "var(--text-secondary)",
                  cursor: "pointer",
                  fontWeight: 700
                }}
                onClick={() => setAuthTab("register")}
              >
                Create Wallet
              </button>
            </div>
            {authForm.err && (
              <div style={{ background: "rgba(244, 63, 94, 0.15)", color: "#F43F5E", padding: "0.55rem", borderRadius: "6px", fontSize: "0.78rem", marginBottom: "0.8rem" }}>
                {authForm.err}
              </div>
            )}
            <form onSubmit={handleAuthSubmit}>
              <div style={{ marginBottom: "0.8rem" }}>
                <label className="mono card-micro-label">USERNAME</label>
                <input
                  type="text"
                  className="input-styled mono"
                  placeholder="e.g. TraderAlpha"
                  value={authForm.user}
                  onChange={(e) => setAuthForm({ ...authForm, user: e.target.value })}
                  required
                />
              </div>
              <div style={{ marginBottom: authTab === "register" ? "0.8rem" : "1.2rem" }}>
                <label className="mono card-micro-label">PASSWORD</label>
                <input
                  type="password"
                  className="input-styled mono"
                  placeholder="••••••••"
                  value={authForm.pass}
                  onChange={(e) => setAuthForm({ ...authForm, pass: e.target.value })}
                  required
                />
              </div>
              {authTab === "register" && (
                <div style={{ marginBottom: "1.2rem" }}>
                  <label className="mono card-micro-label">
                    REFERRAL CODE (OPTIONAL • +5.00 BKC WELCOME BONUS)
                  </label>
                  <input
                    type="text"
                    className="input-styled mono"
                    style={{ textTransform: "uppercase" }}
                    placeholder="BKC-XXXXX"
                    value={authForm.referralCode}
                    onChange={(e) =>
                      setAuthForm({ ...authForm, referralCode: e.target.value })
                    }
                  />
                </div>
              )}
              <button type="submit" className="btn-buy-now mono" style={{ width: "100%", justifyContent: "center", padding: "0.75rem" }}>
                {authTab === "login" ? "Authenticate & Sign In" : "Provision BakaCoin Wallet"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: REDEEM DEPOSIT PIN */}
      {showRedeem && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "460px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
              <h3 style={{ fontSize: "1.05rem", display: "flex", alignItems: "center", gap: "0.45rem", color: "var(--emerald)" }}>
                <Ticket size={18} /> Redeem MYR Deposit PIN
              </h3>
              <button onClick={() => setShowRedeem(false)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>
            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="menu-item-btn accent-register"
              style={{ justifyContent: "center", padding: "0.65rem", marginBottom: "1rem" }}
            >
              <MessageCircle size={16} /> Purchase Deposit PIN via WhatsApp ({WHATSAPP_PHONE})
            </a>
            <form onSubmit={handleRedeem}>
              <label className="mono card-micro-label">ENTER VOUCHER PIN CODE</label>
              <input
                type="text"
                className="input-styled mono"
                style={{ textAlign: "center", fontSize: "1.1rem", letterSpacing: "2px", textTransform: "uppercase" }}
                placeholder="BK5-XXXX-XXXX"
                value={inputPin}
                onChange={(e) => setInputPin(e.target.value)}
                required
              />
              <button type="submit" className="btn-buy-now mono" style={{ width: "100%", justifyContent: "center", padding: "0.75rem", marginTop: "0.85rem" }}>
                Settle Deposit into MYR Wallet
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADMIN CONTROL PORTAL */}
      {showAdmin && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ borderColor: "var(--admin-accent)", maxWidth: "800px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
              <h3 style={{ fontSize: "1.1rem", display: "flex", alignItems: "center", gap: "0.45rem", color: "var(--admin-accent)" }}>
                <ShieldAlert size={18} /> BakaCoin Administrative Control Portal
              </h3>
              <button onClick={() => setShowAdmin(false)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            {!isAdmin ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (adminPin === ADMIN_PIN) {
                    setIsAdmin(true);
                    setAdminPin("");
                    logAuditAction("ADMIN_LOGIN", "Administrative session authenticated.", "ADMIN");
                  } else showToast("Access Denied: Invalid Administrator PIN.");
                }}
              >
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.6rem" }}>
                  Enter 6-digit Security PIN to unlock administrative controls:
                </p>
                <input
                  type="password"
                  maxLength={6}
                  className="input-styled mono"
                  style={{ textAlign: "center", fontSize: "1.3rem", letterSpacing: "6px" }}
                  placeholder="••••••"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  autoFocus
                />
                <button
                  type="submit"
                  className="btn-buy-now mono"
                  style={{ width: "100%", justifyContent: "center", padding: "0.75rem", marginTop: "0.85rem", background: "var(--admin-accent)", color: "#020B16" }}
                >
                  Authenticate Access
                </button>
              </form>
            ) : (
              <div>
                <div style={{ display: "flex", gap: "0.4rem", overflowX: "auto", paddingBottom: "0.5rem", marginBottom: "1rem" }} className="mono">
                  <button className={`filter-btn ${adminTab === "analytics" ? "active" : ""}`} onClick={() => setAdminTab("analytics")}>Analytics</button>
                  <button className={`filter-btn ${adminTab === "market" ? "active" : ""}`} onClick={() => setAdminTab("market")}>Market Control</button>
                  <button className={`filter-btn ${adminTab === "limits" ? "active" : ""}`} onClick={() => setAdminTab("limits")}>
                    Limit Book ({limitOrders.filter((l) => l.status === "OPEN").length})
                  </button>
                  <button className={`filter-btn ${adminTab === "withdraws" ? "active" : ""}`} onClick={() => setAdminTab("withdraws")}>
                    Withdrawals {pendingWithdrawsCount > 0 && `(${pendingWithdrawsCount})`}
                  </button>
                  <button className={`filter-btn ${adminTab === "pins" ? "active" : ""}`} onClick={() => setAdminTab("pins")}>Deposit PINs</button>
                  <button className={`filter-btn ${adminTab === "users" ? "active" : ""}`} onClick={() => setAdminTab("users")}>Wallets & Airdrop</button>
                  <button className={`filter-btn ${adminTab === "support" ? "active" : ""}`} onClick={() => setAdminTab("support")}>Tickets</button>
                  <button className={`filter-btn ${adminTab === "settings" ? "active" : ""}`} onClick={() => setAdminTab("settings")}>Settings</button>
                  <button className={`filter-btn ${adminTab === "audit" ? "active" : ""}`} onClick={() => setAdminTab("audit")}>Audit Log</button>
                </div>

                {adminTab === "analytics" && (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "0.75rem" }}>
                    <div className="admin-stat-box"><span>FIAT VOLUME</span><strong style={{ color: "var(--emerald)" }}>RM {market.volumeMyr.toFixed(2)}</strong></div>
                    <div className="admin-stat-box"><span>FEE REVENUE</span><strong style={{ color: "var(--neon-cyan)" }}>RM {totalFeeRevenue.toFixed(2)}</strong></div>
                    <div className="admin-stat-box"><span>TOTAL WALLETS</span><strong style={{ color: "var(--admin-accent)" }}>{usersDb.length}</strong></div>
                    <div className="admin-stat-box"><span>OPEN LIMITS</span><strong>{limitOrders.filter((l) => l.status === "OPEN").length}</strong></div>
                    <div className="admin-stat-box"><span>ACTIVE STAKES</span><strong>{stakes.filter((s) => s.status === "ACTIVE").length}</strong></div>
                    <div className="admin-stat-box"><span>PENDING WITHDRAWS</span><strong style={{ color: "var(--danger)" }}>{pendingWithdrawsCount}</strong></div>
                  </div>
                )}

                {adminTab === "market" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                    <div style={{ background: "#020B16", padding: "0.9rem", borderRadius: "10px", border: "1px solid var(--border-subtle)" }}>
                      <div className="mono" style={{ fontSize: "0.82rem", marginBottom: "0.6rem" }}>
                        Current Market Price: <strong style={{ color: "var(--emerald)" }}>RM {market.price.toFixed(4)} / BKC</strong>
                      </div>
                      <form onSubmit={handleAdminSetPrice} style={{ display: "flex", gap: "0.5rem" }}>
                        <input
                          type="number"
                          step="0.0001"
                          min="0.005"
                          className="input-styled mono"
                          style={{ margin: 0 }}
                          placeholder="Set custom price (RM, e.g. 0.0850)"
                          value={adminPriceInput}
                          onChange={(e) => setAdminPriceInput(e.target.value)}
                          required
                        />
                        <button type="submit" className="btn-buy-now mono" style={{ flexShrink: 0 }}>Apply Price</button>
                      </form>
                      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.7rem", flexWrap: "wrap" }}>
                        <button type="button" className="btn-buy-now mono" onClick={() => handleAdminPumpDump(1.1)}>Surge +10%</button>
                        <button type="button" className="btn-buy-now mono" style={{ background: "var(--danger)", color: "#fff" }} onClick={() => handleAdminPumpDump(0.9)}>Correction -10%</button>
                        <button type="button" className="btn-action-icon mono" style={{ width: "auto", padding: "0 0.85rem" }} onClick={() => setMarket((prev) => ({ ...prev, autoTick: !prev.autoTick }))}>
                          Auto-Tick: {market.autoTick ? "ENABLED" : "PAUSED"}
                        </button>
                      </div>
                    </div>

                    <div style={{ background: "#020B16", padding: "0.9rem", borderRadius: "10px", border: "1px solid var(--border-subtle)", display: "flex", gap: "0.5rem", alignItems: "center" }}>
                      <span className="mono" style={{ fontSize: "0.78rem", flexShrink: 0 }}>Trading Fee (%):</span>
                      <input type="number" step="0.1" min="0" max="10" className="input-styled mono" style={{ margin: 0 }} value={adminFeeInput} onChange={(e) => setAdminFeeInput(e.target.value)} />
                      <button
                        type="button"
                        className="btn-buy-now mono"
                        onClick={() => {
                          const f = Math.max(0, Math.min(10, parseFloat(adminFeeInput) || 0));
                          setMarket((prev) => ({ ...prev, tradingFeePercent: f }));
                          showToast(`Trading fee updated to ${f}%.`);
                        }}
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}

                {adminTab === "limits" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem", maxHeight: "340px", overflowY: "auto" }}>
                    {limitOrders.length === 0 ? (
                      <p style={{ textAlign: "center", padding: "1.5rem", color: "var(--text-secondary)" }}>No limit orders recorded.</p>
                    ) : (
                      limitOrders.map((o) => (
                        <div key={o.id} className="mono" style={{ background: "#020B16", padding: "0.75rem", borderRadius: "8px", border: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", fontSize: "0.76rem" }}>
                          <div>
                            <strong style={{ color: o.side === "buy" ? "var(--emerald)" : "var(--danger)" }}>
                              {o.side.toUpperCase()} • {o.id} ({o.username})
                            </strong>
                            <div style={{ color: "var(--text-secondary)" }}>
                              Target: RM {o.targetPrice.toFixed(4)} • {o.side === "buy" ? `RM ${o.amountMyr}` : `${o.bkcAmount} BKC`}
                            </div>
                          </div>
                          <span style={{ color: o.status === "FILLED" ? "var(--emerald)" : o.status === "OPEN" ? "var(--neon-cyan)" : "var(--text-secondary)" }}>
                            {o.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {adminTab === "withdraws" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", maxHeight: "340px", overflowY: "auto" }}>
                    {withdraws.length === 0 ? (
                      <p style={{ textAlign: "center", padding: "1.5rem", color: "var(--text-secondary)" }}>No withdrawal requests found.</p>
                    ) : (
                      withdraws.map((w) => (
                        <div key={w.id} className="mono" style={{ background: "#020B16", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--border-subtle)" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <div>
                              <strong>{w.id} • {w.username}</strong>
                              <div style={{ fontSize: "0.74rem", color: "var(--text-secondary)" }}>{w.bankName} • {w.accountNo} ({w.accountHolder})</div>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <strong style={{ color: "var(--emerald)" }}>RM {w.amountMyr.toFixed(2)}</strong>
                              <div style={{ fontSize: "0.7rem", color: w.status === "COMPLETED" ? "var(--emerald)" : w.status === "REJECTED" ? "var(--danger)" : "var(--admin-accent)" }}>{w.status}</div>
                            </div>
                          </div>
                          {w.status === "PENDING" && (
                            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.6rem" }}>
                              <button className="btn-buy-now mono" style={{ flex: 1, justifyContent: "center" }} onClick={() => handleProcessWithdraw(w.id, "APPROVE")}><Check size={14} /> Approve Settlement</button>
                              <button className="btn-buy-now mono" style={{ flex: 1, justifyContent: "center", background: "var(--danger)", color: "#fff" }} onClick={() => handleProcessWithdraw(w.id, "REJECT")}><X size={14} /> Decline & Refund</button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {adminTab === "pins" && (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.45rem", marginBottom: "0.7rem" }}>
                      <button onClick={() => handleGeneratePin(1)} className="btn-buy-now mono" style={{ justifyContent: "center" }}>+ RM 1</button>
                      <button onClick={() => handleGeneratePin(5)} className="btn-buy-now mono" style={{ justifyContent: "center" }}>+ RM 5</button>
                      <button onClick={() => handleGeneratePin(10)} className="btn-buy-now mono" style={{ justifyContent: "center", background: "var(--neon-cyan)" }}>+ RM 10</button>
                      <button onClick={() => handleGeneratePin(50)} className="btn-buy-now mono" style={{ justifyContent: "center", background: "var(--admin-accent)" }}>+ RM 50</button>
                    </div>
                    <div style={{ display: "flex", gap: "0.45rem", marginBottom: "0.85rem" }}>
                      <input type="number" min="1" className="input-styled mono" style={{ margin: 0 }} placeholder="Custom MYR amount" value={customPinVal} onChange={(e) => setCustomPinVal(e.target.value)} />
                      <button onClick={() => handleGeneratePin(customPinVal)} className="btn-buy-now mono" style={{ flexShrink: 0 }}>Generate Custom PIN</button>
                    </div>
                    <div style={{ maxHeight: "200px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                      {pinDb.map((pin, i) => (
                        <div key={i} className="mono" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#020B16", padding: "0.5rem 0.75rem", borderRadius: "6px", fontSize: "0.78rem" }}>
                          <div>
                            <strong>{pin.code}</strong> (RM {pin.value}) -{" "}
                            <span style={{ color: pin.status === "AVAILABLE" ? "var(--emerald)" : "var(--text-secondary)" }}>{pin.status}</span>
                          </div>
                          <div style={{ display: "flex", gap: "0.4rem" }}>
                            {pin.status === "AVAILABLE" && (
                              <button onClick={() => copyToClipboard(pin.code, () => showToast("PIN copied."))} style={{ background: "none", border: "none", color: "var(--neon-cyan)", cursor: "pointer" }}>Copy</button>
                            )}
                            <button onClick={() => handleDeletePin(pin.code)} style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer" }}><Trash2 size={13} /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {adminTab === "users" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                    <form onSubmit={handleAdminAirdrop} style={{ background: "#020B16", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--border-subtle)", display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                      <input type="text" className="input-styled mono" style={{ margin: 0, flex: 2, minWidth: "140px" }} placeholder="Recipient Username" value={airdropForm.username} onChange={(e) => setAirdropForm({ ...airdropForm, username: e.target.value })} required />
                      <input type="number" step="any" min="0.1" className="input-styled mono" style={{ margin: 0, flex: 1, minWidth: "90px" }} placeholder="BKC" value={airdropForm.bkc} onChange={(e) => setAirdropForm({ ...airdropForm, bkc: e.target.value })} required />
                      <button type="submit" className="btn-buy-now mono"><CheckCircle2 size={14} /> Dispatch Allocation</button>
                    </form>

                    <div style={{ maxHeight: "230px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                      {usersDb.length === 0 ? (
                        <p style={{ textAlign: "center", padding: "1rem", color: "var(--text-secondary)" }}>No registered wallets found.</p>
                      ) : (
                        usersDb.map((u) => (
                          <div key={u.id} className="mono" style={{ background: "#020B16", padding: "0.65rem 0.8rem", borderRadius: "8px", display: "flex", justifyContent: "space-between", fontSize: "0.75rem" }}>
                            <div>
                              <strong style={{ color: "#fff" }}>{u.username}</strong> • Ref: {u.referralCode} ({u.referralCount || 0})
                              <div style={{ color: "var(--neon-cyan)", fontSize: "0.68rem" }}>{u.walletAddress}</div>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <div style={{ color: "var(--emerald)", fontWeight: 800 }}>{u.bkcBalance.toFixed(4)} BKC</div>
                              <div style={{ color: "var(--text-secondary)" }}>RM {u.myrBalance.toFixed(2)}</div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {adminTab === "support" && (
                  <div style={{ display: "grid", gap: "0.5rem", maxHeight: "340px", overflowY: "auto" }}>
                    {supportTickets.length ? (
                      supportTickets.map((t) => (
                        <div key={t.id} style={{ background: "#020B16", padding: "0.8rem", borderRadius: "8px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <strong>{t.id} • {t.category}</strong>
                            <span className="mono" style={{ color: t.status === "OPEN" ? "var(--admin-accent)" : "var(--emerald)" }}>{t.status}</span>
                          </div>
                          <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>{t.name} • {t.email}</p>
                          <p style={{ fontSize: "0.82rem", margin: "0.35rem 0", whiteSpace: "pre-wrap" }}>{t.message}</p>
                          <button
                            className="btn-action-icon mono"
                            style={{ width: "auto", padding: "0 0.7rem", fontSize: "0.72rem" }}
                            onClick={() =>
                              setSupportTickets((prev) =>
                                prev.map((x) => (x.id === t.id ? { ...x, status: x.status === "OPEN" ? "RESOLVED" : "OPEN" } : x))
                              )
                            }
                          >
                            Toggle Status
                          </button>
                        </div>
                      ))
                    ) : (
                      <p style={{ textAlign: "center", padding: "1rem", color: "var(--text-secondary)" }}>No support tickets logged.</p>
                    )}
                  </div>
                )}

                {adminTab === "settings" && (
                  <div style={{ display: "grid", gap: "0.8rem" }}>
                    <div style={{ background: "#020B16", padding: "0.85rem", borderRadius: "8px" }}>
                      <h4 style={{ marginBottom: "0.4rem" }}>Platform Announcement</h4>
                      <textarea className="input-styled mono" rows="2" value={storeSettings.announcement} onChange={(e) => setStoreSettings({ ...storeSettings, announcement: e.target.value })} />
                      <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginTop: "0.45rem", fontSize: "0.8rem" }}>
                        <input type="checkbox" checked={storeSettings.announcementActive} onChange={(e) => setStoreSettings({ ...storeSettings, announcementActive: e.target.checked })} /> Enable Announcement Banner
                      </label>
                      <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginTop: "0.45rem", fontSize: "0.8rem" }}>
                        <input type="checkbox" checked={storeSettings.maintenance} onChange={(e) => setStoreSettings({ ...storeSettings, maintenance: e.target.checked })} /> Maintenance Mode (Suspend Market Execution)
                      </label>
                    </div>
                    <div style={{ background: "#020B16", padding: "0.85rem", borderRadius: "8px" }}>
                      <h4 style={{ marginBottom: "0.5rem" }}>System Snapshot (Backup & Restore)</h4>
                      <button className="btn-buy-now mono" onClick={exportBackup}>Export JSON Backup</button>
                      <textarea className="input-styled mono" rows="3" placeholder="Paste JSON backup payload here to restore..." value={restoreInput} onChange={(e) => setRestoreInput(e.target.value)} />
                      <button className="btn-action-icon mono" style={{ width: "auto", padding: "0 0.85rem", marginTop: "0.5rem" }} onClick={restoreBackup}>Restore System State</button>
                    </div>
                  </div>
                )}

                {adminTab === "audit" && (
                  <div style={{ maxHeight: "260px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    {auditLogs.map((log) => (
                      <div key={log.id} className="mono" style={{ background: "#020B16", padding: "0.55rem 0.75rem", borderRadius: "6px", fontSize: "0.74rem", border: "1px solid var(--border-subtle)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", color: "var(--neon-cyan)" }}>
                          <strong>{log.action}</strong>
                          <span style={{ color: "var(--text-secondary)" }}>{log.date}</span>
                        </div>
                        <div style={{ color: "var(--text-secondary)", marginTop: "0.15rem" }}>
                          Actor: {log.actor} {log.details && `• ${log.details}`}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
