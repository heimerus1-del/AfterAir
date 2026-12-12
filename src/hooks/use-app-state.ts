import { useSyncExternalStore } from "react";
import { SERVER_STATE, getState, subscribe } from "@/services/app-store";
import type { AppState, Workspace, WorkspaceId } from "@/types";

const noopSubscribe = () => () => {};

/** False on the server and during hydration, true once the browser has taken over. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, () => SERVER_STATE);
}

export function useWorkspace(): { mode: WorkspaceId; workspace: Workspace; isDemo: boolean } {
  const state = useAppState();
  return { mode: state.mode, workspace: state.workspaces[state.mode], isDemo: state.mode === "demo" };
}
