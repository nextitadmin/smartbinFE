import { useEffect, useMemo, useState } from "react";
import api from "../api/axiosConfig";

const CloseIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const WalletIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M18.039 13.5515C17.619 13.9615 17.379 14.5515 17.439 15.1815C17.529 16.2615 18.519 17.0515 19.599 17.0515H21.499V18.2415C21.499 20.3115 19.809 22.0015 17.739 22.0015H6.25902C4.18902 22.0015 2.49902 20.3115 2.49902 18.2415V11.5115C2.49902 9.44147 4.18902 7.75146 6.25902 7.75146H17.739C19.809 7.75146 21.499 9.44147 21.499 11.5115V12.9515H19.479C18.919 12.9515 18.409 13.1715 18.039 13.5515Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.49902 12.4132V7.84328C2.49902 6.65328 3.22902 5.59323 4.33902 5.17323L12.279 2.17323C13.519 1.70323 14.849 2.62326 14.849 3.95326V7.75325"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M22.5588 13.9716V16.0317C22.5588 16.5817 22.1188 17.0316 21.5588 17.0516H19.5988C18.5188 17.0516 17.5288 16.2616 17.4388 15.1816C17.3788 14.5516 17.6188 13.9616 18.0388 13.5516C18.4088 13.1716 18.9188 12.9517 19.4788 12.9517H21.5588C22.1188 12.9717 22.5588 13.4216 22.5588 13.9716Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M7 12H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CardIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="2.75" y="5.75" width="18.5" height="12.5" rx="2.25" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 10H21" stroke="currentColor" strokeWidth="1.5" />
    <path d="M7 15H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const parseAmount = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value.replace(/[^\d.]/g, ""));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

const formatNaira = (value) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(parseAmount(value));

const extractWalletBalance = (payload) =>
  payload?.data?.acctNSubs?.walletBalance ??
  payload?.data?.walletBalance ??
  payload?.data?.balance ??
  payload?.walletBalance ??
  payload?.balance ??
  null;

const walletEndpointsForUser = () => {
  const userType = (localStorage.getItem("userType") || "").toLowerCase();
  if (userType === "corporate") return ["/wallets", "/corporate/wallets"];
  if (userType === "facilitymgr" || userType === "facility") {
    return ["/wallets", "/facility-managers/wallets"];
  }
  if (userType === "agent") return ["/wallets", "/agents/wallets"];
  return ["/wallets"];
};

const fetchWalletBalance = async () => {
  for (const endpoint of walletEndpointsForUser()) {
    try {
      const { data } = await api.get(endpoint);
      const balance = extractWalletBalance(data);
      if (balance !== null && balance !== undefined && balance !== "") {
        return Number(balance);
      }
    } catch {
      // Try the next wallet endpoint for this user type.
    }
  }
  return 0;
};

