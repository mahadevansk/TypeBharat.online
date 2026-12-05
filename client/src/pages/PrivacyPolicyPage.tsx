import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useDocumentMetadata, useTranslation } from '@shared/i18n';

export default function PrivacyPolicyPage() {
  const { t } = useTranslation();
  useDocumentMetadata(t('meta.privacyTitle'), t('meta.privacyDesc'));

  return (
    <div className="w-full max-w-5xl mx-auto py-4 sm:py-8 space-y-6">
      <div className="card p-6 sm:p-10 space-y-8">
        <header className="space-y-3 border-b pb-6" style={{ borderColor: 'var(--border-default)' }}>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--brand-primary)' }}>
            <ShieldCheck size={16} />
            <span>TypeBharat · typebharat.online</span>
          </div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Privacy Policy
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Effective Date: November 30, 2026
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            TypeBharat (<strong>typebharat.online</strong>) is an Indian language typing practice application.
            This Privacy Policy explains what information is collected when you use the site, how it is stored,
            and the choices you have.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            1. Information We Collect
          </h2>
          <div className="space-y-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            <div>
              <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                a) Account &amp; Authentication Data (Optional)
              </h3>
              <p>
                You can practice without creating an account. If you choose to sign up or sign in, we use{' '}
                <strong>Firebase Authentication</strong> (Google) and collect:
              </p>
              <ul className="list-disc pl-5 mt-1 space-y-1">
                <li>Your email address and authentication user ID (UID).</li>
                <li>Your display name (if provided during sign-up or via Google Sign-In).</li>
                <li>If you use <strong>Continue with Google</strong>, basic profile details authorized by Google Sign-In (email, display name, and Firebase UID).</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                b) Typing Practice &amp; Session Data
              </h3>
              <p>
                When you complete a lesson, tutorial, or speed test, the app records:
              </p>
              <ul className="list-disc pl-5 mt-1 space-y-1">
                <li>Typing speed (WPM) and accuracy percentage.</li>
                <li>Session duration (in seconds), practice mode (tutorial, lesson, or speed test), and selected typing language (such as Tamil, Hindi, or Kannada).</li>
                <li>Practiced text snippet (up to 5,000 characters) and session timestamp.</li>
                <li>For signed-in users, profile summary metrics (total sessions, best WPM, and average WPM).</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                c) Guest / Anonymous Identifier
              </h3>
              <p>
                If you are not signed in, the browser generates a random anonymous ID (for example,{' '}
                <code>anon_...</code>) stored in <code>localStorage</code> so your guest sessions can be grouped on your Dashboard.
              </p>
            </div>

            <div>
              <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                d) Local Browser Storage (Preferences &amp; Offline Backup)
              </h3>
              <p>
                We store the following locally in your browser&apos;s <code>localStorage</code> so the app works reliably offline and remembers your settings:
              </p>
              <ul className="list-disc pl-5 mt-1 space-y-1">
                <li>Recent typing session backups (up to 50 sessions).</li>
                <li>Curriculum/lesson completion progress and Kids Mode progress.</li>
                <li>UI preferences: light/dark theme, interface language, typing language, keyboard sound settings, and virtual keyboard/hand-guidance options.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="space-y-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            2. How We Use &amp; Store Your Data
          </h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>To authenticate your account and sync your typing history across sessions.</li>
            <li>To display your typing speed, accuracy, and lesson progress on your Dashboard.</li>
            <li>To remember your keyboard layout, language, sound, and theme preferences.</li>
          </ul>
          <p className="pt-1">
            Cloud authentication and session records are processed and stored using{' '}
            <strong>Google Firebase</strong> (Firebase Authentication and Cloud Firestore). The static site is hosted on{' '}
            <strong>Netlify</strong>, which may record standard server/network access logs (such as IP address and request metadata) as part of web hosting.
          </p>
          <p>
            We do <strong>not</strong> sell, rent, or trade your personal information, and we do not use third-party advertising trackers.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            3. Kids Learning Mode
          </h2>
          <p>
            Kids Mode is designed for young learners and works completely without creating an account or submitting personal information. Kids Mode progress and sound settings are stored locally in the browser&apos;s <code>localStorage</code>.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            4. Your Choices &amp; Data Deletion
          </h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Use as a Guest:</strong> You can use all typing lessons, Kids Mode, and speed tests without signing in.
            </li>
            <li>
              <strong>Clear Local Data:</strong> You can clear all locally stored sessions, progress, and preferences at any time via your browser&apos;s site data settings for <code>typebharat.online</code>.
            </li>
            <li>
              <strong>Account &amp; Cloud Data Removal:</strong> If you are signed in, you can permanently delete your account and all associated data from your{' '}
              <Link to="/profile" className="font-medium hover:underline" style={{ color: 'var(--brand-primary)' }}>Profile</Link> page.
              For any other data requests, contact us via the{' '}
              <a href="https://github.com/mahadevansk/TypeBharat.online" target="_blank" rel="noopener noreferrer" className="font-medium hover:underline" style={{ color: 'var(--brand-primary)' }}>project repository</a>.
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            5. Changes to This Policy
          </h2>
          <p>
            We may update this Privacy Policy as features evolve. Any updates will be posted on this page with a revised effective date.
          </p>
        </section>

        <div className="pt-4 border-t flex items-center justify-between text-sm" style={{ borderColor: 'var(--border-default)' }}>
          <Link to="/" className="font-medium hover:underline" style={{ color: 'var(--brand-primary)' }}>
            ← {t('notFound.goHome')}
          </Link>
          <Link to="/dashboard" className="hover:underline" style={{ color: 'var(--text-muted)' }}>
            {t('footer.dashboard')}
          </Link>
        </div>
      </div>
    </div>
  );
}
