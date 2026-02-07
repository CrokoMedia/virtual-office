import { describe, it, expect, beforeEach } from 'vitest';
import { useUpgradePromptStore } from './upgrades';

describe('useUpgradePromptStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useUpgradePromptStore.setState({
      dismissedPrompts: new Set<string>(),
      analytics: {},
      sessionPromptCount: 0,
    });
  });

  it('initializes with empty state', () => {
    const state = useUpgradePromptStore.getState();
    expect(state.dismissedPrompts.size).toBe(0);
    expect(Object.keys(state.analytics).length).toBe(0);
    expect(state.sessionPromptCount).toBe(0);
  });

  it('tracks impressions', () => {
    const { trackImpression } = useUpgradePromptStore.getState();

    trackImpression('multiProject');

    const state = useUpgradePromptStore.getState();
    expect(state.analytics.multiProject).toBeDefined();
    expect(state.analytics.multiProject.impressions).toBe(1);
    expect(state.sessionPromptCount).toBe(1);
  });

  it('tracks clicks', () => {
    const { trackClick } = useUpgradePromptStore.getState();

    trackClick('activityExport');

    const state = useUpgradePromptStore.getState();
    expect(state.analytics.activityExport).toBeDefined();
    expect(state.analytics.activityExport.clicks).toBe(1);
  });

  it('dismisses prompts', () => {
    const { dismissPrompt } = useUpgradePromptStore.getState();

    dismissPrompt('teamViews');

    const state = useUpgradePromptStore.getState();
    expect(state.dismissedPrompts.has('teamViews')).toBe(true);
  });

  it('canShowPrompt returns false for dismissed prompts', () => {
    const { dismissPrompt, canShowPrompt } = useUpgradePromptStore.getState();

    dismissPrompt('customBranding');

    expect(canShowPrompt('customBranding')).toBe(false);
  });

  it('canShowPrompt respects session limit', () => {
    const { trackImpression, canShowPrompt } = useUpgradePromptStore.getState();

    // First impression should be allowed
    expect(canShowPrompt('multiProject')).toBe(true);

    trackImpression('multiProject');

    // After reaching limit, no more prompts allowed
    expect(canShowPrompt('activityExport')).toBe(false);
  });

  it('resetSession clears session prompt count', () => {
    const { trackImpression, resetSession } = useUpgradePromptStore.getState();

    trackImpression('multiProject');
    expect(useUpgradePromptStore.getState().sessionPromptCount).toBe(1);

    resetSession();
    expect(useUpgradePromptStore.getState().sessionPromptCount).toBe(0);
  });
});
