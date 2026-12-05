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

/**
 * Drops the device's Learner ID, so the next visit plays as a new anonymous
 * Learner: the old ID now belongs to an Account.
 */
export const forgetLearnerId = (storage: Storage = localStorage): void => {
  storage.removeItem(storageKey);
};

/** The browser's IANA time zone, e.g. "Europe/Paris": the server counts the Learner's days in it. */
export const browserTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;
