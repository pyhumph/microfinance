/**
 * Format a number as Tanzanian Shillings (Tsh)
 * @param amount - The amount to format
 * @returns Formatted string with Tsh prefix
 */
export const formatCurrency = (amount: number | undefined | null): string => {
  const safeAmount = amount ?? 0;
  return `Tsh ${safeAmount.toLocaleString()}`;
};

/**
 * Format a number as Tanzanian Shillings (Tsh) with decimal places
 * @param amount - The amount to format
 * @param decimals - Number of decimal places (default: 0)
 * @returns Formatted string with Tsh prefix
 */
export const formatCurrencyWithDecimals = (amount: number | undefined | null, decimals: number = 0): string => {
  const safeAmount = amount ?? 0;
  return `Tsh ${safeAmount.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}; 