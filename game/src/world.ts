export function worldAt(time: number): { isNight: boolean; weather: 'sunny' | 'cloudy' | 'rainy' } {
  return { isNight: Math.floor(time / 120000) % 2 === 1, weather: (['sunny', 'cloudy', 'rainy'] as const)[Math.floor(time / 90000) % 3] };
}