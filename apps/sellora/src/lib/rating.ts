export function ratingFor(id: string) {
  const sum = [...id].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const rating = 3.6 + ((sum % 14) / 10);
  const count = 80 + (sum % 2400);

  return { rating: Math.min(5, Number(rating.toFixed(1))), count };
}
