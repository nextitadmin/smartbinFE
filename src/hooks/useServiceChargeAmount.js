import { useEffect, useState } from 'react';
import api from '../api/axiosConfig';

export const DEFAULT_SERVICE_CHARGE_AMOUNTS = {
  smartBin: 100000,
  wasteBill: 100000,
  wastePickup: 100000,
};

const readAmount = (payload) => {
  const value = Number(
    payload?.data?.amount ??
      payload?.data?.amounts?.[payload?.key] ??
      payload?.amount,
  );
  return Number.isFinite(value) && value > 0 ? value : null;
};

export default function useServiceChargeAmount(key, fallbackAmount) {
  const fallback =
    fallbackAmount ?? DEFAULT_SERVICE_CHARGE_AMOUNTS[key] ?? 100000;
  const [amount, setAmount] = useState(fallback);

  useEffect(() => {
    let cancelled = false;

    const loadAmount = async () => {
      try {
        const { data } = await api.get(`/service-charges/${key}`);
        const configuredAmount = readAmount(data);
        if (!cancelled && configuredAmount) {
          setAmount(configuredAmount);
        }
      } catch {
        // Keep the fallback amount if the charge endpoint is unavailable.
      }
    };

    loadAmount();
    return () => {
      cancelled = true;
    };
  }, [key]);

  return amount;
}

export function useWasteBillAmount() {
  return useServiceChargeAmount(
    'wasteBill',
    DEFAULT_SERVICE_CHARGE_AMOUNTS.wasteBill,
  );
}
