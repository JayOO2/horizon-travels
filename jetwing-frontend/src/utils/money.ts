/** Format amounts as Sri Lankan Rupees */
export function formatLkr(amount: number, fractionDigits = 0): string {
  const n = Number(amount) || 0
  try {
    return (
      'LKR ' +
      n.toLocaleString('en-LK', {
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
      })
    )
  } catch {
    return `LKR ${n.toFixed(fractionDigits)}`
  }
}

export const CURRENCY_CODE = 'LKR'
