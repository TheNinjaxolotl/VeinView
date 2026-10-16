import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SERVICE_DATABASE } from '../data/sampleData';
import { useSubscriptions } from '../hooks/useSubscriptions';

const STEPS = ['welcome', 'discover', 'quickpick', 'trialshield', 'notifications', 'reveal'];

const SLIDE = {
  initial: (dir) => ({ opacity: 0, x: dir > 0 ? 60 : -60 }),
  animate: { opacity: 1, x: 0 },
  exit:    (dir) => ({ opacity: 0, x: dir < 0 ? 60 : -60 }),
  transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
};

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [discoveryQuery, setDiscoveryQuery] = useState('');
  const [discoveryResults, setDiscoveryResults] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [customPrices, setCustomPrices] = useState({});
  const [notifDays, setNotifDays] = useState(3);
  const [revealCount, setRevealCount] = useState(0);
  const inputRef = useRef(null);
  const { addSubscription } = useSubscriptions();

  const go = (delta) => {
    setDirection(delta);
    setStep(s => Math.max(0, Math.min(STEPS.length - 1, s + delta)));
  };

  useEffect(() => {
    if (STEPS[step] === 'discover' && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 400);
    }
  }, [step]);

  // Animate reveal counter
  useEffect(() => {
    if (STEPS[step] !== 'reveal') return;
    const total = selectedServices.reduce((s, svc) => {
      const price = customPrices[svc.id] ?? svc.defaultPrice;
      return s + price;
    }, 0) * 12;
    const displayTotal = total > 0 ? total : 2736; // fallback: US average ~$228/mo
    let current = 0;
    const increment = Math.max(1, displayTotal / 40);
    const timer = setInterval(() => {
      current = Math.min(current + increment, displayTotal);
      setRevealCount(current);
      if (current >= displayTotal) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [step]);

  const handleDiscovery = (query) => {
    setDiscoveryQuery(query);
    if (query.trim().length < 2) { setDiscoveryResults([]); return; }
    const q = query.toLowerCase();
    const results = SERVICE_DATABASE.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.keywords.some(k => k.includes(q))
    ).slice(0, 4);
    setDiscoveryResults(results);
  };

  const toggleService = (svc) => {
    setSelectedServices(prev =>
      prev.find(s => s.id === svc.id)
        ? prev.filter(s => s.id !== svc.id)
        : [...prev, svc]
    );
  };

  const handleComplete = () => {
    selectedServices.forEach(svc => {
      addSubscription({
        serviceId: svc.id,
        name: svc.name,
        planName: svc.plans[0]?.name ?? 'Standard',
        price: customPrices[svc.id] ?? svc.defaultPrice,
        billingCycle: 'monthly',
        icon: svc.icon,
        color: svc.color,
        category: svc.category,
        isTrial: svc.trialDays > 0,
        trialDays: svc.trialDays,
        startDate: new Date().toISOString(),
        nextBillingDate: new Date(Date.now() + (svc.trialDays || 30) * 86400000).toISOString(),
        status: svc.trialDays > 0 ? 'trial' : 'active',
      });
    });
    onComplete();
  };

  const monthlyTotal = selectedServices.reduce(
    (s, svc) => s + (customPrices[svc.id] ?? svc.defaultPrice), 0
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 relative z-10"
      aria-live="polite">

      {/* Progress bar */}
      {step > 0 && step < STEPS.length - 1 && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 flex gap-1.5 z-50"
          role="progressbar" aria-valuenow={step} aria-valuemax={STEPS.length - 1}
          aria-label="Onboarding progress">
          {STEPS.slice(1, -1).map((_, i) => (
            <div key={i}
              className={`h-1 rounded-full transition-all duration-500
                ${i < step - 1  ? 'w-6 bg-iq-primary' :
                  i === step - 1 ? 'w-6 bg-gradient-iq' : 'w-3 bg-iq-border'}`} />
          ))}
        </div>
      )}

      <AnimatePresence mode="wait" custom={direction}>

        {/* ── STEP 0: Welcome ─────────────────────────────────────────── */}
        {step === 0 && (
          <motion.div key="welcome" custom={direction} {...SLIDE}
            className="max-w-md w-full text-center space-y-8">

            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
              className="mx-auto w-20 h-20 rounded-3xl bg-gradient-iq shadow-iq-lg
                flex items-center justify-center animate-glow">
              <span className="text-white font-black text-3xl tracking-tight">IQ</span>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}>
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-iq-text leading-tight">
                Never get charged
                <span className="block gradient-text">by surprise.</span>
              </h1>
              <p className="mt-4 text-iq-muted text-lg leading-relaxed">
                ExitIQ tracks your free trials and subscriptions, detects manipulative
                cancel screens, and shows you exactly how to escape — every time.
              </p>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-3 gap-3">
              {[
                { value: '$273',  label: 'avg. wasted on forgotten trials/yr' },
                { value: '12min', label: 'avg. time to cancel without a guide' },
                { value: '91%',   label: 'of people miss trial end dates' },
              ].map((stat, i) => (
                <div key={i} className="glass rounded-iq p-3 text-center">
                  <div className="text-xl font-black gradient-text">{stat.value}</div>
                  <div className="text-[10px] text-iq-muted mt-1 leading-tight">{stat.label}</div>
                </div>
              ))}
            </motion.div>

            <motion.button
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => go(1)}
              className="w-full py-4 rounded-2xl bg-gradient-iq text-white font-bold text-lg
                shadow-iq hover:shadow-iq-lg transition-shadow">
              Find my hidden costs →
            </motion.button>

            <p className="text-xs text-iq-subtle">
              All data stays on your device. No account required. No servers.
            </p>
          </motion.div>
        )}

        {/* ── STEP 1: AI Discover ─────────────────────────────────────── */}
        {step === 1 && (
          <motion.div key="discover" custom={direction} {...SLIDE}
            className="max-w-md w-full space-y-6">
            <div>
              <p className="text-iq-muted text-sm font-medium uppercase tracking-wider mb-2">Step 1 of 4</p>
              <h2 className="text-3xl font-black">What are you<br/><span className="gradient-text">looking for?</span></h2>
              <p className="text-iq-muted mt-2">Tell me what kind of service you want — I'll find the best free trials.</p>
            </div>

            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-iq-muted text-xl">✦</div>
              <input
                ref={inputRef}
                type="text"
                value={discoveryQuery}
                onChange={e => handleDiscovery(e.target.value)}
                placeholder="e.g. music streaming, photo editing, VPN..."
                className="w-full bg-iq-elevated border border-iq-border rounded-2xl
                  pl-11 pr-4 py-4 text-iq-text placeholder-iq-subtle
                  focus:outline-none focus:border-iq-primary focus:bg-iq-card
                  transition-all text-base"
                aria-label="Search for a service"
              />
            </div>

            <AnimatePresence>
              {discoveryResults.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="space-y-2">
                  <p className="text-xs text-iq-muted font-medium">Services with free trials:</p>
                  {discoveryResults.map((svc, i) => {
                    const selected = !!selectedServices.find(s => s.id === svc.id);
                    return (
                      <motion.button key={svc.id}
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                        onClick={() => toggleService(svc)}
                        className={`w-full glass rounded-iq p-4 flex items-center gap-4 text-left
                          transition-all card-hover
                          ${selected ? 'border-iq-primary/50 bg-iq-primary/10' : 'border-transparent'}`}
                        aria-pressed={selected}>
                        <span className="text-3xl">{svc.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-iq-text">{svc.name}</div>
                          <div className="text-sm text-iq-muted">
                            {svc.trialDays > 0
                              ? `${svc.trialDays}-day free trial · then $${svc.defaultPrice}/mo`
                              : `$${svc.defaultPrice}/mo · no free trial`}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`text-xs px-2 py-0.5 rounded-full font-semibold
                            ${svc.escapeScore >= 8 ? 'bg-iq-success/20 text-iq-success' :
                              svc.escapeScore >= 5 ? 'bg-iq-warning/20 text-iq-warning' :
                              'bg-iq-danger/20 text-iq-danger'}`}>
                            Exit {svc.escapeScore}/10
                          </div>
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center
                            transition-all ${selected
                              ? 'bg-iq-primary border-iq-primary text-white'
                              : 'border-iq-border'}`}>
                            {selected && <span className="text-xs font-bold">✓</span>}
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            {discoveryResults.length === 0 && (
              <div className="space-y-2">
                <p className="text-xs text-iq-muted font-medium">Popular categories:</p>
                <div className="flex flex-wrap gap-2">
                  {['streaming', 'music', 'fitness', 'creative', 'professional', 'cloud storage'].map(cat => (
                    <button key={cat} onClick={() => handleDiscovery(cat)}
                      className="px-3 py-1.5 rounded-full glass text-sm text-iq-muted
                        hover:text-iq-text hover:border-iq-primary/30 transition-all capitalize border border-transparent">
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button onClick={() => go(-1)}
                className="px-6 py-3 rounded-2xl glass text-iq-muted hover:text-iq-text transition-all">
                ← Back
              </button>
              <button onClick={() => go(1)}
                className="flex-1 py-3 rounded-2xl bg-gradient-iq text-white font-semibold
                  hover:shadow-iq transition-all">
                {selectedServices.length > 0
                  ? `Continue with ${selectedServices.length} service${selectedServices.length > 1 ? 's' : ''} →`
                  : 'Skip →'}
              </button>
            </div>
          </motion.div>
        )}

        {/* ── STEP 2: Quick-pick existing subscriptions ──────────────── */}
        {step === 2 && (
          <motion.div key="quickpick" custom={direction} {...SLIDE}
            className="max-w-md w-full space-y-6">
            <div>
              <p className="text-iq-muted text-sm font-medium uppercase tracking-wider mb-2">Step 2 of 4</p>
              <h2 className="text-3xl font-black">What are you<br/><span className="gradient-text">already paying for?</span></h2>
              <p className="text-iq-muted mt-2">Tap to add. We'll track renewals and send reminders.</p>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-72 overflow-y-auto pr-1">
              {SERVICE_DATABASE.map(svc => {
                const selected = !!selectedServices.find(s => s.id === svc.id);
                return (
                  <motion.button key={svc.id}
                    whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                    onClick={() => toggleService(svc)}
                    className={`relative glass rounded-xl p-3 flex flex-col items-center gap-1.5
                      transition-all text-center
                      ${selected ? 'border-iq-primary/50 bg-iq-primary/10 shadow-iq' : 'border-transparent'}`}
                    aria-pressed={selected}
                    aria-label={`${selected ? 'Remove' : 'Add'} ${svc.name}`}>
                    {selected && (
                      <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-iq-primary
                        flex items-center justify-center">
                        <span className="text-[9px] text-white font-bold">✓</span>
                      </div>
                    )}
                    <span className="text-2xl">{svc.icon}</span>
                    <span className="text-[11px] text-iq-muted leading-tight font-medium">{svc.name}</span>
                    <span className="text-[10px] text-iq-subtle">${svc.defaultPrice}/mo</span>
                  </motion.button>
                );
              })}
            </div>

            {selectedServices.length > 0 && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                className="space-y-2 overflow-hidden">
                <p className="text-xs text-iq-muted font-medium">Adjust prices if different:</p>
                {selectedServices.slice(0, 4).map(svc => (
                  <div key={svc.id}
                    className="flex items-center justify-between glass rounded-xl px-4 py-2.5">
                    <span className="text-sm font-medium flex items-center gap-2">
                      <span>{svc.icon}</span> {svc.name}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-iq-muted text-sm">$</span>
                      <input
                        type="number" min="0" step="0.01"
                        value={customPrices[svc.id] ?? svc.defaultPrice}
                        onChange={e => setCustomPrices(p => ({ ...p, [svc.id]: parseFloat(e.target.value) || 0 }))}
                        className="w-16 bg-iq-elevated rounded-lg px-2 py-1 text-sm text-right
                          border border-iq-border focus:border-iq-primary focus:outline-none"
                        aria-label={`Monthly price for ${svc.name}`}
                      />
                    </div>
                  </div>
                ))}
                <div className="glass rounded-xl px-4 py-3 flex items-center justify-between">
                  <span className="text-sm text-iq-muted">Monthly total</span>
                  <span className="font-bold gradient-text">${monthlyTotal.toFixed(2)}/mo</span>
                </div>
              </motion.div>
            )}

            <div className="flex gap-3">
              <button onClick={() => go(-1)}
                className="px-6 py-3 rounded-2xl glass text-iq-muted hover:text-iq-text transition-all">
                ← Back
              </button>
              <button onClick={() => go(1)}
                className="flex-1 py-3 rounded-2xl bg-gradient-iq text-white font-semibold hover:shadow-iq transition-all">
                Continue →
              </button>
            </div>
          </motion.div>
        )}

        {/* ── STEP 3: Trial Shield ─────────────────────────────────────── */}
        {step === 3 && (
          <motion.div key="trialshield" custom={direction} {...SLIDE}
            className="max-w-md w-full space-y-6">
            <div>
              <p className="text-iq-muted text-sm font-medium uppercase tracking-wider mb-2">Step 3 of 4</p>
              <h2 className="text-3xl font-black">Meet your<br/><span className="gradient-text">Trial Shield. 🛡️</span></h2>
              <p className="text-iq-muted mt-2">The smartest way to use free trials without ever paying accidentally.</p>
            </div>

            <TrialShieldVisual />

            <div className="space-y-3">
              {[
                { icon: '📅', title: 'Cancel on Day 12', desc: 'For a 14-day trial, ExitIQ tells you the exact safe day to cancel — 2 days before you\'d be charged.' },
                { icon: '✅', title: 'Still use it until the end', desc: 'Cancelling doesn\'t cut access early. You keep using it until the trial officially ends.' },
                { icon: '🔔', title: 'We remind you', desc: `You'll get an alert ${notifDays} days before every charge — with the exact cancellation steps.` },
              ].map((item, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.12 }}
                  className="glass rounded-iq p-4 flex gap-4">
                  <span className="text-2xl flex-shrink-0">{item.icon}</span>
                  <div>
                    <div className="font-semibold text-sm">{item.title}</div>
                    <div className="text-iq-muted text-sm mt-0.5">{item.desc}</div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => go(-1)}
                className="px-6 py-3 rounded-2xl glass text-iq-muted hover:text-iq-text transition-all">
                ← Back
              </button>
              <button onClick={() => go(1)}
                className="flex-1 py-3 rounded-2xl bg-gradient-iq text-white font-semibold hover:shadow-iq transition-all">
                Got it →
              </button>
            </div>
          </motion.div>
        )}

        {/* ── STEP 4: Notifications ────────────────────────────────────── */}
        {step === 4 && (
          <motion.div key="notifications" custom={direction} {...SLIDE}
            className="max-w-md w-full space-y-6">
            <div>
              <p className="text-iq-muted text-sm font-medium uppercase tracking-wider mb-2">Step 4 of 4</p>
              <h2 className="text-3xl font-black">When should we<br/><span className="gradient-text">warn you?</span></h2>
              <p className="text-iq-muted mt-2">Set reminders before any trial or subscription charges.</p>
            </div>

            <div className="glass rounded-iq p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-iq-muted">Alert me</span>
                <span className="text-2xl font-black gradient-text">
                  {notifDays} {notifDays === 1 ? 'day' : 'days'} before
                </span>
              </div>
              <input
                type="range" min="1" max="14" value={notifDays}
                onChange={e => setNotifDays(Number(e.target.value))}
                className="w-full accent-iq-primary h-2 rounded-full cursor-pointer"
                aria-label="Days before trial ends to receive notification"
              />
              <div className="flex justify-between text-xs text-iq-subtle">
                <span>1 day (risky)</span>
                <span>7 days (safe)</span>
                <span>14 days (cautious)</span>
              </div>
              <div className={`text-sm rounded-xl p-3 text-center font-medium
                ${notifDays <= 2 ? 'bg-iq-danger/10 text-iq-danger' :
                  notifDays <= 5 ? 'bg-iq-warning/10 text-iq-warning' :
                  'bg-iq-success/10 text-iq-success'}`}>
                {notifDays <= 2
                  ? '⚠️ Cutting it close — we recommend at least 3 days.'
                  : notifDays <= 5
                  ? '✓ Good — you\'ll have time to cancel if needed.'
                  : '✓ Very safe — plenty of time to act or ignore.'}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-iq-muted font-medium uppercase tracking-wider">You'll be notified about:</p>
              {[
                { icon: '⏰', text: 'Trial ending soon' },
                { icon: '💳', text: 'Upcoming charges' },
                { icon: '📈', text: 'Price increases' },
                { icon: '🧟', text: 'Unused subscriptions (monthly check-in)' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 px-1">
                  <span className="text-xl">{item.icon}</span>
                  <span className="text-sm text-iq-muted flex-1">{item.text}</span>
                  <div className="w-5 h-5 rounded-full bg-iq-success/20 flex items-center justify-center">
                    <span className="text-[10px] text-iq-success">✓</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => go(-1)}
                className="px-6 py-3 rounded-2xl glass text-iq-muted hover:text-iq-text transition-all">
                ← Back
              </button>
              <button onClick={() => go(1)}
                className="flex-1 py-3 rounded-2xl bg-gradient-iq text-white font-semibold hover:shadow-iq transition-all">
                Show me my dashboard →
              </button>
            </div>
          </motion.div>
        )}

        {/* ── STEP 5: The Reveal ───────────────────────────────────────── */}
        {step === 5 && (
          <motion.div key="reveal" custom={direction} {...SLIDE}
            className="max-w-md w-full text-center space-y-8">

            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}>
              <div className="text-6xl mb-2">💸</div>
            </motion.div>

            <div>
              <p className="text-iq-muted font-medium mb-3">
                {selectedServices.length > 0
                  ? `Based on ${selectedServices.length} subscription${selectedServices.length > 1 ? 's' : ''} you added:`
                  : 'The average American spends:'}
              </p>
              <motion.div className="text-6xl sm:text-7xl font-black count-animate"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                <span className="gradient-text-savings">${Math.round(revealCount).toLocaleString()}</span>
              </motion.div>
              <p className="text-iq-muted text-xl mt-2 font-medium">per year</p>
            </div>

            <div className="glass rounded-iq p-5 text-left space-y-3">
              <p className="text-sm font-semibold text-iq-muted uppercase tracking-wide">ExitIQ will help you:</p>
              {[
                '🛡️ Never get charged by a trial you forgot',
                '🔍 Spot manipulative cancellation screens',
                '📝 Generate ready-to-send cancellation emails',
                '💰 See how much you\'d save — invested over 5 years',
                '📅 View every renewal on a cash-flow calendar',
              ].map((item, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="flex items-start gap-2 text-sm text-iq-text">
                  {item}
                </motion.div>
              ))}
            </div>

            <motion.button
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.2 }}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={handleComplete}
              className="w-full py-4 rounded-2xl bg-gradient-iq text-white font-bold text-lg
                shadow-iq hover:shadow-iq-lg transition-all">
              Open ExitIQ →
            </motion.button>

            <p className="text-xs text-iq-subtle">
              🔒 Demo data pre-loaded so you can explore. All real data stays 100% on your device.
            </p>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}

// ─── Trial Shield Visual Component ────────────────────────────────────────
function TrialShieldVisual() {
  return (
    <div className="glass rounded-iq p-5 relative overflow-hidden">
      <div className="relative">
        <div className="flex items-center justify-between mb-3 text-xs text-iq-muted font-medium">
          <span>Day 1</span>
          <span>Day 12 🛡️</span>
          <span>Day 14 💳</span>
        </div>

        <div className="h-3 rounded-full bg-iq-elevated overflow-hidden relative">
          <motion.div
            initial={{ width: 0 }} animate={{ width: '85.7%' }}
            transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 top-0 h-full bg-gradient-savings rounded-l-full" />
          <div className="absolute right-0 top-0 h-full w-[14.3%] bg-iq-danger/30 rounded-r-full" />
        </div>

        <div className="flex items-center justify-between mt-2 text-xs">
          <span className="text-iq-success font-medium">← Cancel any time here → free</span>
          <span className="text-iq-danger font-medium">charged →</span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="mt-4 flex items-center gap-3 bg-iq-success/10 border border-iq-success/20
            rounded-xl p-3">
          <span className="text-2xl">🛡️</span>
          <div>
            <p className="text-sm font-semibold text-iq-success">Safe Cancel Date</p>
            <p className="text-xs text-iq-muted">Cancel on or before Day 12. You still use it through Day 14 — free.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
