// The server renders a Vietnamese card by default. Localized text is assigned
// only to named UI fields; look-up keys, contact names and SKU IDs never change.
if (language !== 'vi') {
  const card = document.querySelector('[data-qr-view]');
  const view = JSON.parse(card.dataset.qrView);
  const show = (key, value) => {
    const field = card.querySelector(`[data-qr-row="${key}"] strong`);
    if (field) field.textContent = value;
  };
  if (view.title) {
    const title = t(view.title, {code:view.code});
    card.querySelector('h1').textContent = title;
    document.title = title;
  } else {
    show('Thông báo', t('Không tìm thấy dữ liệu hoặc phiên dữ liệu mẫu vừa khởi động lại.'));
  }
  if (view.bin) {
    card.querySelector('#qr-badge').textContent = t('Khu {zone} • Dãy {row} • Tầng {level}', view.bin);
    show('Trạng thái ô', t(view.bin_status));
    show('Lô hàng đang lưu', view.lots.length ? view.lots.map(lot =>
      `${lot.lot_code} (${skuDisplayName(lot.sku_code, lot.sku_name)}, ${lot.weight_kg} kg)`
    ).join(', ') : t('Ô trống'));
  }
  if (view.status) {
    const status = statusLabel(view.status, view.order_code ? 'order' : undefined);
    card.querySelector('#qr-badge').textContent = `${t(view.badge)}${view.order_code ? ' ' + view.order_code : ''} • ${status}`;
    show('Trạng thái', status);
  }
  if (view.sku) show('Sản phẩm (SKU)', `${view.sku.code} — ${skuDisplayName(view.sku.code, view.sku.name)}`);
}
