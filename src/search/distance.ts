// Optimal string alignment distance. An adjacent swap counts as one edit.
// Callers only need the exact distance within their tolerance.
export function editDistance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return Infinity
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j)
  let older = previous
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    let minimum = i
    for (let j = 1; j <= b.length; j++) {
      let cost = Math.min(
        previous[j]! + 1,
        row[j - 1]! + 1,
        previous[j - 1]! + Number(a[i - 1] !== b[j - 1]),
      )
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        cost = Math.min(cost, older[j - 2]! + 1)
      }
      row.push(cost)
      minimum = Math.min(minimum, cost)
    }
    if (minimum > limit) return Infinity
    older = previous
    previous = row
  }
  const distance = previous[b.length]!
  return distance <= limit ? distance : Infinity
}
