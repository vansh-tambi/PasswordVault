// src/pages/index.tsx
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';

export default function HomePage() {
  const { data: session, status } = useSession();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-900 text-white">
      <h1 className="text-5xl font-bold mb-4">Password Vault</h1>
      <p className="text-lg text-gray-400 mb-8">Your secure and simple password manager.</p>

      {status === 'loading' && <p>Loading...</p>}

      {status === 'authenticated' && (
        <div className="text-center">
          <p className="mb-4">Welcome, {session.user?.email}!</p>
          <Link href="/dashboard" className="px-6 py-2 bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors mr-4">
              Go to Dashboard
          </Link>
          <button onClick={() => signOut()} className="px-6 py-2 bg-gray-600 rounded-md hover:bg-gray-700 transition-colors">
            Sign Out
          </button>
        </div>
      )}

      {status === 'unauthenticated' && (
        <div className="flex gap-4">
          <Link href="/login" className="px-6 py-2 bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors">
            Login
          </Link>
          <Link href="/signup" className="px-6 py-2 bg-gray-600 rounded-md hover:bg-gray-700 transition-colors">
            Sign Up
          </Link>
        </div>
      )}
    </main>
  );
}