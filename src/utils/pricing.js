/**
 * Reusable utility to round a value to exactly 2 decimal places using standard mathematical rounding.
 * @param {number|string} value 
 * @returns {number}
 */
export const roundPrice = (value) => {
  const num = Number(value);
  if (isNaN(num)) return 0;
  return Math.round(num * 100) / 100;
};

/**
 * Reusable utility to format any currency value to Indian Rupee (INR) format
 * always showing exactly 2 decimal digits.
 * @param {number|string} value 
 * @returns {string}
 */
export const formatCurrency = (value) => {
  const rounded = roundPrice(value);
  const formatter = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return `₹${formatter.format(rounded)}`;
};
