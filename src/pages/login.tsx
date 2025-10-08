// src/pages/login.tsx
import { useState, FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    const result = await signIn('credentials', {
      redirect: false,
      email,
      password,
    });

    if (result?.ok) {
      router.replace('/dashboard');
    } else {
      setError(result?.error || 'Login failed!');
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
      <form onSubmit={handleSubmit} className="p-8 bg-gray-800 rounded-lg shadow-lg w-full max-w-sm">
        <h1 className="mb-6 text-2xl font-bold text-center">Login</h1>
        {error && <p className="mb-4 text-center text-red-400">{error}</p>}
        {/* Form inputs and button are same as before */}
        <div className="mb-4">
              <label htmlFor="email" className="block mb-1">Email</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-indigo-500"/>
        </div>
        <div className="mb-6">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-indigo-500"/>
        </div>
        <button type="submit" className="w-full py-2 font-bold text-white bg-indigo-600 rounded hover:bg-indigo-700 transition-colors">Log In</button>
        <p className="mt-4 text-sm text-center text-gray-400">No account? <Link href="/signup" className="text-indigo-400 hover:underline">Sign up</Link></p>
      </form>
    </div>
  );
}