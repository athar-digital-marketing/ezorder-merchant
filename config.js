// كل حاجة بتتغير مع النقل في مكان واحد:
// لو الموقع اتنقل على merchant.ezorder.store، غيّر API_BASE هنا وبس.
window.EZ_CONFIG = {
  // في الإنتاج: نفس أصل ezorder.store (الصفحة هتتقدم من /merchant) → مفيش CORS.
  // محليًا للتجربة: بروكسي بيضيف CORS على 8191.
  API_BASE: (location.hostname === '127.0.0.1' || location.hostname === 'localhost')
    ? 'http://127.0.0.1:8191/api'
    : '/api',
  SUPPORT_WHATSAPP: '201144206511',
  SITE_AR: 'إيزي أوردر تاجر',
  SITE_EN: 'EZ Order Merchant',
  SUPPORT_NOTE: 'لو محتاج مساعدة كلّم إدارة إيزي أوردر.'
};
