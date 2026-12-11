// Decimal inputs accept a dot or a Vietnamese decimal comma (not thousands separators).
window.frostDecimal = function (raw) {
  const text = String(raw ?? '').trim();
  if (!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(text)) return NaN;
  const value = Number(text.replace(',', '.'));
  return Number.isFinite(value) ? value : NaN;
};

// Record valid online scan starts; the explicit confirmation still owns weight and status.
window.frostReceivingScan = function(input, send, online = () => navigator.onLine) {
  let task = null;
  function start() {
    const code = input.value.trim();
    if (!code || !online() || task?.code === code) return;
    const next = {code};
    task = next;
    next.done = Promise.resolve().then(() => send(code)).catch(() => {}).finally(() => {
      if (task === next) task = null;
    });
  }
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      start();
    }
  });
  input.addEventListener('change', start);
  return () => task?.code === input.value.trim() ? task.done : Promise.resolve();
};
