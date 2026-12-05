export function findActiveLineIndex(lines, timeMs) {
  let low = 0
  let high = lines.length - 1
  let found = -1

  while (low <= high) {
    const mid = (low + high) >> 1

    if (lines[mid].timeMs <= timeMs) {
      found = mid
      low = mid + 1
    } else {
      high = mid - 1
    }
  }

  return found
}
