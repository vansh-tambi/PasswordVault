// src/pages/dashboard.tsx
import { getSession, signOut } from 'next-auth/react';
import type { GetServerSidePropsContext, InferGetServerSidePropsType } from 'next';
import { useState, useEffect } from 'react';
import { encrypt, decrypt } from '@/lib/crypto';
import PasswordGenerator from '@/components/PasswordGenerator';
import VaultFormModal, { VaultItemData } from '@/components/VaultFormModal';
import VaultListItem from '@/components/VaultListItem';

const CHECK_PHRASE = '__vault_check__'; // A known phrase to verify decryption

interface APIVaultItem {
  _id: string; title: string; username: string; encryptedPassword?: string;
  password?: string; url?: string; notes?: string;
}

export default function DashboardPage({ user }: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const [masterPassword, setMasterPassword] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [vaultItems, setVaultItems] = useState<APIVaultItem[]>([]);
  const [decryptedItems, setDecryptedItems] = useState<APIVaultItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<APIVaultItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchVaultItems = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/vault');
      if (response.ok) {
        const { data } = await response.json();
        setVaultItems(data);
      }
    } catch (error) { console.error("Failed to fetch vault items:", error); } 
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchVaultItems(); }, []);

  useEffect(() => {
    if (isUnlocked && masterPassword) {
      const decrypted = vaultItems.map(item => ({
        ...item,
        password: decrypt(item.encryptedPassword!, masterPassword)
      }));
      setDecryptedItems(decrypted);
    }
  }, [isUnlocked, masterPassword, vaultItems]);

  const handleUnlock = async () => {
    if (!masterPassword) return alert("Please enter your master password.");
    try {
      const res = await fetch('/api/user/check');
      const { passwordCheck } = await res.json();

      // If there's no check phrase, it means the user has no items yet.
      // We can let them in to add their first item.
      if (!passwordCheck) {
        setIsUnlocked(true);
        return;
      }
      
      // Try to decrypt the check phrase. If it matches, the password is correct.
      if (decrypt(passwordCheck, masterPassword) === CHECK_PHRASE) {
        setIsUnlocked(true);
      } else {
        alert("Incorrect master password!");
        setMasterPassword('');
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred during unlock.");
    }
  };

  const handleFormSubmit = async (itemData: VaultItemData) => {
    if (!masterPassword) return alert("Master password is not set.");
    let payload: any = {
      ...itemData,
      encryptedPassword: encrypt(itemData.password!, masterPassword),
    };
    delete payload.password;

    // If this is the user's FIRST ever item, create and add the check phrase.
    if (vaultItems.length === 0) {
      payload.passwordCheck = encrypt(CHECK_PHRASE, masterPassword);
    }

    const url = editingItem ? `/api/vault/${editingItem._id}` : '/api/vault';
    const method = editingItem ? 'PUT' : 'POST';
    try {
      const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (response.ok) {
        fetchVaultItems();
        setIsModalOpen(false);
        setEditingItem(null);
      } else throw new Error('Failed to save item.');
    } catch (error) {
      console.error(error);
      alert("Error saving item.");
    }
  };
  
  const handleDelete = async (itemId: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      try {
        const response = await fetch(`/api/vault/${itemId}`, { method: 'DELETE' });
        if (response.ok) fetchVaultItems();
        else throw new Error('Failed to delete item.');
      } catch (error) { console.error(error); alert("Error deleting item."); }
    }
  };

  const openAddItemModal = () => { setEditingItem(null); setIsModalOpen(true); };
  const openEditItemModal = (item: APIVaultItem) => { setEditingItem(item); setIsModalOpen(true); };
  
  const filteredItems = decryptedItems.filter(item =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header remains the same */}
      <header className="bg-gray-800 shadow-md">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold">Secure Vault</h1>
          <div className="flex items-center">
            <span className="text-gray-300 mr-4 hidden sm:block">{user.email}</span>
            <button onClick={() => signOut({ callbackUrl: '/' })} className="px-4 py-2 bg-indigo-600 rounded-md hover:bg-indigo-700">Sign Out</button>
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section><PasswordGenerator /></section>
          {/* The vault section's JSX remains the same */}
          <section className="bg-gray-800 p-6 rounded-lg flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Your Vault</h2>
              <button onClick={openAddItemModal} disabled={!isUnlocked} className="px-4 py-2 bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-500 disabled:cursor-not-allowed whitespace-nowrap">Add New Item</button>
            </div>
            {!isUnlocked ? (
              <div className="flex gap-2">
                <input type="password" value={masterPassword} onChange={(e) => setMasterPassword(e.target.value)} placeholder="Enter your master password to unlock" className="w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded" onKeyDown={(e) => e.key === 'Enter' && handleUnlock()} />
                <button onClick={handleUnlock} className="px-4 py-2 bg-green-600 rounded-md hover:bg-green-700">Unlock</button>
              </div>
            ) : (
              <>
                <input type="text" placeholder="Search by title or username..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded mb-4" />
                {isLoading ? <p>Loading vault items...</p> : (
                  <div className="space-y-4 overflow-y-auto flex-grow">
                    {filteredItems.length > 0 ? (
                      filteredItems.map(item => <VaultListItem key={item._id} item={item} onEdit={() => openEditItemModal(item)} onDelete={() => handleDelete(item._id)} />)
                    ) : (
                      <p>No items found. {searchTerm ? 'Try a different search.' : 'Add a new item to get started!'}</p>
                    )}
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>
      <VaultFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={handleFormSubmit} initialData={editingItem} />
    </div>
  );
}

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const session = await getSession(context);
  if (!session) return { redirect: { destination: '/login', permanent: false } };
  return { props: { user: session.user } };
}