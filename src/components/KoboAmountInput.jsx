import {
  TOPUP_MAX_KOBO,
  TOPUP_MIN_KOBO,
  formatNairaFromKobo,
  formatTopUpNaira,
} from "../utils/koboAmount";

const digitsToKobo = (raw, maxKobo) => {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (!digits) return "";
  const next = Number(digits);
  if (!Number.isFinite(next)) return "";
  if (maxKobo && next > maxKobo) return maxKobo;
  return next;
};

const KoboAmountInput = ({
  id = "topup-amount",
  value,
  onChange,
  minKobo = TOPUP_MIN_KOBO,
  maxKobo = TOPUP_MAX_KOBO,
  disabled = false,
}) => {
  const kobo = value === "" || value == null ? "" : Number(value);
  const displayValue = kobo === "" ? "" : formatNairaFromKobo(kobo);

  const applyDigits = (raw) => {
    onChange(digitsToKobo(raw, maxKobo));
  };

  const handleKeyDown = (event) => {
    if (disabled) return;

    if (event.key === "Backspace") {
      event.preventDefault();
      if (kobo === "" || kobo === 0) {
        onChange("");
        return;
      }
      const next = Math.floor(Number(kobo) / 10);
      onChange(next === 0 ? "" : next);
      return;
    }

    if (event.key === "Delete") {
      event.preventDefault();
      onChange("");
      return;
    }

    if (/^\d$/.test(event.key)) {
      event.preventDefault();
      const input = event.currentTarget;
      const selectedAll =
        input.selectionStart === 0 &&
        input.selectionEnd === input.value.length &&
        input.value.length > 0;
      const current = selectedAll || kobo === "" ? 0 : Number(kobo);
      const next = current * 10 + Number(event.key);
      if (maxKobo && next > maxKobo) return;
      onChange(next);
    }
  };

  return (
    <div>
      <label htmlFor={id} className="block font-medium text-zinc-700 mb-1">
        Amount to Top up
      </label>
      <div className="relative mt-1">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
          <span className="text-xl font-semibold text-zinc-500">₦</span>
        </div>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={displayValue}
          onChange={(event) => applyDigits(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={(event) => {
            event.preventDefault();
            applyDigits(event.clipboardData.getData("text"));
          }}
          disabled={disabled}
          placeholder="0.00"
          aria-describedby={`${id}-hint`}
          className="w-full pl-10 pr-4 py-3 text-2xl font-semibold tracking-tight text-zinc-800 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-transparent"
        />
      </div>
      <p id={`${id}-hint`} className="mt-2 text-xs text-zinc-500">
        Type the amount in kobo. Digits fill in from the right, so 150000 becomes ₦1,500.00.
      </p>
      <div className="flex justify-between text-xs text-green-700 mt-1">
        <span>Min: {formatTopUpNaira(minKobo)}</span>
        <span>Max: {formatTopUpNaira(maxKobo)}</span>
      </div>
    </div>
  );
};

export default KoboAmountInput;
