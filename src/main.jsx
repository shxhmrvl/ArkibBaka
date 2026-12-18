import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom/client";
import "./style.css";
import {
  Coins, TrendingUp, TrendingDown, ArrowUpDown, Wallet, KeyRound,
  User, LogIn, LogOut, UserPlus, ShieldAlert, X, Copy, Ticket,
  MessageCircle, Sparkles, ArrowRight, Search, Check, Send, LifeBuoy,
  Clock, ShieldCheck, Menu, Bell, CheckCheck, Trash2, Activity,
  Flame, Repeat, Landmark, Lock, Unlock, RefreshCw, ArrowUpRight,
  ArrowDownLeft, Layers, Database, BarChart2, Target, Ban
} from "lucide-react";

// KONFIGURASI PENTADBIR & SOKONGAN
const ADMIN_PIN = "200200";
const SUPPORT_EMAIL = "shhmrvl@gmail.com";
const WHATSAPP_PHONE = "018-3915460";
const WHATSAPP_LINK =
  "https://wa.me/60183915460?text=Salam%20Admin,%20saya%20nak%20beli%20PIN%20Topup%20BakaCoin%20(BKC)";

const TOTAL_MAX_SUPPLY = 1000000;

// PELAN STAKING BAKACOIN
const STAKING_POOLS = [
  {
    id: "flex",
    name: "Flexible Vault",
    apy: 8,
    lockDays: 0,
    minStake: 10,
    badge: "Bebas Unstake",
    desc: "Keluarkan BKC bila-bila masa tanpa tempoh kunci."
  },
  {
    id: "growth30",
    name: "Growth Node 30D",
    apy: 18,
    lockDays: 30,
    minStake: 50,
    badge: "Popular",
    desc: "Hasil APY sederhana dengan tempoh kunci 30 hari."
  },
  {
    id: "diamond90",
    name: "Diamond Validator 90D",
    apy: 32,
    lockDays: 90,
    minStake: 200,
    badge: "APY Tertinggi",
    desc: "Ganjaran maksimum untuk pemegang jangka panjang."
  }
];

// HELPER STORAN TEMPATAN ATOMIK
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

// FUNGSI SALIN SEJAGAT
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
    console.error("Copy failed", err);
  }
  document.body.removeChild(textArea);
};

