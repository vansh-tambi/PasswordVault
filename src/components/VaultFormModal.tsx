// src/components/VaultFormModal.tsx
import { useState, useEffect, FormEvent } from 'react';

// Define the shape of a vault item for the form
export interface VaultItemData {
  _id?: string;
  title: string;
  username: string;
  password?: string; // Password is for input, not always stored as plaintext
  url: string;
  notes: string;
}

interface VaultFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (item: VaultItemData) => void;
  initialData?: VaultItemData | null;
}

export default function VaultFormModal({ isOpen, onClose, onSubmit, initialData }: VaultFormModalProps) {
  const [itemData, setItemData] = useState<VaultItemData>({
    title: '', username: '', password: '', url: '', notes: ''
  });

  // When the modal opens for editing, populate the form with the existing data
  useEffect(() => {
    if (initialData) {
      setItemData({ ...initialData, password: '' }); // Clear password field for security
    } else {
      setItemData({ title: '', username: '', password: '', url: '', notes: '' });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(itemData);
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setItemData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6">{initialData ? 'Edit Item' : 'Add New Item'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <input name="title" value={itemData.title} onChange={handleInputChange} placeholder="Title (e.g., Google Account)" required className="w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded"/>
            <input name="username" value={itemData.username} onChange={handleInputChange} placeholder="Username or Email" required className="w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded"/>
            <input name="password" type="password" value={itemData.password} onChange={handleInputChange} placeholder="Password" required={!initialData} className="w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded"/>
            <input name="url" value={itemData.url} onChange={handleInputChange} placeholder="URL (e.g., https://google.com)" className="w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded"/>
            <textarea name="notes" value={itemData.notes} onChange={handleInputChange} placeholder="Notes" className="w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded" rows={3}></textarea>
          </div>
          <div className="flex justify-end gap-4 mt-8">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 rounded-md hover:bg-gray-700">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-indigo-600 rounded-md hover:bg-indigo-700">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}