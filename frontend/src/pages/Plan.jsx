import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from "motion/react";
import { 
  FiArrowLeft, 
  FiCheck, 
  FiZap, 
  FiShield, 
  FiCreditCard, 
  FiHelpCircle 
} from 'react-icons/fi';
import { IoSparkles } from 'react-icons/io5';
import { RiVipCrownLine, RiFlashlightLine, RiShieldCheckLine } from 'react-icons/ri';
import { createPayment, verifyPayment } from '../features/payment';
import { NexCodeIcon } from '../components/NexCodeLogo';

const plans = [
  {
    key: "free",
    name: "Free Developer",
    badge: "Starter",
    description: "Perfect for testing and lightweight web prototypes.",
    price: "₹0",
    period: "/month",
    credits: "100 AI credits",
    icon: RiFlashlightLine,
    features: [
      "100 AI credits monthly",
      "Autonomous code generation",
      "Monaco editor workspace",
      "Live HTML / CSS / JS preview",
      "React container preview",
      "Basic file tree management",
      "Standard community support",
    ],
    button: "Current Plan",
    current: true,
  },
  {
    key: "pro",
    name: "Pro Developer",
    badge: "Most Popular",
    description: "Designed for ambitious developers who ship continuously.",
    price: "₹299",
    period: "/month",
    credits: "500 AI credits",
    icon: IoSparkles,
    popular: true,
    features: [
      "500 AI credits monthly",
      "Everything in Free Developer",
      "Ultra-fast AI generation response",
      "Unlimited cloud workspaces",
      "DeepSeek & Claude agent routing",
      "Full terminal integration",
      "Priority customer assistance",
    ],
    button: "Upgrade to Pro",
  },
  {
    key: "team",
    name: "Team & Enterprise",
    badge: "Scale",
    description: "For collaborative engineering squads and startups.",
    price: "₹799",
    period: "/month",
    credits: "2,000 AI credits",
    icon: RiVipCrownLine,
    features: [
      "2,000 AI credits monthly",
      "Everything in Pro Developer",
      "Collaborative multi-user workspaces",
      "Shared project repositories",
      "Highest priority LLM compute limits",
      "Dedicated infrastructure tunnels",
      "24/7 VIP engineer support",
    ],
    button: "Upgrade to Team",
  },
];

