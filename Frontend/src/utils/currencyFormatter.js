
export const formatCurrency = (amount) => {
  // Intl.NumberFormat is a powerful built-in JavaScript object for international-aware number formatting.
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
};