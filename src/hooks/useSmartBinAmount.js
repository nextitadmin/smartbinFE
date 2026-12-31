import { useEffect, useState } from 'react';
import api from '../api/axiosConfig';

export const DEFAULT_SMART_BIN_AMOUNT = 100000;

const readAmount = (payload) => {
  const value = Number(payload?.data?.amount ?? payload?.amount);
  return Number.isFinite(value) && value > 0 ? value : null;
};

export default function useSmartBinAmount() {
  const [amount, setAmount] = useState(DEFAULT_SMART_BIN_AMOUNT);

  useEffect(() => {
    let cancelled = false;

    const loadAmount = async () => {
      try {
        const { data } = await api.get('/smart-bin/amount');
        const configuredAmount = readAmount(data);
        if (!cancelled && configuredAmount) {
          setAmount(configuredAmount);
        }
      } catch {
        // Keep the configured fallback if the amount endpoint is unavailable.
      }
    };

    loadAmount();
    return () => {
      cancelled = true;
    };
  }, []);

  return amount;
}