// PENJANA IDENTITI KRIPTO & PIN
const genPinWithVal = (value) =>
  `BK${value}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

const genWalletAddress = () => {
  const part1 = Math.random().toString(36).substring(2, 6).toUpperCase();
  const part2 = Math.floor(1000 + Math.random() * 9000);
  const part3 = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `BKC${part1}${part2}${part3}`;
};

const genTxHash = () => {
  let hex = "";
  for (let i = 0; i < 14; i++) {
    hex += Math.floor(Math.random() * 16)
      .toString(16)
      .toUpperCase();
  }
  return `0xBKC${hex}`;
};

// JANA DATA OHLC CANDLESTICK PERMULAAN
const buildInitialCandles = () => {
  const closes = [
    1.08, 1.11, 1.09, 1.13, 1.16, 1.14, 1.18, 1.17, 1.21, 1.23, 1.19, 1.22,
    1.25, 1.23, 1.26, 1.28, 1.24, 1.25, 1.27, 1.24, 1.26, 1.29, 1.27, 1.25
  ];
  return closes.map((close, idx) => {
    const open = idx === 0 ? 1.06 : closes[idx - 1];
    const high = +Math.max(open, close, close * 1.015).toFixed(4);
    const low = +Math.min(open, close, close * 0.985).toFixed(4);
    return {
      time: `C-${closes.length - idx}`,
      open: +open.toFixed(4),
      high,
      low,
      close: +close.toFixed(4)
    };
  });
};

const INITIAL_MARKET = {
  price: 1.25,
  openPrice: 1.08,
  high24h: 1.29,
  low24h: 1.05,
  volumeMyr: 18420.5,
  circulatingBkc: 125400,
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
    bkcAmount: 125400,
    myrAmount: 156750,
    feeMyr: 0,
    priceAtTx: 1.25,
    status: "CONFIRMED",
    note: "Kecairan permulaan rangkaian BakaCoin",
    createdAt: "Hari Ini"
  }
];

function App() {
  // PENGGUNA & SESI
  const [usersDb, setUsersDb] = useState(() =>
    loadStorage("bakacoin_users_v2", [])
  );
  const [currentUsername, setCurrentUsername] = useState(() =>
    loadStorage("bakacoin_session_v2", "")
  );
  const currentUser =
    usersDb.find((u) => u.username === currentUsername) || null;

  // PASARAN, LIMIT ORDERS, LEDGER, STAKING & WITHDRAWAL
  const [market, setMarket] = useState(() =>
    loadStorage("bakacoin_market_v2", INITIAL_MARKET)
  );
  const [limitOrders, setLimitOrders] = useState(() =>
    loadStorage("bakacoin_limit_orders_v2", [])
  );
  const [txLedger, setTxLedger] = useState(() =>
    loadStorage("bakacoin_tx_v2", INITIAL_TX)
  );
  const [stakes, setStakes] = useState(() =>
    loadStorage("bakacoin_stakes_v2", [])
  );
  const [withdraws, setWithdraws] = useState(() =>
    loadStorage("bakacoin_withdraws_v2", [])
  );

  // PIN, AUDIT, NOTIFIKASI, TIKET & TETAPAN
  const [pinDb, setPinDb] = useState(() =>
    loadStorage("bakacoin_pins_v2", [
      { code: "BK5-8888-9999", value: 5, status: "AVAILABLE" },
      { code: "BK10-1111-2222", value: 10, status: "AVAILABLE" },
      { code: "BK50-3333-4444", value: 50, status: "AVAILABLE" }
    ])
  );
  const [auditLogs, setAuditLogs] = useState(() =>
    loadStorage("bakacoin_audit_v2", [
      {
        id: 1,
        action: "CHAIN_INITIALIZED",
        actor: "SYSTEM",
        details: "Rangkaian BakaCoin Pro v2 dilancarkan.",
        date: new Date().toLocaleString("ms-MY")
      }
    ])
  );
  const [notifications, setNotifications] = useState(() =>
    loadStorage("bakacoin_notifications_v2", [
      {
        id: 1,
        targetUser: "all",
        title: "Selamat Datang ke BakaCoin Pro!",
        message:
          "Tebus PIN Baucar untuk bonus deposit pertama, cuba Limit Order & carta Candlestick masa nyata.",
        read: false,
        date: "Hari Ini"
      }
    ])
  );
  const [supportTickets, setSupportTickets] = useState(() =>
    loadStorage("bakacoin_tickets_v2", [])
  );
  const [storeSettings, setStoreSettings] = useState(() =>
    loadStorage("bakacoin_settings_v2", {
      announcement:
        "🔥 BakaCoin Pro Mainnet! Carta Candlestick OHLC, Order Book Langsung & Staking APY sehingga 32%.",
      announcementActive: true,
      maintenance: false
    })
  );

  // UI NAVIGATION & MODALS
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const [showAuth, setShowAuth] = useState(false);
  const [authTab, setAuthTab] = useState("login");
  const [authForm, setAuthForm] = useState({ user: "", pass: "", err: "" });

  const [showRedeem, setShowRedeem] = useState(false);
  const [inputPin, setInputPin] = useState("");

  const [showDashboard, setShowDashboard] = useState(false);
  const [dashboardTab, setDashboardTab] = useState("overview");
  const [selectedTx, setSelectedTx] = useState(null);

  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    name: "",
    email: "",
    category: "Masalah Deposit PIN / Dompet",
    message: ""
  });
  const [isSendingTicket, setIsSendingTicket] = useState(false);

  // CHART & EXCHANGE TERMINAL STATE
  const [chartMode, setChartMode] = useState("candle"); // "candle" | "area"
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [orderType, setOrderType] = useState("market"); // "market" | "limit"
  const [tradeSide, setTradeSide] = useState("buy"); // "buy" | "sell"
  const [tradeInput, setTradeInput] = useState("");
  const [limitPriceInput, setLimitPriceInput] = useState("");

  const [transferForm, setTransferForm] = useState({
    recipient: "",
    amount: "",
    note: ""
  });

  // STAKING & WITHDRAW STATE
  const [stakePoolModal, setStakePoolModal] = useState(null);
  const [stakeAmountInput, setStakeAmountInput] = useState("");
  const [withdrawForm, setWithdrawForm] = useState({
    amountMyr: "",
    bankName: "Maybank",
    accountNo: "",
    accountHolder: ""
  });

  // BLOCK EXPLORER FILTER
  const [ledgerFilter, setLedgerFilter] = useState("ALL");
  const [ledgerSearch, setLedgerSearch] = useState("");

  // ADMIN PORTAL STATE
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminTab, setAdminTab] = useState("analytics");
  const [adminPriceInput, setAdminPriceInput] = useState("");
  const [adminFeeInput, setAdminFeeInput] = useState(
    String(market.tradingFeePercent ?? 0.5)
  );
  const [customPinVal, setCustomPinVal] = useState("100");
  const [airdropForm, setAirdropForm] = useState({ username: "", bkc: "50" });
  const [restoreInput, setRestoreInput] = useState("");

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toast, setToast] = useState("");
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  // PERSISTENCE
  useEffect(() => saveStorage("bakacoin_users_v2", usersDb), [usersDb]);
  useEffect(() => saveStorage("bakacoin_session_v2", currentUsername), [currentUsername]);
  useEffect(() => saveStorage("bakacoin_market_v2", market), [market]);
  useEffect(() => saveStorage("bakacoin_limit_orders_v2", limitOrders), [limitOrders]);
  useEffect(() => saveStorage("bakacoin_tx_v2", txLedger), [txLedger]);
  useEffect(() => saveStorage("bakacoin_stakes_v2", stakes), [stakes]);
  useEffect(() => saveStorage("bakacoin_withdraws_v2", withdraws), [withdraws]);
  useEffect(() => saveStorage("bakacoin_pins_v2", pinDb), [pinDb]);
  useEffect(() => saveStorage("bakacoin_audit_v2", auditLogs), [auditLogs]);
  useEffect(() => saveStorage("bakacoin_notifications_v2", notifications), [notifications]);
  useEffect(() => saveStorage("bakacoin_tickets_v2", supportTickets), [supportTickets]);
  useEffect(() => saveStorage("bakacoin_settings_v2", storeSettings), [storeSettings]);

  // PEMASA STAKING (1s)
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // HELPER APPEND CANDLE KE PASARAN
  const pushCandleToMarket = (prev, nextPrice, extraVolume = 0, extraCirculating = 0) => {
    const prevClose = prev.price;
    const open = prevClose;
    const close = Math.max(0.05, +nextPrice.toFixed(4));
    const wickUp = Math.max(open, close) * (1 + Math.random() * 0.01);
    const wickDown = Math.min(open, close) * (1 - Math.random() * 0.01);
    const timeStr = new Date().toLocaleTimeString("ms-MY", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    const newCandle = {
      time: timeStr,
      open: +open.toFixed(4),
      high: +wickUp.toFixed(4),
      low: +Math.max(0.05, wickDown).toFixed(4),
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

  // SIMULASI TICKER HARGA LANGSUNG (SETIAP 3.5 SAAT)
  useEffect(() => {
    if (!market.autoTick) return;
    const id = setInterval(() => {
      setMarket((prev) => {
        const delta = (Math.random() - 0.49) * 0.03; // ±1.5%
        return pushCandleToMarket(prev, prev.price * (1 + delta));
      });
    }, 3500);
    return () => clearInterval(id);
  }, [market.autoTick]);

  // ENJIN PADANAN LIMIT ORDER AUTOMATIK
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
              filledAt: new Date().toLocaleString("ms-MY")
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

          updated = updated.map((u) =>
            u.username === ord.username
              ? {
                  ...u,
                  bkcBalance: +(u.bkcBalance + bkcBought).toFixed(4),
                  totalInvestedMyr: +((u.totalInvestedMyr || 0) + ord.amountMyr).toFixed(2),
                  totalBoughtBkc: +((u.totalBoughtBkc || 0) + bkcBought).toFixed(4)
                }
              : u
          );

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
            note: `Limit Buy ${ord.id} diisi pada RM ${execPrice.toFixed(4)}`,
            createdAt: new Date().toLocaleString("ms-MY")
          });
          newNotifs.push({
            id: Date.now() + Math.random(),
            targetUser: ord.username,
            title: "Limit Buy Terisi!",
            message: `Pesanan ${ord.id} membeli ${bkcBought} BKC pada RM ${execPrice.toFixed(4)} berjaya dilaksanakan.`,
            read: false,
            date: new Date().toLocaleTimeString("ms-MY", { hour: "2-digit", minute: "2-digit" })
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
            note: `Limit Sell ${ord.id} diisi pada RM ${execPrice.toFixed(4)}`,
            createdAt: new Date().toLocaleString("ms-MY")
          });
          newNotifs.push({
            id: Date.now() + Math.random(),
            targetUser: ord.username,
            title: "Limit Sell Terisi!",
            message: `Pesanan ${ord.id} menjual ${ord.bkcAmount} BKC untuk RM ${netMyr.toFixed(2)} berjaya dilaksanakan.`,
            read: false,
            date: new Date().toLocaleTimeString("ms-MY", { hour: "2-digit", minute: "2-digit" })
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
    showToast(`🎯 ${matched.length} Limit Order berjaya dipadankan pada RM ${execPrice.toFixed(4)}!`);
  }, [market.price, limitOrders]);

  // CLICK OUTSIDE & ESCAPE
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

  // HELPER LOG, NOTIFIKASI, LEDGER & GUARDS
  const logAuditAction = (action, details = "", actorOverride) => {
    setAuditLogs((prev) => [
      {
        id: Date.now() + Math.random(),
        action,
        actor: actorOverride || currentUsername || "GUEST",
        details,
        date: new Date().toLocaleString("ms-MY")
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
        date: new Date().toLocaleTimeString("ms-MY", {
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
      createdAt: new Date().toLocaleString("ms-MY")
    };
    setTxLedger((prev) => [entry, ...prev]);
    return entry;
  };

  const requireUser = (fn) => {
    if (!currentUser) {
      setAuthForm({
        user: "",
        pass: "",
        err: "Sila log masuk atau cipta dompet BakaCoin terlebih dahulu!"
      });
      setShowAuth(true);
      return;
    }
    if (storeSettings.maintenance && !isAdmin) {
      return showToast("⚠️ Sistem sedang diselenggara. Operasi dagangan dihentikan sementara.");
    }
    fn();
  };

  // AUTENTIKASI
  const handleAuthSubmit = (e) => {
    e.preventDefault();
    const u = authForm.user.trim();
    const p = authForm.pass;
    if (!u || !p) {
      return setAuthForm({ ...authForm, err: "Sila isi semua ruangan!" });
    }

    if (authTab === "register") {
      if (usersDb.some((x) => x.username.toLowerCase() === u.toLowerCase())) {
        return setAuthForm({ ...authForm, err: "Username sudah wujud!" });
      }
      const walletAddress = genWalletAddress();
      const newUser = {
        id: `USR-${Date.now()}`,
        username: u,
        password: p,
        myrBalance: 0.0,
        bkcBalance: 0.0,
        totalInvestedMyr: 0.0,
        totalBoughtBkc: 0.0,
        walletAddress,
        hasClaimedFirstRechargeBonus: false,
        recharges: [],
        createdAt: new Date().toLocaleString("ms-MY")
      };
      setUsersDb((prev) => [...prev, newUser]);
      setCurrentUsername(u);
      setShowAuth(false);
      logAuditAction("WALLET_CREATED", `${u} (${walletAddress})`, u);
      pushNotification(
        u,
        "Dompet BakaCoin Pro Dicipta!",
        `Alamat dompet anda: ${walletAddress}. Tebus PIN pertama untuk dapatkan Bonus Deposit.`
      );
      showToast(`🎉 Dompet BakaCoin dicipta! Selamat datang, ${u}.`);
    } else {
      const found = usersDb.find(
        (x) => x.username.toLowerCase() === u.toLowerCase() && x.password === p
      );
      if (!found) {
        return setAuthForm({ ...authForm, err: "Username atau Password salah!" });
      }
      setCurrentUsername(found.username);
      setShowAuth(false);
      logAuditAction("USER_LOGIN", `Log masuk: ${found.username}`, found.username);
      showToast(`Selamat kembali, ${found.username}!`);
    }
    setAuthForm({ user: "", pass: "", err: "" });
  };

  const handleLogout = () => {
    logAuditAction("USER_LOGOUT", `Log keluar: ${currentUsername}`);
    setCurrentUsername("");
    setMenuOpen(false);
    setShowDashboard(false);
    showToast("Anda telah log keluar.");
  };

  // TEBUS PIN DEPOSIT (MYR + FIRST RECHARGE BONUS)
  const handleRedeem = (e) => {
    e.preventDefault();
    requireUser(() => {
      const code = inputPin.trim().toUpperCase();
      const target = pinDb.find((p) => p.code.toUpperCase() === code);
      if (!target) return showToast("❌ Kod PIN tidak sah!");
      if (target.status === "USED") {
        return showToast(`❌ PIN telah ditebus oleh ${target.usedBy}!`);
      }

      const isFirstRecharge = !currentUser.hasClaimedFirstRechargeBonus;
      let bonusEarned = 0;
      if (isFirstRecharge) {
        if (target.value === 5) bonusEarned = 1;
        else if (target.value === 10) bonusEarned = 2;
        else if (target.value === 50) bonusEarned = 5;
        else if (target.value >= 100) bonusEarned = +(target.value * 0.1).toFixed(2);
      }

      const totalCredited = +(target.value + bonusEarned).toFixed(2);
      const rechargeRecord = {
        txId: `TX-RCG-${Date.now()}`,
        pinCode: target.code,
        pinValue: target.value,
        bonusGiven: bonusEarned,
        totalCredited,
        status: "SUCCESSFUL",
        date: new Date().toLocaleString("ms-MY")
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
                usedDate: new Date().toLocaleString("ms-MY")
              }
            : p
        )
      );

      recordLedgerTx({
        type: "RECHARGE",
        from: "VOUCHER_PIN",
        to: currentUser.username,
        myrAmount: totalCredited,
        note: `Deposit PIN ${code} (Bonus: RM ${bonusEarned})`
      });
      logAuditAction(
        "MYR_RECHARGE",
        `PIN ${code} (RM${target.value}) + Bonus RM${bonusEarned}`
      );
      pushNotification(
        currentUser.username,
        "Deposit MYR Berjaya",
        `Baki MYR dikreditkan RM ${totalCredited.toFixed(2)} (Bonus: RM ${bonusEarned}).`
      );

      setInputPin("");
      setShowRedeem(false);
      if (bonusEarned > 0) {
        showToast(
          `🎉 FIRST RECHARGE: RM ${target.value} + Bonus RM ${bonusEarned} = RM ${totalCredited.toFixed(
            2
          )}!`
        );
      } else {
        showToast(`✅ RM ${target.value.toFixed(2)} berjaya dimasukkan ke dompet MYR!`);
      }
    });
  };

  // ENJIN DAGANGAN SPOT & LIMIT ORDER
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
        return showToast("Masukkan jumlah dagangan yang sah!");
      }

      // MOD LIMIT ORDER (PESANAN BERSYARAT)
      if (orderType === "limit") {
        const targetPrice = parseFloat(limitPriceInput);
        if (!Number.isFinite(targetPrice) || targetPrice < 0.05) {
          return showToast("Masukkan harga sasaran Limit yang sah (min RM 0.05)!");
        }

        if (tradeSide === "buy") {
          if (parsedTradeAmt < 1) return showToast("Minimum Limit Buy ialah RM 1.00.");
          if (currentUser.myrBalance < parsedTradeAmt) {
            return showToast("Baki MYR tidak mencukupi untuk Limit Order ini!");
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
            createdAt: new Date().toLocaleString("ms-MY")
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
            `🎯 Limit Buy ${newOrd.id} dipasang pada sasaran RM ${newOrd.targetPrice.toFixed(4)}!`
          );
        } else {
          if (parsedTradeAmt < 0.1) return showToast("Minimum Limit Sell ialah 0.1 BKC.");
          if (currentUser.bkcBalance < parsedTradeAmt) {
            return showToast("Baki BKC tidak mencukupi untuk Limit Order ini!");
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
            createdAt: new Date().toLocaleString("ms-MY")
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
            `🎯 Limit Sell ${newOrd.id} dipasang pada sasaran RM ${newOrd.targetPrice.toFixed(4)}!`
          );
        }
      }

      // MOD MARKET ORDER (SERTA-MERTA)
      if (tradeSide === "buy") {
        if (parsedTradeAmt < 1) return showToast("Minimum belian ialah RM 1.00.");
        if (currentUser.myrBalance < parsedTradeAmt) {
          return showToast("Baki MYR tidak mencukupi! Sila tebus PIN Deposit.");
        }

        const fee = +(parsedTradeAmt * feeRate).toFixed(2);
        const netMyr = parsedTradeAmt - fee;
        const executionPrice = market.price;
        const bkcBought = +(netMyr / executionPrice).toFixed(4);

        setUsersDb((prev) =>
          prev.map((u) =>
            u.username === currentUser.username
              ? {
                  ...u,
                  myrBalance: +(u.myrBalance - parsedTradeAmt).toFixed(2),
                  bkcBalance: +(u.bkcBalance + bkcBought).toFixed(4),
                  totalInvestedMyr: +((u.totalInvestedMyr || 0) + parsedTradeAmt).toFixed(2),
                  totalBoughtBkc: +((u.totalBoughtBkc || 0) + bkcBought).toFixed(4)
                }
              : u
          )
        );

        const impact = Math.min(0.025, parsedTradeAmt / 2500);
        setMarket((prev) =>
          pushCandleToMarket(
            prev,
            prev.price * (1 + impact),
            parsedTradeAmt,
            bkcBought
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
          note: `${currentUser.username} beli ${bkcBought} BKC (Market)`
        });
        logAuditAction(
          "SPOT_BUY",
          `${currentUser.username} beli ${bkcBought} BKC (RM ${parsedTradeAmt.toFixed(2)})`
        );
        pushNotification(
          currentUser.username,
          "Belian BKC Berjaya",
          `Anda membeli ${bkcBought} BKC pada RM ${executionPrice.toFixed(4)}.`
        );
        setTradeInput("");
        showToast(`🚀 Berjaya beli ${bkcBought} BKC!`);
      } else {
        if (parsedTradeAmt < 0.1) return showToast("Minimum jualan ialah 0.1 BKC.");
        if (currentUser.bkcBalance < parsedTradeAmt) {
          return showToast("Baki BakaCoin (BKC) anda tidak mencukupi!");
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

        const impact = Math.min(0.025, grossMyr / 2500);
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
          note: `${currentUser.username} jual ${parsedTradeAmt} BKC (Market)`
        });
        logAuditAction(
          "SPOT_SELL",
          `${currentUser.username} jual ${parsedTradeAmt} BKC -> RM ${netMyr.toFixed(2)}`
        );
        pushNotification(
          currentUser.username,
          "Jualan BKC Berjaya",
          `Anda menjual ${parsedTradeAmt} BKC dan menerima RM ${netMyr.toFixed(2)}.`
        );
        setTradeInput("");
        showToast(`💰 Berjaya jual ${parsedTradeAmt} BKC untuk RM ${netMyr.toFixed(2)}!`);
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
    logAuditAction("LIMIT_CANCELLED", `Pesanan ${ord.id} dibatalkan & dana dipulangkan.`);
    showToast(`🚫 Pesanan ${ord.id} dibatalkan. Dana dikembalikan ke dompet.`);
  };

  // PINDAHAN P2P
  const handleTransferBkc = (e) => {
    e.preventDefault();
    requireUser(() => {
      const targetKey = transferForm.recipient.trim();
      const amount = parseFloat(transferForm.amount);
      if (!targetKey || !Number.isFinite(amount) || amount <= 0) {
        return showToast("Masukkan penerima dan jumlah BKC yang sah!");
      }
      if (currentUser.bkcBalance < amount) {
        return showToast("Baki BKC anda tidak mencukupi!");
      }

      const recipientUser = usersDb.find(
        (u) =>
          u.username.toLowerCase() === targetKey.toLowerCase() ||
          u.walletAddress.toLowerCase() === targetKey.toLowerCase()
      );
      if (!recipientUser) {
        return showToast("❌ Pengguna atau Wallet Address tidak dijumpai!");
      }
      if (recipientUser.username === currentUser.username) {
        return showToast("Tidak boleh hantar ke dompet sendiri!");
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
          `Pindahan ${currentUser.username} → ${recipientUser.username}`
      });
      logAuditAction(
        "P2P_TRANSFER",
        `${currentUser.username} hantar ${amount} BKC ke ${recipientUser.username}`
      );
      pushNotification(
        recipientUser.username,
        "Terima Pindahan BKC!",
        `Anda menerima +${amount} BKC daripada ${currentUser.username}.`
      );
      setTransferForm({ recipient: "", amount: "", note: "" });
      showToast(`⚡ ${amount} BKC berjaya dihantar ke ${recipientUser.username}!`);
    });
  };

  // ENJIN STAKING (10s = 1 HARI APY SIMULASI)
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
        return showToast(`Minimum stake ialah ${stakePoolModal.minStake} BKC.`);
      }
      if (currentUser.bkcBalance < amt) {
        return showToast("Baki BKC anda tidak mencukupi!");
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
        note: `Stake ${amt} BKC (${stakePoolModal.name})`
      });
      logAuditAction("BKC_STAKED", `${currentUser.username} stake ${amt} BKC`);
      setStakeAmountInput("");
      setStakePoolModal(null);
      showToast(`🔒 Berjaya stake ${amt} BKC di ${stakePoolModal.name}!`);
    });
  };

  const handleClaimStakeReward = (stake) => {
    requireUser(() => {
      const reward = calcAccruedReward(stake);
      if (reward < 0.0001) {
        return showToast("Ganjaran masih kecil. Tunggu beberapa saat lagi.");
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
        note: `Tuntutan ganjaran ${stake.poolName}`
      });
      showToast(`✨ +${reward.toFixed(4)} BKC ganjaran staking dituntut!`);
    });
  };

  const handleUnstake = (stake) => {
    requireUser(() => {
      if (nowMs < stake.unlockAtMs) {
        const remainSec = Math.ceil((stake.unlockAtMs - nowMs) / 1000);
        return showToast(`⏳ Masih dikunci! Baki masa: ${remainSec}s lagi.`);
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
        note: `Unstake ${stake.amountBkc} BKC + ${finalReward.toFixed(4)} BKC ganjaran`
      });
      showToast(`🔓 Unstake berjaya! ${totalReturn.toFixed(4)} BKC dipulangkan.`);
    });
  };

  // PENGELUARAN MYR
  const handleWithdrawSubmit = (e) => {
    e.preventDefault();
    requireUser(() => {
      const amt = parseFloat(withdrawForm.amountMyr);
      if (!Number.isFinite(amt) || amt < 10) {
        return showToast("Minimum pengeluaran MYR ialah RM 10.00.");
      }
      if (currentUser.myrBalance < amt) {
        return showToast("Baki MYR tidak mencukupi!");
      }
      if (!withdrawForm.accountNo.trim() || !withdrawForm.accountHolder.trim()) {
        return showToast("Lengkapkan nombor akaun dan nama pemegang bank.");
      }

      const req = {
        id: `WD-${Math.floor(10000 + Math.random() * 90000)}`,
        username: currentUser.username,
        amountMyr: +amt.toFixed(2),
        bankName: withdrawForm.bankName,
        accountNo: withdrawForm.accountNo.trim(),
        accountHolder: withdrawForm.accountHolder.trim(),
        status: "PENDING",
        createdAt: new Date().toLocaleString("ms-MY"),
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
        note: `Permohonan pengeluaran ${req.id}`
      });
      logAuditAction("WITHDRAW_REQUEST", `${currentUser.username} mohon RM ${amt.toFixed(2)}`);
      pushNotification(
        currentUser.username,
        "Permohonan Pengeluaran Dihantar",
        `Pengeluaran RM ${amt.toFixed(2)} (${req.id}) sedang disemak Admin.`
      );
      setWithdrawForm({
        amountMyr: "",
        bankName: "Maybank",
        accountNo: "",
        accountHolder: ""
      });
      showToast(`✅ Permohonan ${req.id} berjaya dihantar!`);
    });
  };

  const handleProcessWithdraw = (wdId, action) => {
    const target = withdraws.find((w) => w.id === wdId);
    if (!target || target.status !== "PENDING") return;
    const newStatus = action === "APPROVE" ? "COMPLETED" : "REJECTED";

    setWithdraws((prev) =>
      prev.map((w) =>
        w.id === wdId
          ? { ...w, status: newStatus, processedAt: new Date().toLocaleString("ms-MY") }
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
        "Pengeluaran Ditolak (Refund)",
        `Permohonan ${wdId} ditolak. RM ${target.amountMyr.toFixed(2)} dipulangkan ke dompet.`
      );
    } else {
      pushNotification(
        target.username,
        "Pengeluaran Selesai!",
        `RM ${target.amountMyr.toFixed(2)} dipindahkan ke ${target.bankName} anda.`
      );
    }
    logAuditAction("WITHDRAW_PROCESSED", `${wdId} → ${newStatus}`, "ADMIN");
    showToast(`Pengeluaran ${wdId} ditandakan ${newStatus}.`);
  };

  // TIKET BANTUAN
  const handleSendTicket = async (e) => {
    e.preventDefault();
    if (!ticketForm.email || !ticketForm.message) {
      return showToast("Lengkapkan emel & mesej!");
    }
    setIsSendingTicket(true);
    const ticketId = `#TKT-${Math.floor(1000 + Math.random() * 9000)}`;
    setSupportTickets((prev) => [
      {
        id: ticketId,
        name: ticketForm.name || currentUser?.username || "Tetamu",
        email: ticketForm.email,
        category: ticketForm.category,
        message: ticketForm.message,
        status: "OPEN",
        createdAt: new Date().toLocaleString("ms-MY")
      },
      ...prev
    ]);

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${SUPPORT_EMAIL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          Ticket_ID: ticketId,
          Pengirim_Nama: ticketForm.name || (currentUser ? currentUser.username : "Tetamu"),
          Pengirim_Email: ticketForm.email,
          Kategori: ticketForm.category,
          Mesej: ticketForm.message,
          Tarikh: new Date().toLocaleString("ms-MY")
        })
      });
      if (res.ok) {
        logAuditAction("TICKET_CREATED", `Tiket ${ticketId}`);
        showToast(`✅ Tiket ${ticketId} berjaya dihantar ke ${SUPPORT_EMAIL}!`);
      } else throw new Error();
    } catch {
      window.open(
        `mailto:${SUPPORT_EMAIL}?subject=[Tiket Bantuan BakaCoin ${ticketId}]&body=${encodeURIComponent(
          ticketForm.message
        )}`,
        "_blank"
      );
      showToast(`✅ Tiket dibuka ke emel ${SUPPORT_EMAIL}!`);
    } finally {
      setIsSendingTicket(false);
      setShowTicketModal(false);
      setTicketForm({
        name: "",
        email: "",
        category: "Masalah Deposit PIN / Dompet",
        message: ""
      });
    }
  };

  // ADMIN MARKET, PIN, AIRDROP & BACKUP
  const handleAdminSetPrice = (e) => {
    e.preventDefault();
    const p = parseFloat(adminPriceInput);
    if (!Number.isFinite(p) || p < 0.05) {
      return showToast("Harga minimum ialah RM 0.05.");
    }
    setMarket((prev) => pushCandleToMarket(prev, p));
    logAuditAction("ADMIN_PRICE_SET", `Harga BKC → RM ${p.toFixed(4)}`, "ADMIN");
    setAdminPriceInput("");
    showToast(`Harga BKC dikemaskini ke RM ${p.toFixed(4)}!`);
  };

  const handleAdminPumpDump = (multiplier) => {
    const nextPrice = Math.max(0.05, +(market.price * multiplier).toFixed(4));
    setMarket((prev) => pushCandleToMarket(prev, nextPrice));
    logAuditAction(
      multiplier > 1 ? "MARKET_PUMP" : "MARKET_DUMP",
      `Harga: RM ${nextPrice}`,
      "ADMIN"
    );
    showToast(`${multiplier > 1 ? "📈 Pump" : "📉 Correction"} → RM ${nextPrice}`);
  };

  const handleAdminAirdrop = (e) => {
    e.preventDefault();
    const targetName = airdropForm.username.trim();
    const amt = parseFloat(airdropForm.bkc);
    if (!targetName || !Number.isFinite(amt) || amt <= 0) {
      return showToast("Username dan jumlah BKC tidak sah.");
    }
    const found = usersDb.find(
      (u) => u.username.toLowerCase() === targetName.toLowerCase()
    );
    if (!found) return showToast("Pengguna tidak dijumpai!");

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
      note: `Airdrop rasmi kepada ${found.username}`
    });
    pushNotification(
      found.username,
      "Anda Menerima Airdrop BKC!",
      `Admin mengkreditkan +${amt} BKC ke dompet anda.`
    );
    logAuditAction("ADMIN_AIRDROP", `+${amt} BKC kepada ${found.username}`, "ADMIN");
    setAirdropForm({ username: "", bkc: "50" });
    showToast(`🎁 Berjaya airdrop ${amt} BKC kepada ${found.username}!`);
  };

  const handleGeneratePin = (val) => {
    const num = parseFloat(val);
    if (!Number.isFinite(num) || num <= 0) return showToast("Nilai PIN tidak sah!");
    const code = genPinWithVal(num);
    setPinDb((prev) => [{ code, value: num, status: "AVAILABLE" }, ...prev]);
    logAuditAction("PIN_GENERATED", `Jana PIN RM${num}: ${code}`, "ADMIN");
    showToast(`PIN RM ${num} Dijana: ${code}`);
  };

  const handleDeletePin = (code) => {
    setPinDb((prev) => prev.filter((p) => p.code !== code));
    logAuditAction("PIN_DELETED", `Padam PIN: ${code}`, "ADMIN");
    showToast(`PIN ${code} dipadam.`);
  };

  const exportBackup = () => {
    const backup = {
      platform: "BakaCoinPro",
      version: 2,
      exportedAt: new Date().toISOString(),
      usersDb,
      market,
      limitOrders,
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
    a.download = `bakacoin-pro-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    logAuditAction("BACKUP_EXPORTED", "Backup dieksport.", "ADMIN");
    showToast("Backup JSON berjaya dimuat turun.");
  };

  const restoreBackup = () => {
    try {
      const data = JSON.parse(restoreInput);
      if (!data || !Array.isArray(data.usersDb) || !data.market) {
        throw new Error("Format backup BakaCoin tidak sah.");
      }
      if (!window.confirm("Pulihkan backup? Data semasa akan digantikan.")) return;
      if (data.usersDb) setUsersDb(data.usersDb);
      if (data.market) setMarket(data.market);
      if (data.limitOrders) setLimitOrders(data.limitOrders);
      if (data.txLedger) setTxLedger(data.txLedger);
      if (data.stakes) setStakes(data.stakes);
      if (data.withdraws) setWithdraws(data.withdraws);
      if (data.pinDb) setPinDb(data.pinDb);
      if (data.auditLogs) setAuditLogs(data.auditLogs);
      if (data.notifications) setNotifications(data.notifications);
      if (data.supportTickets) setSupportTickets(data.supportTickets);
      if (data.storeSettings) setStoreSettings(data.storeSettings);
      setRestoreInput("");
      showToast("Backup BakaCoin berjaya dipulihkan.");
    } catch (err) {
      showToast(err.message || "Fail backup tidak sah.");
    }
  };

  // METRIK PASARAN, PNL & PENGGUNA
  const priceChangePct =
    ((market.price - market.openPrice) / market.openPrice) * 100;
  const isUp = priceChangePct >= 0;
  const marketCapMyr = market.price * market.circulatingBkc;

  const myStakes = stakes.filter(
    (s) => currentUser && s.username === currentUser.username
  );
  const myActiveStakes = myStakes.filter((s) => s.status === "ACTIVE");
  const myTotalStakedBkc = myActiveStakes.reduce(
    (acc, s) => acc + s.amountBkc,
    0
  );
  const myOpenLimits = limitOrders.filter(
    (o) => currentUser && o.username === currentUser.username && o.status === "OPEN"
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

  // KIRAAN PNL (AVERAGE BUY PRICE VS CURRENT PRICE)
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

  // ORDER BOOK DEPTH (5 ASK + 5 BID DINAMIK)
  const askLevels = [0.032, 0.024, 0.017, 0.011, 0.005].map((step, i) => {
    const p = +(market.price * (1 + step)).toFixed(4);
    const size = +(42 + (i * 19 + (Math.round(p * 100) % 27))).toFixed(1);
    return { price: p, size, depthPct: Math.min(100, 25 + i * 16) };
  });
  const bidLevels = [0.005, 0.011, 0.017, 0.024, 0.032].map((step, i) => {
    const p = Math.max(0.05, +(market.price * (1 - step)).toFixed(4));
    const size = +(55 + ((4 - i) * 18 + (Math.round(p * 100) % 23))).toFixed(1);
    return { price: p, size, depthPct: Math.min(100, 90 - i * 15) };
  });

  // DATA CARTA SVG (CANDLESTICK & AREA)
  const candles = market.candles || [];
  const chartW = 640;
  const chartH = 240;
  const padX = 18;
  const padY = 18;
  const allHighs = candles.map((c) => c.high);
  const allLows = candles.map((c) => c.low);
  const minChart = (allLows.length ? Math.min(...allLows) : 1) * 0.994;
  const maxChart = (allHighs.length ? Math.max(...allHighs) : 1.3) * 1.006;
  const spanChart = Math.max(0.001, maxChart - minChart);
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

  return (
    <div className="app-wrapper">
      {toast && <div className="toast-msg">{toast}</div>}

      {storeSettings.announcementActive && storeSettings.announcement && (
        <div className="announcement-bar mono">{storeSettings.announcement}</div>
      )}

      {storeSettings.maintenance && !isAdmin && (
        <div className="maintenance-banner mono">
          ⚠️ Rangkaian BakaCoin sedang dalam penyelenggaraan. Dagangan & pindahan dikunci sementara.
        </div>
      )}

      {/* HEADER: LOGO & MENU HAMBURGER */}
      <header className="navbar-luxury" ref={menuRef}>
        <div
          className="brand-wrapper"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <div className="brand-icon-lux">
            <Coins size={24} />
          </div>
          <div className="brand-meta">
            <h1>BakaCoin Pro (BKC)</h1>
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
          aria-label="Menu Utama"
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
                setShowTicketModal(true);
              }}
            >
              <div className="item-left">
                <LifeBuoy size={16} /> Tiket Bantuan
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
                    <Bell size={16} /> Notifikasi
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
                    <Wallet size={16} /> Dompet & PnL
                  </div>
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
                    <Landmark size={16} /> Pengeluaran MYR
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
                    <KeyRound size={16} /> Tebus PIN Deposit
                  </div>
                </button>

                <button
                  className="menu-item-btn"
                  onClick={handleLogout}
                  style={{ color: "var(--danger)" }}
                >
                  <div className="item-left">
                    <LogOut size={16} /> Log Keluar ({currentUser.username})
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
                    <LogIn size={16} /> Log Masuk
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
                    <UserPlus size={16} /> Cipta Dompet BKC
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
                <ShieldAlert size={16} /> Admin Control 2.0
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
          <Sparkles size={13} /> TERMINAL KRIPTO PRO • CARTA OHLC & LIMIT ORDER
        </div>
        <h2 className="hero-main-title">
          Dagangkan <span className="gradient-teal">BakaCoin (BKC)</span> Dengan Ketepatan Institusi
        </h2>
        <p className="hero-subtext">
          Nikmati carta Candlestick masa nyata, Order Book interaktif, enjin padanan Limit Order automatik, penjejak PnL dan Staking Vault sehingga 32% APY.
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
            Buka Terminal Dagangan <ArrowRight size={18} />
          </button>
          {!currentUser && (
            <button
              className="hero-secondary-btn mono"
              onClick={() => {
                setAuthTab("register");
                setShowAuth(true);
              }}
            >
              <Wallet size={17} /> Buka Dompet Percuma
            </button>
          )}
        </div>
      </section>

      {/* DOMPET DUAL + PORTFOLIO PNL */}
      <section className="wallet-card-grid">
        <div className="glass-card">
          <span className="mono card-micro-label">Dompet Tunai (MYR)</span>
          <div className="mono card-big-val">
            {currentUser ? `RM ${currentUser.myrBalance.toFixed(2)}` : "Sila Log Masuk"}
          </div>
          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.85rem", flexWrap: "wrap" }}>
            <button
              className="btn-buy-now mono"
              onClick={() => requireUser(() => setShowRedeem(true))}
            >
              <KeyRound size={14} /> Tebus PIN Deposit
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
          <span className="mono card-micro-label">Dompet Kripto (BKC)</span>
          <div className="mono card-big-val" style={{ color: "var(--emerald)" }}>
            {currentUser ? `${currentUser.bkcBalance.toFixed(4)} BKC` : "-- BKC"}
          </div>
          <div className="mono" style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "0.35rem" }}>
            {currentUser
              ? `≈ RM ${(currentUser.bkcBalance * market.price).toFixed(2)} • Staked: ${myTotalStakedBkc.toFixed(2)} BKC`
              : "Nilai semasa mengikut harga BKC/MYR"}
          </div>
          {currentUser && (
            <div className="wallet-addr-chip mono">
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                {currentUser.walletAddress}
              </span>
              <button
                onClick={() =>
                  copyToClipboard(currentUser.walletAddress, () =>
                    showToast("Alamat dompet BKC disalin!")
                  )
                }
                title="Salin Alamat"
              >
                <Copy size={13} />
              </button>
            </div>
          )}
        </div>

        <div className="glass-card">
          <span className="mono card-micro-label">Portfolio & Prestasi (PnL)</span>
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
                Purata Belian: RM {avgEntryPrice.toFixed(4)} / BKC
              </span>
            </div>
          ) : (
            <p style={{ fontSize: "0.76rem", color: "var(--text-secondary)", marginTop: "0.45rem", lineHeight: 1.5 }}>
              Penjejak untung/rugi automatik akan aktif sebaik anda membeli BKC.
            </p>
          )}
        </div>
      </section>

      {/* STATISTIK RANGKAIAN */}
      <section className="market-ticker-strip mono">
        <div className="ticker-stat-item">
          <span className="ticker-lbl">HARGA BKC/MYR</span>
          <strong style={{ color: isUp ? "var(--emerald)" : "var(--danger)" }}>
            RM {market.price.toFixed(4)}
          </strong>
        </div>
        <div className="ticker-stat-item">
          <span className="ticker-lbl">PERUBAHAN</span>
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
          <span className="ticker-lbl">24J TERTINGGI / TERENDAH</span>
          <strong>
            RM {market.high24h.toFixed(2)} / RM {market.low24h.toFixed(2)}
          </strong>
        </div>
        <div className="ticker-stat-item">
          <span className="ticker-lbl">MARKET CAP</span>
          <strong style={{ color: "var(--neon-cyan)" }}>
            RM {marketCapMyr.toLocaleString("en-MY", { maximumFractionDigits: 0 })}
          </strong>
        </div>
        <div className="ticker-stat-item">
          <span className="ticker-lbl">BEKALAN BEREDAR</span>
          <strong>
            {market.circulatingBkc.toLocaleString("en-MY", { maximumFractionDigits: 0 })} /{" "}
            {(TOTAL_MAX_SUPPLY / 1000).toFixed(0)}K
          </strong>
        </div>
      </section>

      {/* TERMINAL PRO 3-LAJUR: CARTA OHLC | ORDER BOOK | TRADE */}
      <div id="exchange-terminal"></div>
      <section className="exchange-pro-grid">
        {/* 1. CARTA HARGA (CANDLESTICK / AREA) */}
        <div className="glass-card chart-panel">
          <div className="chart-header-row">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Activity size={18} color="var(--neon-cyan)" />
                <h3 style={{ fontSize: "1.1rem", fontWeight: 800 }}>Carta BKC / MYR</h3>
                <span className="live-pill mono">● LIVE</span>
              </div>
              {activeCandle && (
                <div className="ohlc-readout-bar mono">
                  <span>O: <strong>{activeCandle.open.toFixed(3)}</strong></span>
                  <span>H: <strong style={{ color: "var(--emerald)" }}>{activeCandle.high.toFixed(3)}</strong></span>
                  <span>L: <strong style={{ color: "var(--danger)" }}>{activeCandle.low.toFixed(3)}</strong></span>
                  <span>C: <strong style={{ color: "var(--neon-cyan)" }}>{activeCandle.close.toFixed(3)}</strong></span>
                </div>
              )}
            </div>

            <div className="chart-mode-group mono">
              <button
                className={`filter-btn ${chartMode === "candle" ? "active" : ""}`}
                style={{ padding: "0.38rem 0.65rem", fontSize: "0.72rem" }}
                onClick={() => setChartMode("candle")}
              >
                <BarChart2 size={13} /> Candle
              </button>
              <button
                className={`filter-btn ${chartMode === "area" ? "active" : ""}`}
                style={{ padding: "0.38rem 0.65rem", fontSize: "0.72rem" }}
                onClick={() => setChartMode("area")}
              >
                <Activity size={13} /> Area
              </button>
              <button
                className={`filter-btn ${market.autoTick ? "active" : ""}`}
                style={{ padding: "0.38rem 0.65rem", fontSize: "0.72rem" }}
                onClick={() =>
                  setMarket((prev) => ({ ...prev, autoTick: !prev.autoTick }))
                }
                title="Hidup/Matikan Ticker Automatik"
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
                <linearGradient id="bkcChartGrad2" x1="0" y1="0" x2="0" y2="1">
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
                  {areaFillD && <path d={areaFillD} fill="url(#bkcChartGrad2)" />}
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
            <span>Min: RM {minChart.toFixed(4)}</span>
            <span>Volum: RM {market.volumeMyr.toLocaleString("en-MY", { maximumFractionDigits: 0 })}</span>
            <span>Max: RM {maxChart.toFixed(4)}</span>
          </div>
        </div>

        {/* 2. ORDER BOOK LANGSUNG */}
        <div className="glass-card order-book-panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.65rem" }}>
            <h4 style={{ fontSize: "0.95rem", fontWeight: 800 }}>Order Book</h4>
            <span className="mono" style={{ fontSize: "0.68rem", color: "var(--text-secondary)" }}>
              Klik harga → Limit
            </span>
          </div>

          <div className="ob-head mono">
            <span>Harga (MYR)</span>
            <span>Saiz (BKC)</span>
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
            <span>Spread 0.5%</span>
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

        {/* 3. SPOT MARKET & LIMIT ORDER PANEL */}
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
              <ArrowDownLeft size={15} /> Beli
            </button>
            <button
              type="button"
              className={`trade-tab-btn ${tradeSide === "sell" ? "sell-active" : ""}`}
              onClick={() => {
                setTradeSide("sell");
                setTradeInput("");
              }}
            >
              <ArrowUpRight size={15} /> Jual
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
              <span>Baki Tersedia:</span>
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
                <label className="mono card-micro-label">HARGA SASARAN (MYR)</label>
                <div className="trade-input-wrap" style={{ marginBottom: 0 }}>
                  <input
                    type="number"
                    step="0.0001"
                    min="0.05"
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
              {tradeSide === "buy" ? "JUMLAH BAYARAN (MYR)" : "JUMLAH JUALAN (BKC)"}
            </label>
            <div className="trade-input-wrap">
              <input
                type="number"
                step="any"
                min="0"
                className="input-styled mono"
                style={{ marginTop: 0, paddingRight: "3.8rem" }}
                placeholder={tradeSide === "buy" ? "Cth: 50.00" : "Cth: 25.00"}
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
                <span>{orderType === "limit" ? "Harga Sasaran:" : "Harga Pasaran:"}</span>
                <span>RM {effectivePrice.toFixed(4)}</span>
              </div>
              <div className="summary-line">
                <span>Yuran ({market.tradingFeePercent}%):</span>
                <span>
                  RM {(tradeSide === "buy" ? estimatedBuyFee : estimatedSellFee).toFixed(2)}
                </span>
              </div>
              <div className="summary-line total">
                <span>Anggaran Terima:</span>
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
                ? `Pasang Limit ${tradeSide === "buy" ? "Buy" : "Sell"}`
                : tradeSide === "buy"
                ? "Beli BKC Sekarang"
                : "Jual BKC Sekarang"}
            </button>
          </form>
        </div>
      </section>

      {/* SENARAI LIMIT ORDER TERBUKA PENGGUNA */}
      {currentUser && myOpenLimits.length > 0 && (
        <section className="glass-card open-orders-strip">
          <h4
            style={{
              fontSize: "0.95rem",
              fontWeight: 800,
              marginBottom: "0.75rem",
              display: "flex",
              alignItems: "center",
              gap: "0.45rem"
            }}
          >
            <Target size={16} color="var(--neon-cyan)" /> Pesanan Limit Aktif Anda ({myOpenLimits.length})
          </h4>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {myOpenLimits.map((ord) => (
              <div key={ord.id} className="stake-active-row mono">
                <div>
                  <strong style={{ color: ord.side === "buy" ? "var(--emerald)" : "var(--danger)" }}>
                    {ord.side === "buy" ? "LIMIT BUY" : "LIMIT SELL"} • {ord.id}
                  </strong>
                  <div style={{ fontSize: "0.74rem", color: "var(--text-secondary)", marginTop: "0.15rem" }}>
                    Sasaran: <span style={{ color: "#fff" }}>RM {ord.targetPrice.toFixed(4)}</span> •{" "}
                    Dana Dikunci:{" "}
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
                  <Ban size={13} /> Batal & Refund
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* PINDAHAN P2P & FIRST DEPOSIT BONUS */}
      <section className="dual-action-grid">
        <div className="glass-card">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.85rem" }}>
            <Repeat size={18} color="var(--neon-cyan)" />
            <h3 style={{ fontSize: "1.1rem", fontWeight: 800 }}>Pindahan P2P BakaCoin (0% Yuran)</h3>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
            Hantar BKC secara terus kepada pengguna lain melalui Username atau Wallet Address (`BKC...`).
          </p>

          <form onSubmit={handleTransferBkc} style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
            <input
              type="text"
              className="input-styled mono"
              placeholder="Username atau Alamat BKC Penerima"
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
                placeholder="Jumlah BKC"
                value={transferForm.amount}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, amount: e.target.value })
                }
                required
              />
              <input
                type="text"
                className="input-styled mono"
                placeholder="Nota (Pilihan)"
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
              <Send size={15} /> Hantar BakaCoin Sekarang
            </button>
          </form>
        </div>

        <div className="recharge-promo-compact" style={{ marginBottom: 0 }}>
          <div className="recharge-compact-top">
            <div className="recharge-compact-top-left">
              <span className="promo-tag-badge-compact">
                <Sparkles size={11} /> ONE-TIME BONUS – NEW WALLETS
              </span>
              <h3 className="recharge-compact-title">FIRST DEPOSIT BONUS</h3>
              <span className="recharge-compact-sub">
                Tambah nilai MYR buat kali pertama & nikmati kredit bonus percuma!
              </span>
            </div>

            <div className="mono status-badge-compact">
              {!currentUser ? (
                <span style={{ color: "var(--text-secondary)" }}>Status: Sila Log Masuk</span>
              ) : currentUser.hasClaimedFirstRechargeBonus ? (
                <strong style={{ color: "var(--emerald)" }}>Status: Claimed ✓</strong>
              ) : (
                <strong style={{ color: "var(--neon-cyan)" }}>Status: Eligible (Layak)</strong>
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
          <h3 className="section-title">BakaCoin Staking Vault</h3>
          <p className="section-subtitle">
            Kunci BKC dan jana ganjaran pasif masa nyata (Simulasi Demo: 10 saat = 1 hari APY).
          </p>
        </div>

        <div className="staking-pools-grid">
          {STAKING_POOLS.map((pool) => (
            <div key={pool.id} className="prod-card">
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" }}>
                  <span className="prod-tag tag-source" style={{ marginBottom: 0 }}>
                    {pool.lockDays === 0 ? "FLEXIBLE" : `LOCK ${pool.lockDays} HARI`}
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
                <span className="mono" style={{ fontSize: "0.76rem", color: "var(--text-secondary)" }}>
                  Min: {pool.minStake} BKC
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
                  <Flame size={14} /> Stake BKC
                </button>
              </div>
            </div>
          ))}
        </div>

        {currentUser && myStakes.length > 0 && (
          <div className="glass-card" style={{ marginTop: "1.25rem" }}>
            <h4 style={{ fontSize: "1rem", fontWeight: 800, marginBottom: "0.85rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
              <Layers size={17} color="var(--neon-cyan)" /> Pegangan Staking Anda ({myStakes.length})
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
                        Modal: <span style={{ color: "#fff" }}>{s.amountBkc} BKC</span> • Status:{" "}
                        <span style={{ color: s.status === "ACTIVE" ? "var(--emerald)" : "var(--text-secondary)" }}>
                          {s.status}
                        </span>
                        {s.status === "ACTIVE" && isLocked && (
                          <span style={{ color: "var(--admin-accent)" }}> • Buka kunci dalam {remainSec}s</span>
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
                          Tuntut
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
                          {isLocked ? <Lock size={13} /> : <Unlock size={13} />} Unstake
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

      {/* WHATSAPP SUPPORT */}
      <section className="whatsapp-support-box" style={{ marginTop: "2.5rem" }}>
        <div className="wa-left-meta">
          <span className="wa-label-tag">BELI PIN DEPOSIT / BANTUAN ADMIN</span>
          <h3 style={{ fontSize: "1.6rem", fontWeight: 800, margin: "0.3rem 0" }}>
            Nak Beli PIN Top-up MYR?
          </h3>
          <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
            Hubungi admin kami melalui WhatsApp untuk pembelian PIN baucar (RM5, RM10, RM50 atau nilai khas) serta bantuan teknikal BakaCoin.
          </p>
        </div>

        <div style={{ textAlign: "center" }}>
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="wa-btn-pill"
          >
            <MessageCircle size={19} /> WhatsApp Admin – {WHATSAPP_PHONE}
          </a>
          <p style={{ fontSize: "0.72rem", color: "var(--emerald)", marginTop: "0.5rem", fontWeight: 600 }}>
            ● Khidmat Sokongan Pantas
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
              Rekod transaksi masa nyata di atas rangkaian BakaCoin ({txLedger.length} blok).
            </p>
          </div>

          <div className="search-input-box">
            <Search size={15} color="var(--text-secondary)" />
            <input
              type="text"
              placeholder="Cari TxHash, alamat atau nota..."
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
                Tiada rekod transaksi ditemui.
              </p>
            ) : (
              filteredLedger.slice(0, 40).map((tx) => (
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
                      {tx.from} → {tx.to} {tx.note ? `• ${tx.note}` : ""}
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
        title="Hubungi Admin WhatsApp"
      >
        <MessageCircle size={26} />
      </a>

      {/* MODAL STAKE */}
      {stakePoolModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "460px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800 }}>
                Stake ke {stakePoolModal.name}
              </h3>
              <button
                onClick={() => setStakePoolModal(null)}
                style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="mono" style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "1rem", background: "#020B16", padding: "0.75rem", borderRadius: "8px" }}>
              <div>Kadar Pulangan: <strong style={{ color: "var(--emerald)" }}>{stakePoolModal.apy}% APY</strong></div>
              <div>Tempoh Kunci: <strong>{stakePoolModal.lockDays === 0 ? "Tiada (Flexible)" : `${stakePoolModal.lockDays} hari (${stakePoolModal.lockDays * 10}s demo)`}</strong></div>
              <div>Baki BKC Anda: <strong style={{ color: "var(--neon-cyan)" }}>{currentUser ? currentUser.bkcBalance.toFixed(4) : 0} BKC</strong></div>
            </div>

            <form onSubmit={handleConfirmStake}>
              <label className="mono card-micro-label">JUMLAH BKC UNTUK DI-STAKE</label>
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
                <Lock size={15} /> Sahkan Staking
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL RESIT TRANSAKSI */}
      {selectedTx && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "480px", background: "#020B16", border: "1px dashed var(--neon-cyan)" }}>
            <div style={{ textAlign: "center", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "0.9rem", marginBottom: "1rem" }}>
              <div className="brand-icon-lux" style={{ margin: "0 auto 0.5rem auto", width: "38px", height: "38px" }}>
                <Coins size={20} />
              </div>
              <h3 style={{ fontSize: "1.05rem" }}>BUTIRAN BLOK TRANSAKSI</h3>
              <p className="mono" style={{ fontSize: "0.72rem", color: "var(--neon-cyan)", marginTop: "0.2rem" }}>
                {selectedTx.txHash}
              </p>
            </div>

            <div className="mono" style={{ fontSize: "0.8rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Jenis:</span>
                <span>{selectedTx.type}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Dari:</span>
                <span>{selectedTx.from}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Kepada:</span>
                <span>{selectedTx.to}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Jumlah BKC:</span>
                <span style={{ color: "var(--emerald)", fontWeight: 800 }}>{selectedTx.bkcAmount} BKC</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Nilai MYR:</span>
                <span>RM {selectedTx.myrAmount.toFixed(2)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Harga Semasa Tx:</span>
                <span>RM {selectedTx.priceAtTx.toFixed(4)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Masa:</span>
                <span>{selectedTx.createdAt}</span>
              </div>
              {selectedTx.note && (
                <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "0.5rem", color: "var(--text-secondary)" }}>
                  Nota: {selectedTx.note}
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: "0.5rem", marginTop: "1.4rem" }}>
              <button
                className="btn-buy-now mono"
                style={{ flex: 1, justifyContent: "center" }}
                onClick={() => copyToClipboard(selectedTx.txHash, () => showToast("TxHash disalin!"))}
              >
                <Copy size={14} /> Salin TxHash
              </button>
              <button
                className="btn-action-icon mono"
                style={{ flex: 1 }}
                onClick={() => setSelectedTx(null)}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DASHBOARD PENGGUNA */}
      {showDashboard && currentUser && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "740px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <User size={20} color="var(--neon-cyan)" />
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800 }}>
                  Dompet & Portfolio – {currentUser.username}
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
                Ringkasan & PnL
              </button>
              <button className={`filter-btn ${dashboardTab === "history" ? "active" : ""}`} onClick={() => setDashboardTab("history")}>
                Sejarah ({myLedger.length})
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
                Notifikasi {myUnreadNotifications > 0 && `(${myUnreadNotifications})`}
              </button>
            </div>

            {dashboardTab === "overview" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div style={{ background: "#020B16", border: "1px solid var(--border-subtle)", borderRadius: "12px", padding: "1rem" }}>
                  <span className="mono card-micro-label">ALAMAT DOMPET BAKACOIN ANDA</span>
                  <div className="mono" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.35rem", color: "var(--neon-cyan)", fontWeight: 700 }}>
                    <span>{currentUser.walletAddress}</span>
                    <button
                      className="btn-action-icon mono"
                      style={{ width: "auto", padding: "0.3rem 0.7rem", fontSize: "0.75rem" }}
                      onClick={() => copyToClipboard(currentUser.walletAddress, () => showToast("Alamat disalin!"))}
                    >
                      <Copy size={13} /> Salin
                    </button>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "0.75rem" }}>
                  <div className="admin-stat-box">
                    <span>BAKI MYR</span>
                    <strong>RM {currentUser.myrBalance.toFixed(2)}</strong>
                  </div>
                  <div className="admin-stat-box">
                    <span>BAKI BKC</span>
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

            {dashboardTab === "history" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem", maxHeight: "340px", overflowY: "auto" }}>
                {myLedger.length === 0 ? (
                  <p style={{ textAlign: "center", padding: "2rem", color: "var(--text-secondary)" }}>
                    Belum ada aktiviti transaksi direkodkan.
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
                    <span>Baki Boleh Dikeluarkan:</span>
                    <strong style={{ color: "var(--emerald)" }}>RM {currentUser.myrBalance.toFixed(2)}</strong>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                    <input
                      type="number"
                      step="0.01"
                      min="10"
                      className="input-styled mono"
                      placeholder="Jumlah MYR (Min RM10)"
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
                    placeholder="Nombor Akaun Bank"
                    value={withdrawForm.accountNo}
                    onChange={(e) => setWithdrawForm({ ...withdrawForm, accountNo: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    className="input-styled mono"
                    placeholder="Nama Pemegang Akaun"
                    value={withdrawForm.accountHolder}
                    onChange={(e) => setWithdrawForm({ ...withdrawForm, accountHolder: e.target.value })}
                    required
                  />
                  <button type="submit" className="btn-buy-now mono" style={{ justifyContent: "center", padding: "0.75rem" }}>
                    Mohon Pengeluaran MYR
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
                  <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Peti Notifikasi Akaun</span>
                  <button
                    onClick={() => {
                      markNotificationsAsRead();
                      showToast("Semua notifikasi ditandakan dibaca!");
                    }}
                    className="btn-action-icon mono"
                    style={{ width: "auto", padding: "0.3rem 0.6rem", fontSize: "0.72rem", height: "auto" }}
                  >
                    <CheckCheck size={14} /> Tanda Semua Dibaca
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

      {/* MODAL TIKET BANTUAN */}
      {showTicketModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.45rem", color: "var(--neon-cyan)" }}>
                <LifeBuoy size={18} /> Tiket Bantuan BakaCoin
              </h3>
              <button onClick={() => setShowTicketModal(false)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.9rem" }}>
              Tiket dihantar ke: <strong style={{ color: "var(--emerald)" }}>{SUPPORT_EMAIL}</strong>
            </p>
            <form onSubmit={handleSendTicket}>
              <div style={{ marginBottom: "0.75rem" }}>
                <label className="mono card-micro-label">EMAIL ANDA (WAJIB)</label>
                <input
                  type="email"
                  className="input-styled mono"
                  placeholder="nama@gmail.com"
                  value={ticketForm.email}
                  onChange={(e) => setTicketForm({ ...ticketForm, email: e.target.value })}
                  required
                />
              </div>
              <div style={{ marginBottom: "0.75rem" }}>
                <label className="mono card-micro-label">KATEGORI ISU</label>
                <select
                  className="input-styled mono"
                  value={ticketForm.category}
                  onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                >
                  <option value="Masalah Deposit PIN / Dompet">Masalah Deposit PIN / Dompet</option>
                  <option value="Pertanyaan Pengeluaran MYR">Pertanyaan Pengeluaran MYR</option>
                  <option value="Limit Order / P2P / Staking">Limit Order / P2P / Staking</option>
                  <option value="Lain-lain">Lain-lain</option>
                </select>
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label className="mono card-micro-label">MESEJ BANTUAN</label>
                <textarea
                  className="input-styled mono"
                  rows="4"
                  placeholder="Tuliskan masalah anda..."
                  value={ticketForm.message}
                  onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                  required
                  style={{ resize: "vertical" }}
                />
              </div>
              <button type="submit" className="btn-buy-now mono" style={{ width: "100%", justifyContent: "center", padding: "0.8rem" }} disabled={isSendingTicket}>
                <Send size={15} /> {isSendingTicket ? "Menghantar..." : "Hantar Tiket ke Admin"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL AUTH */}
      {showAuth && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "460px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800 }}>Dompet Akses BakaCoin</h3>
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
                Log Masuk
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
                Cipta Dompet
              </button>
            </div>
            {authForm.err && (
              <div style={{ background: "rgba(244, 63, 94, 0.15)", color: "#F43F5E", padding: "0.5rem", borderRadius: "6px", fontSize: "0.78rem", marginBottom: "0.8rem" }}>
                {authForm.err}
              </div>
            )}
            <form onSubmit={handleAuthSubmit}>
              <div style={{ marginBottom: "0.8rem" }}>
                <label className="mono card-micro-label">USERNAME</label>
                <input
                  type="text"
                  className="input-styled mono"
                  placeholder="Cth: TraderBKC"
                  value={authForm.user}
                  onChange={(e) => setAuthForm({ ...authForm, user: e.target.value })}
                  required
                />
              </div>
              <div style={{ marginBottom: "1.2rem" }}>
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
              <button type="submit" className="btn-buy-now mono" style={{ width: "100%", justifyContent: "center", padding: "0.75rem" }}>
                {authTab === "login" ? "Log Masuk Sekarang" : "Jana Dompet BakaCoin"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TEBUS PIN */}
      {showRedeem && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "460px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
              <h3 style={{ fontSize: "1.05rem", display: "flex", alignItems: "center", gap: "0.45rem", color: "var(--emerald)" }}>
                <Ticket size={18} /> Tebus PIN Deposit MYR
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
              <MessageCircle size={16} /> Beli PIN di WhatsApp Admin ({WHATSAPP_PHONE})
            </a>
            <form onSubmit={handleRedeem}>
              <label className="mono card-micro-label">MASUKKAN KOD PIN BAUCAR</label>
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
                Tebus Masuk Dompet MYR
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ADMIN CONTROL 2.0 */}
      {showAdmin && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ borderColor: "var(--admin-accent)", maxWidth: "780px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
              <h3 style={{ fontSize: "1.1rem", display: "flex", alignItems: "center", gap: "0.45rem", color: "var(--admin-accent)" }}>
                <ShieldAlert size={18} /> BakaCoin Pro Admin Control 2.0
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
                    logAuditAction("ADMIN_LOGIN", "Akses admin disahkan.", "ADMIN");
                  } else showToast("Akses Ditolak: PIN Salah!");
                }}
              >
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.6rem" }}>
                  Masukkan PIN Keselamatan Pentadbir:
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
                  Sahkan Akses
                </button>
              </form>
            ) : (
              <div>
                <div style={{ display: "flex", gap: "0.4rem", overflowX: "auto", paddingBottom: "0.5rem", marginBottom: "1rem" }} className="mono">
                  <button className={`filter-btn ${adminTab === "analytics" ? "active" : ""}`} onClick={() => setAdminTab("analytics")}>Analytics</button>
                  <button className={`filter-btn ${adminTab === "market" ? "active" : ""}`} onClick={() => setAdminTab("market")}>Pasaran & Harga</button>
                  <button className={`filter-btn ${adminTab === "limits" ? "active" : ""}`} onClick={() => setAdminTab("limits")}>
                    Limit Orders ({limitOrders.filter((l) => l.status === "OPEN").length})
                  </button>
                  <button className={`filter-btn ${adminTab === "withdraws" ? "active" : ""}`} onClick={() => setAdminTab("withdraws")}>
                    Pengeluaran {pendingWithdrawsCount > 0 && `(${pendingWithdrawsCount})`}
                  </button>
                  <button className={`filter-btn ${adminTab === "pins" ? "active" : ""}`} onClick={() => setAdminTab("pins")}>Jana PIN</button>
                  <button className={`filter-btn ${adminTab === "users" ? "active" : ""}`} onClick={() => setAdminTab("users")}>Dompet & Airdrop</button>
                  <button className={`filter-btn ${adminTab === "support" ? "active" : ""}`} onClick={() => setAdminTab("support")}>Tiket</button>
                  <button className={`filter-btn ${adminTab === "settings" ? "active" : ""}`} onClick={() => setAdminTab("settings")}>Tetapan</button>
                  <button className={`filter-btn ${adminTab === "audit" ? "active" : ""}`} onClick={() => setAdminTab("audit")}>Audit Log</button>
                </div>

                {adminTab === "analytics" && (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "0.75rem" }}>
                    <div className="admin-stat-box"><span>VOLUM MYR</span><strong style={{ color: "var(--emerald)" }}>RM {market.volumeMyr.toFixed(2)}</strong></div>
                    <div className="admin-stat-box"><span>KUTIPAN YURAN</span><strong style={{ color: "var(--neon-cyan)" }}>RM {totalFeeRevenue.toFixed(2)}</strong></div>
                    <div className="admin-stat-box"><span>JUMLAH DOMPET</span><strong style={{ color: "var(--admin-accent)" }}>{usersDb.length}</strong></div>
                    <div className="admin-stat-box"><span>LIMIT TERBUKA</span><strong>{limitOrders.filter((l) => l.status === "OPEN").length}</strong></div>
                    <div className="admin-stat-box"><span>STAKING AKTIF</span><strong>{stakes.filter((s) => s.status === "ACTIVE").length} Pool</strong></div>
                    <div className="admin-stat-box"><span>WITHDRAW PENDING</span><strong style={{ color: "var(--danger)" }}>{pendingWithdrawsCount}</strong></div>
                  </div>
                )}

                {adminTab === "market" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                    <div style={{ background: "#020B16", padding: "0.9rem", borderRadius: "10px", border: "1px solid var(--border-subtle)" }}>
                      <div className="mono" style={{ fontSize: "0.82rem", marginBottom: "0.6rem" }}>
                        Harga Semasa: <strong style={{ color: "var(--emerald)" }}>RM {market.price.toFixed(4)} / BKC</strong>
                      </div>
                      <form onSubmit={handleAdminSetPrice} style={{ display: "flex", gap: "0.5rem" }}>
                        <input
                          type="number"
                          step="0.0001"
                          min="0.05"
                          className="input-styled mono"
                          style={{ margin: 0 }}
                          placeholder="Tetapkan harga baharu (RM)"
                          value={adminPriceInput}
                          onChange={(e) => setAdminPriceInput(e.target.value)}
                          required
                        />
                        <button type="submit" className="btn-buy-now mono" style={{ flexShrink: 0 }}>Set Harga</button>
                      </form>
                      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.7rem", flexWrap: "wrap" }}>
                        <button type="button" className="btn-buy-now mono" onClick={() => handleAdminPumpDump(1.1)}>📈 Pump +10%</button>
                        <button type="button" className="btn-buy-now mono" style={{ background: "var(--danger)", color: "#fff" }} onClick={() => handleAdminPumpDump(0.9)}>📉 Correction -10%</button>
                        <button type="button" className="btn-action-icon mono" style={{ width: "auto", padding: "0 0.85rem" }} onClick={() => setMarket((prev) => ({ ...prev, autoTick: !prev.autoTick }))}>
                          Auto-Tick: {market.autoTick ? "ON" : "OFF"}
                        </button>
                      </div>
                    </div>

                    <div style={{ background: "#020B16", padding: "0.9rem", borderRadius: "10px", border: "1px solid var(--border-subtle)", display: "flex", gap: "0.5rem", alignItems: "center" }}>
                      <span className="mono" style={{ fontSize: "0.78rem", flexShrink: 0 }}>Yuran Dagangan (%):</span>
                      <input type="number" step="0.1" min="0" max="10" className="input-styled mono" style={{ margin: 0 }} value={adminFeeInput} onChange={(e) => setAdminFeeInput(e.target.value)} />
                      <button
                        type="button"
                        className="btn-buy-now mono"
                        onClick={() => {
                          const f = Math.max(0, Math.min(10, parseFloat(adminFeeInput) || 0));
                          setMarket((prev) => ({ ...prev, tradingFeePercent: f }));
                          showToast(`Yuran dagangan dikemaskini ke ${f}%`);
                        }}
                      >
                        Simpan
                      </button>
                    </div>
                  </div>
                )}

                {adminTab === "limits" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem", maxHeight: "340px", overflowY: "auto" }}>
                    {limitOrders.length === 0 ? (
                      <p style={{ textAlign: "center", padding: "1.5rem", color: "var(--text-secondary)" }}>Tiada Limit Order direkodkan.</p>
                    ) : (
                      limitOrders.map((o) => (
                        <div key={o.id} className="mono" style={{ background: "#020B16", padding: "0.75rem", borderRadius: "8px", border: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", fontSize: "0.76rem" }}>
                          <div>
                            <strong style={{ color: o.side === "buy" ? "var(--emerald)" : "var(--danger)" }}>
                              {o.side.toUpperCase()} • {o.id} ({o.username})
                            </strong>
                            <div style={{ color: "var(--text-secondary)" }}>
                              Sasaran: RM {o.targetPrice.toFixed(4)} • {o.side === "buy" ? `RM ${o.amountMyr}` : `${o.bkcAmount} BKC`}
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
                      <p style={{ textAlign: "center", padding: "1.5rem", color: "var(--text-secondary)" }}>Tiada permohonan pengeluaran MYR.</p>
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
                              <button className="btn-buy-now mono" style={{ flex: 1, justifyContent: "center" }} onClick={() => handleProcessWithdraw(w.id, "APPROVE")}><Check size={14} /> Sahkan Bayaran</button>
                              <button className="btn-buy-now mono" style={{ flex: 1, justifyContent: "center", background: "var(--danger)", color: "#fff" }} onClick={() => handleProcessWithdraw(w.id, "REJECT")}><X size={14} /> Tolak & Refund</button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {adminTab === "pins" && (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.45rem", marginBottom: "0.7rem" }}>
                      <button onClick={() => handleGeneratePin(5)} className="btn-buy-now mono" style={{ justifyContent: "center" }}>+ RM 5</button>
                      <button onClick={() => handleGeneratePin(10)} className="btn-buy-now mono" style={{ justifyContent: "center", background: "var(--neon-cyan)" }}>+ RM 10</button>
                      <button onClick={() => handleGeneratePin(50)} className="btn-buy-now mono" style={{ justifyContent: "center", background: "var(--admin-accent)" }}>+ RM 50</button>
                    </div>
                    <div style={{ display: "flex", gap: "0.45rem", marginBottom: "0.85rem" }}>
                      <input type="number" min="1" className="input-styled mono" style={{ margin: 0 }} placeholder="Nilai khas (RM)" value={customPinVal} onChange={(e) => setCustomPinVal(e.target.value)} />
                      <button onClick={() => handleGeneratePin(customPinVal)} className="btn-buy-now mono" style={{ flexShrink: 0 }}>+ Jana Nilai Khas</button>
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
                              <button onClick={() => copyToClipboard(pin.code, () => showToast("PIN disalin!"))} style={{ background: "none", border: "none", color: "var(--neon-cyan)", cursor: "pointer" }}>Salin</button>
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
                      <input type="text" className="input-styled mono" style={{ margin: 0, flex: 2, minWidth: "140px" }} placeholder="Username penerima Airdrop" value={airdropForm.username} onChange={(e) => setAirdropForm({ ...airdropForm, username: e.target.value })} required />
                      <input type="number" step="any" min="0.1" className="input-styled mono" style={{ margin: 0, flex: 1, minWidth: "90px" }} placeholder="BKC" value={airdropForm.bkc} onChange={(e) => setAirdropForm({ ...airdropForm, bkc: e.target.value })} required />
                      <button type="submit" className="btn-buy-now mono">🎁 Hantar Airdrop</button>
                    </form>

                    <div style={{ maxHeight: "230px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                      {usersDb.length === 0 ? (
                        <p style={{ textAlign: "center", padding: "1rem", color: "var(--text-secondary)" }}>Belum ada pengguna berdaftar.</p>
                      ) : (
                        usersDb.map((u) => (
                          <div key={u.id} className="mono" style={{ background: "#020B16", padding: "0.65rem 0.8rem", borderRadius: "8px", display: "flex", justifyContent: "space-between", fontSize: "0.75rem" }}>
                            <div>
                              <strong style={{ color: "#fff" }}>{u.username}</strong>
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
                            Tukar Status
                          </button>
                        </div>
                      ))
                    ) : (
                      <p style={{ textAlign: "center", padding: "1rem", color: "var(--text-secondary)" }}>Tiada tiket direkodkan.</p>
                    )}
                  </div>
                )}

                {adminTab === "settings" && (
                  <div style={{ display: "grid", gap: "0.8rem" }}>
                    <div style={{ background: "#020B16", padding: "0.85rem", borderRadius: "8px" }}>
                      <h4 style={{ marginBottom: "0.4rem" }}>Announcement Bar</h4>
                      <textarea className="input-styled mono" rows="2" value={storeSettings.announcement} onChange={(e) => setStoreSettings({ ...storeSettings, announcement: e.target.value })} />
                      <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginTop: "0.45rem", fontSize: "0.8rem" }}>
                        <input type="checkbox" checked={storeSettings.announcementActive} onChange={(e) => setStoreSettings({ ...storeSettings, announcementActive: e.target.checked })} /> Aktifkan pengumuman
                      </label>
                      <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginTop: "0.45rem", fontSize: "0.8rem" }}>
                        <input type="checkbox" checked={storeSettings.maintenance} onChange={(e) => setStoreSettings({ ...storeSettings, maintenance: e.target.checked })} /> Maintenance Mode (Kunci Dagangan)
                      </label>
                    </div>
                    <div style={{ background: "#020B16", padding: "0.85rem", borderRadius: "8px" }}>
                      <h4 style={{ marginBottom: "0.5rem" }}>Backup & Restore JSON</h4>
                      <button className="btn-buy-now mono" onClick={exportBackup}>Eksport Backup JSON</button>
                      <textarea className="input-styled mono" rows="3" placeholder="Tampal JSON backup BakaCoin di sini..." value={restoreInput} onChange={(e) => setRestoreInput(e.target.value)} />
                      <button className="btn-action-icon mono" style={{ width: "auto", padding: "0 0.85rem", marginTop: "0.5rem" }} onClick={restoreBackup}>Pulihkan Backup</button>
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
