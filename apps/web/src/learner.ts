const storageKey = "vca2.learnerId";

/**
 * The anonymous Learner's ID: generated on the first visit and kept in
 * localStorage, so progress is remembered on this device.
 */
export const loadLearnerId = (storage: Storage = localStorage): string => {
  const stored = storage.getItem(storageKey);
  if (stored !== null) return stored;
  const created = crypto.randomUUID();
  storage.setItem(storageKey, created);
  return created;
};
