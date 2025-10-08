// src/components/PasswordGenerator.tsx
import { useState } from 'react';

export default function PasswordGenerator() {
  const [password, setPassword] = useState('');
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(false);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(true);
  const [copied, setCopied] = useState(false);

  const generatePassword = () => {
    const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
    const numberChars = '0123456789';
    const symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    const ambiguousChars = 'iIl1oO0';

    let availableChars = '';
    if (includeUppercase) availableChars += uppercaseChars;
    if (includeLowercase) availableChars += lowercaseChars;
    if (includeNumbers) availableChars += numberChars;
    if (includeSymbols) availableChars += symbolChars;

    if (excludeAmbiguous) {
      availableChars = availableChars
        .split('')
        .filter(char => !ambiguousChars.includes(char))
        .join('');
    }

    if (availableChars.length === 0) {
      setPassword('Select at least one option!');
      return;
    }

    let generated = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * availableChars.length);
      generated += availableChars[randomIndex];
    }
    setPassword(generated);
    setCopied(false);
  };

  const handleCopy = () => {
    if (!password) return;
    navigator.clipboard.writeText(password).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="p-6 bg-gray-800 rounded-lg">
      <h2 className="text-xl font-bold text-white mb-4">Password Generator</h2>
      
      {/* Display */}
      <div className="flex mb-4">
        <input
          type="text"
          value={password}
          readOnly
          placeholder="Click generate to create a password"
          className="w-full px-3 py-2 text-white font-mono bg-gray-900 border border-gray-700 rounded-l-md"
        />
        <button onClick={handleCopy} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-r-md hover:bg-indigo-700 whitespace-nowrap">
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      {/* Settings */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label htmlFor="length" className="text-gray-300">Password Length</label>
          <span className="text-lg font-bold text-indigo-400">{length}</span>
        </div>
        <input
          id="length"
          type="range"
          min="8"
          max="32"
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center"><input type="checkbox" id="uppercase" checked={includeUppercase} onChange={() => setIncludeUppercase(!includeUppercase)} className="w-4 h-4 mr-2" /><label htmlFor="uppercase">Uppercase (A-Z)</label></div>
          <div className="flex items-center"><input type="checkbox" id="lowercase" checked={includeLowercase} onChange={() => setIncludeLowercase(!includeLowercase)} className="w-4 h-4 mr-2" /><label htmlFor="lowercase">Lowercase (a-z)</label></div>
          <div className="flex items-center"><input type="checkbox" id="numbers" checked={includeNumbers} onChange={() => setIncludeNumbers(!includeNumbers)} className="w-4 h-4 mr-2" /><label htmlFor="numbers">Numbers (0-9)</label></div>
          <div className="flex items-center"><input type="checkbox" id="symbols" checked={includeSymbols} onChange={() => setIncludeSymbols(!includeSymbols)} className="w-4 h-4 mr-2" /><label htmlFor="symbols">Symbols (!@#$)</label></div>
        </div>

        <div className="pt-2 border-t border-gray-700">
          <div className="flex items-center">
            <input type="checkbox" id="ambiguous" checked={excludeAmbiguous} onChange={() => setExcludeAmbiguous(!excludeAmbiguous)} className="w-4 h-4 mr-2" />
            <label htmlFor="ambiguous">Exclude Ambiguous Characters</label>
          </div>
        </div>

      </div>

      <button onClick={generatePassword} className="w-full mt-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors">
        Generate Password
      </button>
    </div>
  );
}