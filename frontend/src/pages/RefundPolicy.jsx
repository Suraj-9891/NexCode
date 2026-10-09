import React from 'react';
import { Link } from 'react-router-dom';
import PublicLayout from '../components/PublicLayout';

function RefundPolicy() {
  const lastUpdated = 'October 2026';

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        {/* Header */}
        <div className="mb-12 border-b border-slate-200/80 dark:border-white/[0.08] pb-8">
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            Billing Policy
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-2 mb-3">
            Refund & Cancellation Policy
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Last Updated: {lastUpdated}
          </p>
        </div>

        {/* Content Body */}
        <div className="prose prose-slate dark:prose-invert max-w-none space-y-8 text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              1. Overview
            </h2>
            <p>
              At NexCode, we are committed to transparent and fair billing practices. This Refund & Cancellation Policy outlines the guidelines, terms, and eligibility criteria for refund requests and plan cancellations related to our Pro Developer tiers and AI credit packages.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              2. Free Developer Tier
            </h2>
            <p>
              NexCode offers a permanent Free Developer tier providing 100 AI credits monthly and full access to Monaco workspace editors, terminal access, and live previews. We strongly encourage all developers to thoroughly evaluate NexCode using the free starter tier prior to purchasing paid upgrades.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              3. Refund Eligibility Criteria
            </h2>
            <p>Refunds may be granted under the following specific circumstances:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-400">
              <li>
                <strong>Duplicate Charges:</strong> In the event of duplicate billing or technical errors occurring during checkout with our payment processor (Razorpay), duplicate charges will be reversed in full.
              </li>
              <li>
                <strong>Unutilized AI Credits:</strong> If you purchased a credit package or Pro tier within the last 7 calendar days and have utilized less than 10% of the purchased credits, you may request a full or prorated refund.
              </li>
              <li>
                <strong>Prolonged System Outage:</strong> If verified technical platform downtime prevents you from accessing your paid compute for a prolonged duration (&gt;48 continuous hours), compensation or credit adjustments will be provided.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              4. Non-Refundable Situations
            </h2>
            <p>Refunds will not be issued in cases where:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-400">
              <li>AI credits have already been expended on code generation requests.</li>
              <li>More than 7 calendar days have elapsed since the transaction date.</li>
              <li>Account termination has occurred due to violations of our Acceptable Use Policy (e.g. running prohibited scripts or abuse).</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              5. Cancellation Policy
            </h2>
            <p>
              You can cancel recurring subscriptions at any time through your account settings or by contacting support. Upon cancellation, you will retain access to your paid features and unused credits until the conclusion of your current billing period. No future automatic renewals will occur.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              6. How to Request a Refund
            </h2>
            <p>
              To initiate a refund request, submit a ticket via our <Link to="/contact" className="text-indigo-600 dark:text-indigo-400 hover:underline">Contact Us form</Link> or send an email to <span className="font-mono text-indigo-600 dark:text-indigo-400">support@nexcode.dev</span> including your registered email address and the Razorpay Payment ID. Valid refund requests are reviewed within 2 business days, and funds are returned to the original payment source within 5 to 7 business days.
            </p>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}

export default RefundPolicy;
