// src/components/VaultListItem.tsx
import { useState } from 'react';

// This defines the shape of the data this component expects
interface VaultItem {
  _id: string;
  title: string;
  username: string;
  password?: string;
}

interface VaultListItemProps {
  item: VaultItem;
  onEdit: (item: VaultItem) => void;
  onDelete: (itemId: string) => void;
}

export default function VaultListItem({ item, onEdit, onDelete }: VaultListItemProps) {
  const [copyText, setCopyText] = useState('');

  const handleCopy = (text: string, type: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopyText(`Copied ${type}!`);
      // Set a timer to give feedback
      const feedbackTimer = setTimeout(() => {
        setCopyText('');
      }, 2000);

      // Set the main timer to clear the clipboard
      const clearTimer = setTimeout(() => {
        // Overwriting the clipboard with a space is a common practice
        navigator.clipboard.writeText(' ');
      }, 15000); // 15 seconds

      return () => {
        clearTimeout(feedbackTimer);
        clearTimeout(clearTimer);
      }
    });
  };

  return (
    <div className="p-4 bg-gray-700 rounded-md">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-bold text-lg">{item.title}</h3>
          <p className="text-sm text-gray-400">{item.username}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => onEdit(item)} className="px-3 py-1 text-sm bg-blue-600 rounded hover:bg-blue-700">Edit</button>
          <button onClick={() => onDelete(item._id)} className="px-3 py-1 text-sm bg-red-600 rounded hover:bg-red-700">Delete</button>
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-600 flex justify-between items-center">
        <span className="text-xs font-mono text-green-400 h-4">{copyText}</span>
        <div className="flex gap-2">
          <button onClick={() => handleCopy(item.username, 'Username')} className="px-3 py-1 text-xs bg-gray-600 rounded hover:bg-gray-500">Copy User</button>
          <button onClick={() => handleCopy(item.password!, 'Password')} className="px-3 py-1 text-xs bg-gray-600 rounded hover:bg-gray-500">Copy Pass</button>
        </div>
      </div>
    </div>
  );
}