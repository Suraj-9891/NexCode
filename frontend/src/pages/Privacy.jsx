import React from 'react';
import { Link } from 'react-router-dom';
import PublicLayout from '../components/PublicLayout';

function Privacy() {
  const lastUpdated = 'October 2026';

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        {/* Header */}
        <div className="mb-12 border-b border-slate-200/80 dark:border-white/[0.08] pb-8">
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            Privacy & Trust
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-2 mb-3">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Last Updated: {lastUpdated}
          </p>
        </div>

        {/* Content Body */}
        <div className="prose prose-slate dark:prose-invert max-w-none space-y-8 text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              1. Introduction & Overview
            </h2>
            <p>
              At NexCode, we value developer privacy and data confidentiality. This Privacy Policy details the types of personal data and project telemetry we collect when you interact with our platform, how that information is utilized, and your choices regarding your personal records.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              2. Information We Collect
            </h2>
            <p>We collect only the essential data required to provide seamless cloud IDE functionality:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-400">
              <li>
                <strong>Account & Profile Information:</strong> When signing in with Google OAuth, we receive your name, email address, profile avatar URL, and unique Firebase UID.
              </li>
              <li>
                <strong>Project Code & Files:</strong> Code, directory structures, and configurations stored inside your workspaces in order to persist and render them for you.
              </li>
              <li>
                <strong>Session Telemetry:</strong> Ephemeral session tokens stored via secure HTTP cookies and Authorization headers to authenticate API calls to backend microservices.
              </li>
              <li>
                <strong>Transaction Data:</strong> If purchasing plans or AI credits via Razorpay, payment reference IDs and order identifiers are securely recorded (we never store raw credit card numbers or banking passwords).
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              3. How We Use Your Information
            </h2>
            <p>We process collected information strictly for:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-400">
              <li>Authenticating user sessions and isolating cloud workspaces.</li>
              <li>Processing AI code generation queries via secure model routing.</li>
              <li>Tracking AI usage credits and transaction statuses.</li>
              <li>Monitoring platform uptime, error rates, and security health.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              4. Third-Party Service Providers
            </h2>
            <p>
              To maintain high infrastructure standards, NexCode collaborates with trusted industry cloud providers:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-400">
              <li><strong>Google Firebase:</strong> Identity authentication and JWT issuance.</li>
              <li><strong>MongoDB Atlas:</strong> Encrypted database storage for user metadata and project documents.</li>
              <li><strong>Razorpay:</strong> PCI-DSS compliant payment processing for credit packs.</li>
              <li><strong>OpenRouter / AI Infrastructure:</strong> Encrypted routing of AI prompts for code assistance.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              5. Data Protection & Security
            </h2>
            <p>
              All communication between your browser and our cloud microservices occurs over encrypted HTTPS connections (TLS 1.3). Microservices communicate within private network perimeters, and sensitive authentication credentials are never exposed in client bundles.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              6. Your Rights & Data Deletion
            </h2>
            <p>
              You maintain full ownership of your records. You have the right to request deletion of your account, projects, and personal data at any time by contacting our privacy officer via our <Link to="/contact" className="text-indigo-600 dark:text-indigo-400 hover:underline">Contact Form</Link>.
            </p>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}

export default Privacy;
