import React from 'react';
import { Studio } from 'sanity';
import sanityConfig from '../sanity.config';
import { isSanityConfigured } from '../sanity/env';

const StudioPage: React.FC = () => {
  if (!isSanityConfigured()) {
    return (
      <div className="min-h-screen bg-[#121212] text-white flex items-center justify-center p-6 font-sans">
        <div className="max-w-lg w-full bg-[#1E1E1E] border border-gray-800 rounded-lg p-8 shadow-2xl">
          <p className="text-xs uppercase tracking-[0.25em] text-[#E1AD01] font-bold mb-2">
            Sanity Studio Setup Required
          </p>
          <h1 className="text-3xl font-display font-bold mb-4">
            Configure Sanity Project ID
          </h1>
          <p className="text-sm text-gray-300 leading-relaxed mb-4">
            To enable the administrator CMS at <code className="text-[#F4D03F]">/studio</code>,
            set <code className="text-[#F4D03F]">VITE_SANITY_PROJECT_ID</code> and{' '}
            <code className="text-[#F4D03F]">VITE_SANITY_DATASET</code> in your{' '}
            <code className="text-[#F4D03F]">.env.local</code> or hosting environment variables,
            then restart or redeploy the app.
          </p>
          <p className="text-xs text-gray-400 leading-relaxed mb-6">
            Access to Sanity Studio is controlled exclusively through Sanity project membership
            and authentication—no public registration or hardcoded passwords are used.
          </p>
          <a
            href="/"
            className="inline-block px-5 py-2.5 bg-[#E1AD01] text-black font-display font-bold uppercase tracking-wider text-sm hover:bg-[#F4D03F] transition-colors"
          >
            Back to Website
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 h-screen w-screen overflow-hidden bg-[#101112]">
      <Studio config={sanityConfig} />
    </div>
  );
};

export default StudioPage;
