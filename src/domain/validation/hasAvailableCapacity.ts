/**
 * Indicates whether an optional capacity can accept one more item.
 */
export function hasAvailableCapacity(
  capacity: number | undefined,
  occupancy: number
): boolean {
  return capacity === undefined || occupancy < capacity;
}
