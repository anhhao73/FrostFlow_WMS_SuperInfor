// Decimal inputs accept a dot or a Vietnamese decimal comma (not thousands separators).
window.frostDecimal = function (raw) {
  const text = String(raw ?? '').trim();
  if (!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(text)) return NaN;
  const value = Number(text.replace(',', '.'));
  return Number.isFinite(value) ? value : NaN;
};
