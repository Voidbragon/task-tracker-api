export function hasChanges(changes: object): boolean {
  return Object.values(changes).some((value) => value !== undefined);
}
