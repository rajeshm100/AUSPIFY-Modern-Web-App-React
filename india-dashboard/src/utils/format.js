const moneyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export function formatMoney(paise) {
  return moneyFormatter.format(paise / 100);
}

export function formatDate(dateString) {
  // Noon UTC is still the same calendar date in IST.
  return dateFormatter.format(new Date(`${dateString}T12:00:00Z`));
}