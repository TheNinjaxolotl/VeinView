import { useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { DEMO_SUBSCRIPTIONS } from '../data/sampleData';
import { differenceInDays, parseISO } from 'date-fns';

export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useLocalStorage('iq_subscriptions', DEMO_SUBSCRIPTIONS);
  const [achievements, setAchievements] = useLocalStorage('iq_achievements', []);
  const [totalSaved, setTotalSaved] = useLocalStorage('iq_total_saved', 0);

  // ─── Computed stats ──────────────────────────────────────────────────
  const stats = useMemo(() => {
    const active = subscriptions.filter(s => s.status === 'active' || s.status === 'trial');
    const trials = active.filter(s => s.status === 'trial');
    const monthlyTotal = active.reduce((sum, s) => {
      if (s.billingCycle === 'annual') return sum + s.price / 12;
      return sum + s.price;
    }, 0);
    const annualTotal = monthlyTotal * 12;

    const urgentTrials = trials.filter(s => {
      const daysLeft = differenceInDays(parseISO(s.nextBillingDate), new Date());
      return daysLeft >= 0 && daysLeft <= 7;
    });

    const zombies = active.filter(s => s.usageRating !== null && s.usageRating <= 2);

    return { active, trials, monthlyTotal, annualTotal, urgentTrials, zombies };
  }, [subscriptions]);

  // ─── Actions ─────────────────────────────────────────────────────────
  const addSubscription = (sub) => {
    const newSub = {
      ...sub,
      id: `iq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      proofVault: [],
      isDemo: false,
    };
    setSubscriptions(prev => [newSub, ...prev]);
    return newSub;
  };

  const updateSubscription = (id, updates) => {
    setSubscriptions(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const cancelSubscription = (id, proof = null) => {
    setSubscriptions(prev => prev.map(s => {
      if (s.id !== id) return s;
      return {
        ...s,
        status: 'cancelled',
        cancelledAt: new Date().toISOString(),
        proofVault: proof ? [...(s.proofVault || []), proof] : (s.proofVault || []),
      };
    }));
    const sub = subscriptions.find(s => s.id === id);
    if (sub) {
      setTotalSaved(prev => prev + (sub.billingCycle === 'annual' ? sub.price : sub.price * 12));
    }
    unlockAchievement('first_escape');
    const cancelledCount = subscriptions.filter(s => s.status === 'cancelled').length + 1;
    if (cancelledCount >= 3) unlockAchievement('triple_escape');
  };

  const addProofToVault = (id, proof) => {
    setSubscriptions(prev => prev.map(s =>
      s.id === id
        ? { ...s, proofVault: [...(s.proofVault || []), { ...proof, addedAt: new Date().toISOString() }] }
        : s
    ));
    unlockAchievement('proof_keeper');
  };

  const setUsageRating = (id, rating) => {
    updateSubscription(id, { usageRating: rating, usageCheckDate: new Date().toISOString() });
  };

  // ─── Achievements ─────────────────────────────────────────────────────
  const unlockAchievement = (achievementId) => {
    setAchievements(prev => {
      if (prev.find(a => a.id === achievementId)) return prev;
      return [...prev, { id: achievementId, unlockedAt: new Date().toISOString() }];
    });
  };

  // ─── Trial Shield ─────────────────────────────────────────────────────
  const getTrialShield = (subscription) => {
    if (!subscription.isTrial || !subscription.nextBillingDate) return null;
    const chargeDate = parseISO(subscription.nextBillingDate);
    const safeCancelDate = new Date(chargeDate);
    safeCancelDate.setDate(safeCancelDate.getDate() - 2);
    const daysUntilCharge = differenceInDays(chargeDate, new Date());
    const daysUntilSafeCancel = differenceInDays(safeCancelDate, new Date());
    return {
      chargeDate,
      safeCancelDate,
      daysUntilCharge,
      daysUntilSafeCancel,
      isUrgent: daysUntilCharge <= 3,
      isSafe: daysUntilSafeCancel > 0,
      status: daysUntilCharge < 0 ? 'expired' : daysUntilCharge <= 3 ? 'urgent' : 'safe',
    };
  };

  return {
    subscriptions, setSubscriptions,
    stats, achievements, totalSaved,
    addSubscription, updateSubscription, cancelSubscription,
    addProofToVault, setUsageRating, unlockAchievement, getTrialShield,
  };
}
