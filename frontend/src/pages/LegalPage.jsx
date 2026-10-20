import React, { useState } from 'react';
import { Shield, FileText } from 'lucide-react';

const PRIVACY = [
  { title: 'Information We Collect', body: 'We collect only the information you voluntarily provide when registering — your name and email address. We also collect anonymized usage data (such as which features are used most) to improve the platform. We do not sell your data to anyone.' },
  { title: 'How We Use Your Information', body: 'Your information is used exclusively to provide and improve the Flownotic service, to send essential product updates or account notifications, and to respond to your support requests.' },
  { title: 'Data Storage & Security', body: 'All data is stored on secured servers with encryption at rest and in transit. We apply industry-standard security practices. While no system is 100% secure, we take every reasonable precaution to protect your information.' },
  { title: 'Third Party Services', body: 'Flownotic does not share personal data with third-party advertisers. We may use essential service providers (such as cloud hosting) to operate the platform. These providers are bound by data protection obligations.' },
  { title: 'Your Rights', body: 'You may request to view, update, or permanently delete your data at any time by contacting us at support@flownotic.io. Deletion requests are processed within 30 days.' },
  { title: 'Changes to This Policy', body: 'If we make material changes to this Privacy Policy, we will notify users via email or an in-app notice at least 7 days before the change takes effect.' },
];

const TERMS = [
  { title: 'Acceptance of Terms', body: 'By accessing or using Flownotic, you agree to be bound by these Terms of Service. If you do not agree, please do not use the platform.' },
  { title: 'Eligibility', body: 'You must be at least 13 years of age to use Flownotic. By using the platform, you confirm that you are of eligible age or that a parent or guardian has consented on your behalf.' },
  { title: 'User Accounts', body: 'You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. Please notify us immediately of any unauthorized access.' },
  { title: 'Acceptable Use', body: 'You agree not to use Flownotic for any unlawful purposes, to distribute malware or spam, to attempt to gain unauthorized access to any part of the service, or to impersonate any other user or entity.' },
  { title: 'Intellectual Property', body: 'All content, design, code, and trademarks on the Flownotic platform are the property of Flownotic Inc. unless otherwise stated. You may not reproduce or redistribute any part without express written permission.' },
  { title: 'Limitation of Liability', body: 'Flownotic is provided "as is" without warranties of any kind. To the maximum extent permitted by law, we are not liable for any indirect, incidental, or consequential damages arising from your use of the platform.' },
  { title: 'Modifications to the Service', body: 'We reserve the right to modify, suspend, or discontinue any part of the platform at any time with or without notice. We are not liable to you or any third party for any such modification.' },
  { title: 'Governing Law', body: 'These Terms are governed by the laws of India. Any disputes will be subject to the exclusive jurisdiction of courts located in India.' },
];

export default function LegalPage({ isDarkMode, defaultTab = 'privacy' }) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const headingColor = isDarkMode ? 'text-white' : 'text-[#27187E]';
  const textColor = isDarkMode ? 'text-slate-400' : 'text-slate-600';
  const cardBg = isDarkMode ? 'bg-slate-900/40 border-white/5' : 'bg-white/80 border-[#27187E]/10';
  const items = activeTab === 'privacy' ? PRIVACY : TERMS;

  return (
    <section className="pt-36 pb-32 px-6 relative bg-transparent min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <div className={`font-black text-[10px] uppercase tracking-[0.4em] mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>Legal</div>
          <h1 className={`text-5xl md:text-6xl font-black mb-4 tracking-tighter ${headingColor}`}>
            Transparent & honest.
          </h1>
          <p className={`font-medium max-w-lg mx-auto ${textColor}`}>We believe in being completely clear about how we operate and what we expect from our users.</p>
        </div>

        {/* Tabs */}
        <div className={`flex gap-2 p-1.5 rounded-2xl mb-12 w-fit mx-auto ${isDarkMode ? 'bg-slate-900/60 border border-white/5' : 'bg-[#27187E]/5 border border-[#27187E]/10'}`}>
          {[
            { key: 'privacy', label: 'Privacy Policy', icon: <Shield size={15} /> },
            { key: 'terms', label: 'Terms of Service', icon: <FileText size={15} /> },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                activeTab === tab.key
                  ? (isDarkMode ? 'bg-indigo-600 text-white shadow-lg' : 'bg-[#27187E] text-white shadow-lg')
                  : (isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-[#27187E]')
              }`}>
              {tab.icon}{tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-6">
          {items.map((item, i) => (
            <div key={i} className={`p-8 rounded-[1.5rem] border ${cardBg}`}>
              <h3 className={`text-lg font-black mb-3 tracking-tight ${headingColor}`}>{i + 1}. {item.title}</h3>
              <p className={`text-sm font-medium leading-relaxed ${textColor}`}>{item.body}</p>
            </div>
          ))}
        </div>

        <p className={`text-center text-xs font-bold mt-16 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
          Last updated: March 2026 · Questions? Contact us at support@flownotic.io
        </p>
      </div>
    </section>
  );
}
