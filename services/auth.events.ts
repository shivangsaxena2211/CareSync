/**
 * Global auth session events — used when JWT refresh fails.
 */
type AuthExpiredListener = () => void;

const listeners = new Set<AuthExpiredListener>();

export const authEvents = {
  onExpired(listener: AuthExpiredListener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  emitExpired() {
    listeners.forEach((fn) => fn());
  },
};
