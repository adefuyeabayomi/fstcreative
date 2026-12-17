export const formatMoneyShort = (amount: number, currency = "NGN"): string => {
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
};

export const packageTypeLabel = (type: "regular" | "standard" | "premium"): string =>
  type.charAt(0).toUpperCase() + type.slice(1);