function Plan() {
  const navigate = useNavigate();

  const handlePayment = async (plan) => {
    try {
      if (plan.key === "free" || plan.current) return;
      const data = await createPayment(plan.key);
      console.log(data);
      const options = {
        key: data.key_id,
        amount: data.order.amount,
        currency: data.order.currency || "INR",
        name: "NexCode",
        description: `Plan ${plan.name}`,
        order_id: data.order.id,
        handler: async (response) => {
          const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = response;
          const verified = await verifyPayment({ 
            razorpay_order_id, 
            razorpay_payment_id, 
            razorpay_signature 
          });
          console.log(verified);
        },
        theme: {
          color: "#4f46e5",
        },
      };
      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error("Payment initiation error:", error);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#fafafc] px-4 py-8 font-sans text-slate-900 transition-colors duration-300 dark:bg-[#07070c] dark:text-white sm:px-6 lg:px-8">
      {/* Background ambient lighting */}
      <div className="pointer-events-none fixed left-1/2 top-0 h-[550px] w-[800px] -translate-x-1/2 rounded-full bg-indigo-500/[0.07] blur-[150px] dark:bg-indigo-500/[0.12]" />
      <div className="pointer-events-none fixed right-10 top-1/4 h-[350px] w-[350px] rounded-full bg-purple-500/[0.04] blur-[130px] dark:bg-purple-500/[0.08]" />

      <div className="relative mx-auto max-w-6xl">
        {/* Top Navigation */}
        <div className="mb-10 flex items-center justify-between">
          <motion.button
            whileHover={{ x: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2 text-[13px] font-semibold text-slate-700 shadow-2xs backdrop-blur-md transition-colors hover:bg-slate-100 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.08] cursor-pointer"
          >
            <FiArrowLeft className="text-[15px]" />
            <span>Back to Dashboard</span>
          </motion.button>

          <div className="flex items-center gap-2">
            <NexCodeIcon size="sm" />
            <span className="text-[14px] font-bold tracking-tight text-slate-900 dark:text-white">
              NexCode Pricing
            </span>
          </div>
        </div>

        {/* Hero Section */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-50/80 px-3.5 py-1 text-[11.5px] font-semibold text-indigo-600 backdrop-blur-md dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-300">
            <IoSparkles className="text-xs" />
            <span>Transparent, Developer-Friendly Pricing</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            Build Without Limits.{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-purple-300 dark:to-pink-400">
              Ship 10x Faster.
            </span>
          </h1>

          <p className="mt-4 text-[14.5px] leading-relaxed text-slate-500 dark:text-slate-400">
            Scale your autonomous coding workspace with high-throughput AI agents, 
            expanded credit limits, and zero compute delays.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan, index) => {
            const Icon = plan.icon;
            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                whileHover={{ y: -5 }}
                className={`relative flex flex-col justify-between rounded-3xl border p-6 sm:p-7 backdrop-blur-xl transition-all duration-300 ${
                  plan.popular
                    ? "border-indigo-500/50 bg-gradient-to-b from-white via-indigo-50/20 to-white shadow-2xl shadow-indigo-500/10 dark:border-indigo-400/40 dark:from-[#11111d] dark:via-[#0e0e1a] dark:to-[#090910] dark:shadow-indigo-900/20"
                    : "border-slate-200/80 bg-white/70 shadow-sm hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#0c0c14]/70 dark:hover:border-white/[0.15]"
                }`}
              >
                {/* Popular Pill Badge */}
                {plan.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white shadow-md shadow-indigo-500/30">
                    {plan.badge}
                  </div>
                )}

                <div>
                  {/* Icon & Plan Title */}
                  <div className="mb-4 flex items-center justify-between">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                      plan.popular 
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" 
                        : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-white"
                    }`}>
                      <Icon className="text-xl" />
                    </div>

                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/[0.06] dark:text-slate-400">
                      {plan.badge}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {plan.name}
                  </h2>
                  <p className="mt-1 min-h-[38px] text-[12.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {plan.description}
                  </p>

                  {/* Price Tag */}
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      {plan.price}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      {plan.period}
                    </span>
                  </div>

                  {/* AI Credits Highlight Card */}
                  <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-indigo-200/60 bg-indigo-50/60 px-3.5 py-2.5 text-[12px] font-semibold text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                    <FiZap className="text-[15px] text-indigo-600 dark:text-indigo-400" />
                    <span>{plan.credits} included</span>
                  </div>

                  {/* Action Button */}
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handlePayment(plan)}
                    className={`mt-6 w-full rounded-xl py-3 text-[13px] font-bold transition-all cursor-pointer ${
                      plan.current
                        ? "cursor-default bg-slate-100 text-slate-400 dark:bg-white/[0.06] dark:text-slate-500"
                        : plan.popular
                        ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-purple-500 hover:shadow-indigo-600/40"
                        : "bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                    }`}
                  >
                    {plan.button}
                  </motion.button>

                  {/* Included Features List */}
                  <div className="mt-7 border-t border-slate-200/80 pt-5 dark:border-white/[0.07]">
                    <p className="mb-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      What's Included
                    </p>
                    <ul className="space-y-3">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5 text-[12.5px] text-slate-600 dark:text-slate-300">
                          <div className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                            <FiCheck className="text-[11px]" />
                          </div>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Security & Guarantees Footer Banner */}
        <div className="mt-14 grid grid-cols-1 gap-4 rounded-3xl border border-slate-200/80 bg-white/70 p-6 text-center backdrop-blur-md dark:border-white/[0.06] dark:bg-white/[0.02] sm:grid-cols-3">
          <div className="flex flex-col items-center gap-1.5 p-2">
            <FiShield className="text-[20px] text-indigo-500" />
            <h4 className="text-[13px] font-bold text-slate-900 dark:text-white">Bank-Grade Encryption</h4>
            <p className="text-[11.5px] text-slate-400">Payments secured via 256-bit Razorpay API</p>
          </div>

          <div className="flex flex-col items-center gap-1.5 p-2">
            <RiShieldCheckLine className="text-[20px] text-purple-500" />
            <h4 className="text-[13px] font-bold text-slate-900 dark:text-white">Instant Credit Allocation</h4>
            <p className="text-[11.5px] text-slate-400">Tokens added immediately to your workspace</p>
          </div>

          <div className="flex flex-col items-center gap-1.5 p-2">
            <FiHelpCircle className="text-[20px] text-pink-500" />
            <h4 className="text-[13px] font-bold text-slate-900 dark:text-white">Monthly Renewal</h4>
            <p className="text-[11.5px] text-slate-400">No hidden fees, upgrade or switch anytime</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Plan;
