import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface PromptAnalytics {
  impressions: number;
  clicks: number;
  lastShown: Date | null;
}

interface UpgradePromptState {
  // Dismissed prompts (user clicked "Don't show again")
  dismissedPrompts: Set<string>;
  // Analytics data per feature
  analytics: Record<string, PromptAnalytics>;
  // Session prompt count (resets on app restart)
  sessionPromptCount: number;
  // Actions
  dismissPrompt: (featureId: string) => void;
  trackImpression: (featureId: string) => void;
  trackClick: (featureId: string) => void;
  canShowPrompt: (featureId: string) => boolean;
  resetSession: () => void;
}

const MAX_PROMPTS_PER_SESSION = 1;

export const useUpgradePromptStore = create<UpgradePromptState>()(
  persist(
    (set, get) => ({
      dismissedPrompts: new Set<string>(),
      analytics: {},
      sessionPromptCount: 0,

      dismissPrompt: (featureId: string) => {
        set((state) => ({
          dismissedPrompts: new Set([...state.dismissedPrompts, featureId]),
        }));
      },

      trackImpression: (featureId: string) => {
        set((state) => {
          const current = state.analytics[featureId] || {
            impressions: 0,
            clicks: 0,
            lastShown: null,
          };

          return {
            analytics: {
              ...state.analytics,
              [featureId]: {
                ...current,
                impressions: current.impressions + 1,
                lastShown: new Date(),
              },
            },
            sessionPromptCount: state.sessionPromptCount + 1,
          };
        });
      },

      trackClick: (featureId: string) => {
        set((state) => {
          const current = state.analytics[featureId] || {
            impressions: 0,
            clicks: 0,
            lastShown: null,
          };

          return {
            analytics: {
              ...state.analytics,
              [featureId]: {
                ...current,
                clicks: current.clicks + 1,
              },
            },
          };
        });
      },

      canShowPrompt: (featureId: string) => {
        const state = get();

        // Don't show if user dismissed this prompt
        if (state.dismissedPrompts.has(featureId)) {
          return false;
        }

        // Don't show if session limit reached
        if (state.sessionPromptCount >= MAX_PROMPTS_PER_SESSION) {
          return false;
        }

        return true;
      },

      resetSession: () => {
        set({ sessionPromptCount: 0 });
      },
    }),
    {
      name: 'virtual-office-upgrade-prompts',
      partialize: (state) => ({
        dismissedPrompts: Array.from(state.dismissedPrompts),
        analytics: state.analytics,
        // Don't persist sessionPromptCount - it should reset on app restart
      }),
      merge: (persistedState: unknown, currentState) => {
        const persisted = persistedState as Partial<UpgradePromptState> | undefined;
        return {
          ...currentState,
          ...(persisted || {}),
          dismissedPrompts: new Set(
            (persisted?.dismissedPrompts as unknown as string[]) || []
          ),
          sessionPromptCount: 0, // Always start session count at 0
        };
      },
    }
  )
);
