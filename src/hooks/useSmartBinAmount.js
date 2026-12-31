import useServiceChargeAmount, {
  DEFAULT_SERVICE_CHARGE_AMOUNTS,
} from './useServiceChargeAmount';

export const DEFAULT_SMART_BIN_AMOUNT = DEFAULT_SERVICE_CHARGE_AMOUNTS.smartBin;

export default function useSmartBinAmount() {
  return useServiceChargeAmount('smartBin', DEFAULT_SMART_BIN_AMOUNT);
}
