// Presentation aliases for the three built-in sample customers only.
// Real customer data and identifiers are not localized or written back.
const demoCustomerAliases = Object.freeze({
  ORD01: ['Siêu thị Co.opMart', 'Co.opMart supermarket', 'Co.opMart 슈퍼마켓', 'Co.opMart スーパー', 'Co.opMart 超市'],
  ORD02: ['Bách Hóa Xanh Q7', 'Bách Hóa Xanh grocery (District 7)', 'Bách Hóa Xanh 식료품점 (7군)', 'Bách Hóa Xanh 食料品店（7区）', 'Bách Hóa Xanh 生鲜超市（第 7 郡）'],
  ORD03: ['Nhà hàng Hải Sản Biển Đông', 'Biển Đông seafood restaurant', 'Biển Đông 해산물 식당', 'Biển Đông 海鮮料理店', 'Biển Đông 海鲜餐厅'],
});

function demoCustomerDisplayName(order, selectedLanguage = language) {
  const names = Object.hasOwn(demoCustomerAliases, order.id) ? demoCustomerAliases[order.id] : null;
  const index = ['vi', 'en', 'ko', 'ja', 'zh-Hans'].indexOf(selectedLanguage);
  const code = /^SO-\d{4}-(01|02|03)$/.exec(order.order_code);
  return index > 0 && names?.[0] === order.customer_name && code && order.id === 'ORD' + code[1]
    ? names[index]
    : order.customer_name;
}
