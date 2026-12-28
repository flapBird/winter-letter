// Prices are in the smallest currency unit. Each order buys exactly one pack.
export const pointsSku = 'ny_points';
export const fireworksCost = 10;
export const premiumCost = 30;
// Allowed order quantities, in ascending multiples of pointUnit.
export const packUnits = [1, 3, 10];
export const pointUnit = {
  credits: 10,
  price: { cny: 690, usd: 100 },
  name: { zh: '悦笺 · 积分充值', en: 'Yayble · Points' },
};
export const pointTerms = {
  zh: `姓名烟花可免费预览，生成链接每张消耗 ${fireworksCost} 积分，¥${(pointUnit.price.cny / 100).toFixed(2)} 可充 ${pointUnit.credits} 积分。`,
  en: `Preview name fireworks for free. Each link uses ${fireworksCost} points ($${(pointUnit.price.usd / 100).toFixed(2)} for ${pointUnit.credits} points).`,
};