const PaymentMethodModal = ({
  isOpen,
  amount = 0,
  description = "",
  walletBalance,
  selectedMethod,
  onSelectMethod,
  walletMethodId = "wallet",
  cardMethodId = "card",
  onClose,
  onBack,
  disabled = false,
  children,
}) => {
  const [fetchedBalance, setFetchedBalance] = useState(null);
  const [isBalanceLoading, setIsBalanceLoading] = useState(false);

  const payableAmount = parseAmount(amount);
  const resolvedBalance = walletBalance !== undefined && walletBalance !== null && walletBalance !== ""
    ? parseAmount(walletBalance)
    : fetchedBalance;
  const isWalletSelected = selectedMethod === walletMethodId;
  const isCardSelected = selectedMethod === cardMethodId;
  const hasInsufficientBalance =
    !isBalanceLoading &&
    resolvedBalance !== null &&
    resolvedBalance !== undefined &&
    payableAmount > 0 &&
    resolvedBalance < payableAmount;
  const walletDisabled = disabled || hasInsufficientBalance;

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || (walletBalance !== undefined && walletBalance !== null && walletBalance !== "")) {
      return undefined;
    }

    let cancelled = false;
    const loadBalance = async () => {
      setIsBalanceLoading(true);
      try {
        const balance = await fetchWalletBalance();
        if (!cancelled) setFetchedBalance(balance);
      } catch {
        if (!cancelled) setFetchedBalance(0);
      } finally {
        if (!cancelled) setIsBalanceLoading(false);
      }
    };

    loadBalance();
    return () => {
      cancelled = true;
    };
  }, [isOpen, walletBalance]);

  useEffect(() => {
    if (!isOpen || !hasInsufficientBalance || selectedMethod !== walletMethodId) {
      return;
    }
    onSelectMethod(cardMethodId);
  }, [isOpen, hasInsufficientBalance, selectedMethod, walletMethodId, cardMethodId, onSelectMethod]);

  const balanceLabel = useMemo(() => {
    if (isBalanceLoading) return "Checking balance...";
    if (resolvedBalance === null || resolvedBalance === undefined) return "Balance unavailable";
    return `Balance ${formatNaira(resolvedBalance)}`;
  }, [isBalanceLoading, resolvedBalance]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={disabled ? undefined : onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-method-title"
      >
        <div className="flex items-start justify-between px-6 pt-6 pb-4">
          <div>
            <h3 id="payment-method-title" className="text-lg font-semibold text-zinc-800">
              Select Payment Method
            </h3>
            <p className="mt-1 text-sm text-zinc-500">Choose how you want to pay</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            disabled={disabled}
            className="text-zinc-500 hover:text-red-600 disabled:opacity-50"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="px-6">
          <div className="rounded-2xl bg-green-50 px-5 py-4">
            <p className="text-sm font-medium text-green-800">Amount to pay</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight text-green-800">
              {formatNaira(payableAmount)}
            </p>
            {description ? <p className="mt-1 text-sm text-green-700">{description}</p> : null}
          </div>
        </div>

        <div className="space-y-3 px-6 py-5">
          <p className="text-sm font-medium text-zinc-600">Payment method</p>

          <button
            type="button"
            disabled={walletDisabled}
            onClick={() => {
              if (!walletDisabled) onSelectMethod(walletMethodId);
            }}
            aria-disabled={walletDisabled}
            className={`flex w-full items-center gap-4 rounded-xl border px-4 py-4 text-left transition ${
              walletDisabled
                ? "cursor-not-allowed border-zinc-200 bg-zinc-50 opacity-70"
                : isWalletSelected
                  ? "border-green-700 bg-green-50"
                  : "border-zinc-200 hover:border-zinc-300"
            }`}
          >
            <span className={`flex h-11 w-11 items-center justify-center rounded-full ${
              isWalletSelected && !walletDisabled ? "bg-green-700 text-white" : "bg-zinc-100 text-zinc-700"
            }`}>
              <WalletIcon />
            </span>
            <span className="flex-grow">
              <span className="block text-sm font-semibold text-zinc-800">Wallet</span>
              <span className={`block text-sm ${hasInsufficientBalance ? "text-red-600" : "text-zinc-500"}`}>
                {balanceLabel}
              </span>
            </span>
            <span
              className={`h-5 w-5 rounded-full border ${
                isWalletSelected && !walletDisabled
                  ? "border-green-700 bg-green-700 shadow-[inset_0_0_0_3px_white]"
                  : "border-zinc-300 bg-zinc-100"
              }`}
            />
          </button>

          {hasInsufficientBalance ? (
            <div
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              role="alert"
            >
              Insufficient wallet balance. Your wallet has {formatNaira(resolvedBalance)}, which is less than the {formatNaira(payableAmount)} required. Top up your wallet or pay with card or bank transfer.
            </div>
          ) : null}

          <button
            type="button"
            disabled={disabled}
            onClick={() => onSelectMethod(cardMethodId)}
            className={`flex w-full items-center gap-4 rounded-xl border px-4 py-4 text-left transition ${
              isCardSelected
                ? "border-green-700 bg-green-50"
                : "border-zinc-200 hover:border-zinc-300"
            }`}
          >
            <span className={`flex h-11 w-11 items-center justify-center rounded-full ${
              isCardSelected ? "bg-green-700 text-white" : "bg-zinc-100 text-zinc-700"
            }`}>
              <CardIcon />
            </span>
            <span className="flex-grow">
              <span className="block text-sm font-semibold text-zinc-800">Card / Bank Transfer</span>
              <span className="block text-sm text-zinc-500">Pay with card, bank, or transfer</span>
            </span>
            <span
              className={`h-5 w-5 rounded-full border ${
                isCardSelected ? "border-green-700 bg-green-700 shadow-[inset_0_0_0_3px_white]" : "border-zinc-300"
              }`}
            />
          </button>
        </div>

        <div className="flex flex-col gap-3 px-6 pb-6">
          {children}
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              disabled={disabled}
              className="w-full py-2 text-center font-medium text-green-700 hover:text-green-900 disabled:opacity-50"
            >
              Go back
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodModal;
