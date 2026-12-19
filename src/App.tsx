import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopBar, type AppView } from './components/TopBar';
import { PublicPortal } from './components/PublicPortal';
import { AuthAndPaymentCentre } from './components/AuthAndPaymentCentre';
import { StudentDashboard } from './components/StudentDashboard';
import { ExamSimulator } from './components/ExamSimulator';
import { AdminControlRoom } from './components/AdminControlRoom';
import { OfflineIndicator } from './components/PWAInstallButton';
import { auth, logOut, signInWithGoogle, signInWithMicrosoft } from './lib/firebase';
import {
  ensureStudentProfile,
  fetchStudentDashboardData,
  fetchStudentSeenData,
} from './services/firestoreService';
import {
  type BankQuestion,
  type EmailDispatchRecord,
  type EntitlementRecord,
  type PaymentRecord,
  type ProgrammeOrder,
  type StudentProfile,
  type TestAttemptRecord,
  type TestPaperRecord,
  type TestPassRecord,
  type TestResultRecord,
} from './types/upsc';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<AppView>('home');
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [entitlement, setEntitlement] = useState<EntitlementRecord | null>(null);
  const [testPasses, setTestPasses] = useState<TestPassRecord[]>([]);
  const [orders, setOrders] = useState<ProgrammeOrder[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [emails, setEmails] = useState<EmailDispatchRecord[]>([]);
  const [testPapers, setTestPapers] = useState<TestPaperRecord[]>([]);
  const [results, setResults] = useState<TestResultRecord[]>([]);
  const [attempts, setAttempts] = useState<TestAttemptRecord[]>([]);
  const [seenCount, setSeenCount] = useState(0);

  const [selectedPaperForPayment, setSelectedPaperForPayment] = useState<TestPaperRecord | null>(null);
  const [selectedResult, setSelectedResult] = useState<TestResultRecord | null>(null);
  const [activeExamSession, setActiveExamSession] = useState<{
    attempt: TestAttemptRecord;
    questions: BankQuestion[];
  } | null>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return 'light';
  });

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      const metaTheme = document.getElementById('meta-theme-color');
      if (metaTheme) {
        metaTheme.setAttribute('content', next === 'dark' ? '#020617' : '#f8fafc');
      }
      try {
        localStorage.setItem('sankalp-theme', next);
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  }, []);

  const loadStudentState = useCallback(async (firebaseUser: User) => {
    const profile = await ensureStudentProfile(firebaseUser);
    const [dash, seen] = await Promise.all([
      fetchStudentDashboardData(firebaseUser.uid),
      fetchStudentSeenData(firebaseUser.uid),
    ]);
    setStudent(dash.profile ?? profile);
    setEntitlement(dash.entitlement);
    setTestPasses(dash.testPasses);
    setOrders(dash.orders);
    setPayments(dash.payments);
    setEmails(dash.emails);
    setTestPapers(dash.testPapers);
    setResults(dash.results);
    setAttempts(dash.attempts);
    setSeenCount(seen.seenQuestionIds.size);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          await loadStudentState(nextUser);
        } catch (error) {
          console.error('Error hydrating student state:', error);
        }
      } else {
        setStudent(null);
        setEntitlement(null);
        setTestPasses([]);
        setOrders([]);
        setPayments([]);
        setEmails([]);
        setTestPapers([]);
        setResults([]);
        setAttempts([]);
        setSeenCount(0);
        setSelectedPaperForPayment(null);
        setActiveExamSession(null);
        setSelectedResult(null);
      }
    });
    return () => unsub();
  }, [loadStudentState]);

  const handleSignInGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Google sign-in was cancelled or blocked.',
      );
    }
  };

  const handleSignInMicrosoft = async () => {
    setAuthError(null);
    try {
      await signInWithMicrosoft();
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('operation-not-allowed') || msg.includes('auth/')) {
        setAuthError(
          'Microsoft OAuth provider requires enabling Microsoft in Firebase Console -> Authentication -> Sign-in method. You can sign in immediately with Google.',
        );
      } else {
        setAuthError(msg);
      }
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setActiveView('home');
  };

  const refreshData = async () => {
    if (user) {
      await loadStudentState(user);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4 transition-colors duration-200">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300 text-center">
          Initializing Sankalp UPSC 2027 Examination Portal...
        </p>
      </div>
    );
  }

  if (activeView === 'exam' && activeExamSession && student) {
    return (
      <ErrorBoundary>
        <div className="theme-transition overflow-x-clip">
          <ExamSimulator
            student={student}
            attempt={activeExamSession.attempt}
            questions={activeExamSession.questions}
            theme={theme}
            onToggleTheme={toggleTheme}
            onSubmitted={async (result) => {
              setActiveExamSession(null);
              await refreshData();
              setSelectedResult(result);
              setActiveView('dashboard');
            }}
            onExitToDashboard={() => {
              setActiveExamSession(null);
              setActiveView('dashboard');
            }}
          />
          <OfflineIndicator />
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="theme-transition min-h-dvh overflow-x-clip pb-[env(safe-area-inset-bottom)] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <TopBar
          activeView={activeView}
          onNavigate={setActiveView}
          user={user}
          onSignInClick={() => setActiveView('payment')}
          onSignOutClick={handleSignOut}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        {(activeView === 'home' || activeView === 'syllabus') && (
          <PublicPortal
            section={activeView}
            onNavigate={setActiveView}
            isSignedIn={Boolean(user)}
            hasActivePass={testPasses.some((p) => p.status === 'active') || attempts.some((a) => a.status === 'in_progress')}
          />
        )}

        {activeView === 'payment' && (
          <AuthAndPaymentCentre
            student={student}
            testPapers={testPapers}
            testPasses={testPasses}
            selectedPaper={selectedPaperForPayment}
            onSelectPaper={setSelectedPaperForPayment}
            orders={orders}
            payments={payments}
            emails={emails}
            onSignInGoogle={handleSignInGoogle}
            onSignInMicrosoft={handleSignInMicrosoft}
            authError={authError}
            onRefresh={refreshData}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'dashboard' && (
          <StudentDashboard
            student={student}
            entitlement={entitlement}
            testPasses={testPasses}
            testPapers={testPapers}
            results={results}
            attempts={attempts}
            seenCount={seenCount}
            selectedResult={selectedResult}
            onSelectResult={setSelectedResult}
            onPayForPaper={(paper) => {
              setSelectedPaperForPayment(paper);
              setActiveView('payment');
            }}
            onLaunchExam={({ attempt, questions }) => {
              setActiveExamSession({ attempt, questions });
              setActiveView('exam');
            }}
            onRefresh={refreshData}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'admin' && (
          <AdminControlRoom user={user} onCatalogUpdated={refreshData} />
        )}
        <OfflineIndicator />
      </div>
    </ErrorBoundary>
  );
}
