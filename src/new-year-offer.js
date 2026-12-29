export const pointsSku = 'ny_points';
export const fireworksCost = 10;
export const premiumCost = 30;
export const pointsName = { zh: '悦笺 · 积分充值', en: 'Yayble · Points' };

// "quantity" is the existing API selector. Each pack has its own total in
// minor currency units, including Waffo's per-pack rounding for CNY.
export const pointPacks = [
  { quantity: 1, credits: 10, price: { cny: 668, usd: 100 } },
  { quantity: 3, credits: 30, price: { cny: 2003, usd: 300 } },
  { quantity: 10, credits: 100, price: { cny: 6676, usd: 1000 } },
];
export const starterPack = pointPacks[0];

export function packPrice(pack, lang) {
  const zh = lang === 'zh';
  return (zh ? '¥' : '$') + (pack.price[zh ? 'cny' : 'usd'] / 100).toFixed(2);
}

export const pointTerms = {
  zh: `姓名烟花可免费预览，生成链接每张消耗 ${fireworksCost} 积分，${packPrice(starterPack, 'zh')} 可充 ${starterPack.credits} 积分。`,
  en: `Preview name fireworks for free. Each link uses ${fireworksCost} points (${packPrice(starterPack, 'en')} for ${starterPack.credits} points).`,
};
