 // src/utils/format.js

const moneyFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

export function formatMoney(pounds) {
  return moneyFormatter.format(pounds);
}

export function formatDate(dateString) {
  return dateFormatter.format(new Date(`${dateString}T00:00:00Z`));
}