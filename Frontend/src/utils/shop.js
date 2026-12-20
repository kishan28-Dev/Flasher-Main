// Shop rules shared by several pages. Keep in step with the backend
// (Backend/src/controllers/order.controller.js).
export const FREE_SHIPPING_FROM = 999;
export const SHIPPING_FEE = 99;
export const shippingFor = (total) => (total >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE);
