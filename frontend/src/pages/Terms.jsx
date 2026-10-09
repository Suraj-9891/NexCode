import React from 'react';
import { Link } from 'react-router-dom';
import PublicLayout from '../components/PublicLayout';

function Terms() {
  const lastUpdated = 'October 2026';

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        {/* Header */}
        <div className="mb-12 border-b border-slate-200/80 dark:border-white/[0.08] pb-8">
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            Legal Terms
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-2 mb-3">
            Terms & Conditions
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Last Updated: {lastUpdated}
          </p>
        </div>

        {/* Content Body */}
        <div className="prose prose-slate dark:prose-invert max-w-none space-y-8 text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing, browsing, or utilizing the NexCode platform ("NexCode", "we", "our", or "the Service"), you agree to be legally bound by these Terms and Conditions. If you do not agree with any part of these terms, you must discontinue using our services immediately.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              2. User Accounts & Google Authentication
            </h2>
            <p>
              To access personalized workspaces, file storage, terminal execution, and AI generation features, you must authenticate using a supported OAuth provider (Google Account). You are solely responsible for maintaining the confidentiality of your authentication credentials and for all activities conducted under your account.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              3. Acceptable Use Policy
            </h2>
            <p>
              NexCode provides interactive cloud containers and web terminals designed exclusively for lawful software development, testing, and learning. You agree NOT to use NexCode to:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-400">
              <li>Mine cryptocurrencies or execute unauthorized distributed computing workloads.</li>
              <li>Host, transmit, or execute malicious software, viruses, port scanners, or DDoS attacks.</li>
              <li>Attempt to break out of sandboxed containers or gain unauthorized access to underlying infrastructure.</li>
              <li>Violate any applicable local, national, or international laws or regulations.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              4. Code Ownership & Intellectual Property
            </h2>
            <p>
              <strong>You retain 100% ownership of all source code, projects, and assets</strong> you create or upload to NexCode. NexCode claims zero ownership or copyright over code generated in your private workspaces. You grant NexCode only the limited operational license necessary to host, store, execute, and display your code to you within the workspace editor.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              5. AI Features & Generation Usage
            </h2>
            <p>
              AI-assisted code generation (powered by integrated models such as DeepSeek and Claude) is provided as an advisory programming aid. While we strive for high accuracy, automated suggestions may occasionally contain bugs, security oversights, or outdated syntax. Developers are solely responsible for reviewing and testing all AI-generated code before production deployment.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              6. Paid Plans & Billing
            </h2>
            <p>
              Paid upgrades and AI credit packs are processed securely via authorized payment gateways (Razorpay). Prices and subscription structures are clearly outlined on our <Link to="/plan" className="text-indigo-600 dark:text-indigo-400 hover:underline">Pricing Plans page</Link>. Billing cycles, cancellations, and refunds are subject to our dedicated <Link to="/refund" className="text-indigo-600 dark:text-indigo-400 hover:underline">Refund & Cancellation Policy</Link>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              7. Service Modifications & Availability
            </h2>
            <p>
              We continually update and refine NexCode to provide optimal performance. While we target 99.9% availability, we do not guarantee uninterrupted service and reserve the right to temporarily suspend services for essential system maintenance or upgrades.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              8. Contact & Legal Notices
            </h2>
            <p>
              For legal inquiries regarding these terms, please contact our support desk through our <Link to="/contact" className="text-indigo-600 dark:text-indigo-400 hover:underline">Contact Us page</Link> or email <span className="font-mono text-indigo-600 dark:text-indigo-400">support@nexcode.dev</span>.
            </p>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}

export default Terms;
