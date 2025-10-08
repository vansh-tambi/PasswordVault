// src/pages/signup.tsx
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');

    const response = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      router.push('/login'); // Redirect to login after successful signup
    } else {
      setError(data.message || 'Something went wrong.');
    }
  }
  
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
      <form onSubmit={handleSubmit} className="p-8 bg-gray-800 rounded-lg shadow-lg w-full max-w-sm">
        <h1 className="mb-6 text-2xl font-bold text-center">Sign Up</h1>
        {error && <p className="mb-4 text-center text-red-400">{error}</p>}
        {/* Form inputs and button are same as login */}
        <div className="mb-4">
              <label htmlFor="email" className="block mb-1">Email</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-indigo-500"/>
        </div>
        <div className="mb-6">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-indigo-500"/>
        </div>
        <button type="submit" className="w-full py-2 font-bold text-white bg-indigo-600 rounded hover:bg-indigo-700 transition-colors">Sign Up</button>
        <p className="mt-4 text-sm text-center text-gray-400">Already have an account? <Link href="/login" className="text-indigo-400 hover:underline">Log in</Link></p>
      </form>
    </div>
  );
}