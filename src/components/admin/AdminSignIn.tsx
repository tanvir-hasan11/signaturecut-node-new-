import React, { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { DEFAULT_LOGO_IMAGE } from '../../data/initialData';

export const AdminSignIn: React.FC = () => {
  const { signInStaffWithGoogle, firebaseUser, isFirebaseAdmin, signOutAdmin, setRoute, cms } =
    useSalon();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleStaffSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      await signInStaffWithGoogle();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Access denied. Only authorized Signature Cut staff accounts can sign in.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-gutter-md py-gutter-xl bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <div className="w-full max-w-md flex flex-col gap-gutter-lg">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-gutter-sm">
          <img
            src={cms.logoImage || DEFAULT_LOGO_IMAGE}
            alt="Signature Cut — Life Style Salon"
            className="h-16 sm:h-20 w-auto object-contain drop-shadow-sm"
          />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <Lock className="w-3.5 h-3.5 text-light-secondary dark:text-dark-secondary" />
            <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Authorized Staff Only
            </span>
          </div>
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Staff Login
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Restricted portal for authorized Signature Cut barbers, receptionists, and management.
          </p>
        </div>

        {/* Auth Card */}
        <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-xl flex flex-col gap-gutter-lg">
          {error && (
            <div className="rounded px-gutter-md py-2.5 bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-body text-body-sm">
              {error}
            </div>
          )}

          {firebaseUser && isFirebaseAdmin ? (
            <div className="flex flex-col gap-gutter-md">
              <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md min-w-0">
                <p className="font-title text-title-md truncate">
                  {firebaseUser.displayName ?? 'Verified Staff'}
                </p>
                <p className="font-mono text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant break-all">
                  {firebaseUser.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRoute('admin')}
                className="w-full min-h-[48px] px-gutter-lg py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90"
              >
                Open Staff Workspace
              </button>
              <button
                type="button"
                onClick={signOutAdmin}
                className="w-full min-h-[44px] px-gutter-lg py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
              >
                Switch account
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {firebaseUser && !isFirebaseAdmin && (
                <div className="rounded px-gutter-md py-2.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Signed-in session is not authorized as salon staff. Sign in with an authorized staff account.
                </div>
              )}
              <button
                type="button"
                disabled={loading}
                onClick={handleStaffSignIn}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-colors duration-state-change disabled:opacity-50"
              >
                <span className="font-label text-label-lg">
                  {loading ? 'Verifying staff access...' : 'Staff Sign In with Google'}
                </span>
              </button>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
                Unauthorized accounts are automatically blocked and signed out.
              </p>
            </div>
          )}

          <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <ShieldCheck className="w-4 h-4 text-light-success dark:text-dark-success shrink-0" />
              <span className="font-body text-body-sm">Protected Staff Verification</span>
            </div>
            <button
              type="button"
              onClick={() => setRoute('public')}
              className="min-h-[36px] font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:underline"
            >
              Back to Website
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
