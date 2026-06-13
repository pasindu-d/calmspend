export const CATEGORIES = {
  food: { label: 'Food', emoji: '🍽️', color: '#4DB6AC', bg: 'bg-teal-100', text: 'text-teal-700' },
  transport: { label: 'Transport', emoji: '🚌', color: '#42A5F5', bg: 'bg-blue-100', text: 'text-blue-700' },
  fuel: { label: 'Fuel', emoji: '⛽', color: '#FF7043', bg: 'bg-orange-100', text: 'text-orange-700' },
  shopping: { label: 'Shopping', emoji: '🛍️', color: '#AB47BC', bg: 'bg-purple-100', text: 'text-purple-700' },
  bills: { label: 'Bills', emoji: '📄', color: '#EF5350', bg: 'bg-red-100', text: 'text-red-700' },
  entertainment: { label: 'Entertainment', emoji: '🎬', color: '#EC407A', bg: 'bg-pink-100', text: 'text-pink-700' },
  healthcare: { label: 'Healthcare', emoji: '🏥', color: '#26A69A', bg: 'bg-emerald-100', text: 'text-emerald-700' },
  education: { label: 'Education', emoji: '📚', color: '#5C6BC0', bg: 'bg-indigo-100', text: 'text-indigo-700' },
  investments: { label: 'Investments', emoji: '📈', color: '#66BB6A', bg: 'bg-green-100', text: 'text-green-700' },
  travel: { label: 'Travel', emoji: '✈️', color: '#29B6F6', bg: 'bg-sky-100', text: 'text-sky-700' },
  other: { label: 'Other', emoji: '📦', color: '#78909C', bg: 'bg-slate-100', text: 'text-slate-700' },
};

export const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'LKR', symbol: 'Rs', name: 'Sri Lankan Rupee' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
];

export const PAYMENT_METHODS = {
  cash: { label: 'Cash', emoji: '💵' },
  credit_card: { label: 'Credit Card', emoji: '💳' },
  debit_card: { label: 'Debit Card', emoji: '🏦' },
  bank_transfer: { label: 'Bank Transfer', emoji: '🔄' },
  mobile_payment: { label: 'Mobile Pay', emoji: '📱' },
  other: { label: 'Other', emoji: '🔖' },
};

export function formatCurrency(amount, currency = 'USD') {
  const curr = CURRENCIES.find(c => c.code === currency);
  const symbol = curr?.symbol || '$';
  return `${symbol}${Number(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}