import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import { onlineManager } from "@tanstack/react-query";

interface NetworkContextValue {
  isConnected: boolean;
  isInternetReachable: boolean | null;
}

const NetworkContext = createContext<NetworkContextValue>({
  isConnected: true,
  isInternetReachable: true,
});

/** Sync React Query online status with device network state */
export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<NetInfoState | null>(null);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((next) => {
      setState(next);
      const online = next.isConnected === true && next.isInternetReachable !== false;
      onlineManager.setOnline(online);
    });
    return unsubscribe;
  }, []);

  const value = useMemo(
    () => ({
      isConnected: state?.isConnected ?? true,
      isInternetReachable: state?.isInternetReachable ?? null,
    }),
    [state]
  );

  return (
    <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>
  );
}

export function useNetwork() {
  return useContext(NetworkContext);
}
