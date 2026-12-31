const TOPUP_MIN_NAIRA = 5000;
const TOPUP_MAX_NAIRA = 1000000;

export const TOPUP_MIN_KOBO = TOPUP_MIN_NAIRA * 100;
export const TOPUP_MAX_KOBO = TOPUP_MAX_NAIRA * 100;

export const koboToNaira = (kobo) => Number(kobo || 0) / 100;

export const formatNairaFromKobo = (kobo) =>
  koboToNaira(kobo).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const formatTopUpNaira = (kobo) => `₦${formatNairaFromKobo(kobo)}`;

export const isValidTopUpKobo = (kobo) => {
  const value = Number(kobo);
  return Number.isFinite(value) && value >= TOPUP_MIN_KOBO && value <= TOPUP_MAX_KOBO;
};
