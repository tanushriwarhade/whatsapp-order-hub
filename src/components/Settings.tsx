import React, { useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { collection, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Shield, CreditCard, Bell, Globe, User as UserIcon } from 'lucide-react';

export default function UserSettings({ user, role }: { user: any, role: string | null }) {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    if (role === 'owner') {
      const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
        setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      });
      return () => unsubscribe();
    }
  }, [role]);

  const toggleRole = async (userId: string, currentRole: string) => {
    if (role !== 'owner') return;
    const newRole = currentRole === 'owner' ? 'staff' : 'owner';
    await updateDoc(doc(db, 'users', userId), { role: newRole });
  };

  return (
    <div className="max-w-4xl space-y-8">
      {/* Profile Section */}
      <section className="bg-white p-6 border border-[#141414]">
        <h3 className="text-xs font-bold uppercase tracking-widest mb-6 opacity-50 flex items-center gap-2">
          <UserIcon size={14} /> Profile Settings
        </h3>
        <div className="flex items-center gap-6">
          <img src={user.photoURL} alt="Profile" className="w-20 h-20 border border-[#141414]" />
          <div>
            <p className="text-2xl font-bold tracking-tighter">{user.displayName}</p>
            <p className="text-sm opacity-50">{user.email}</p>
            <div className="mt-2 px-2 py-1 bg-[#141414] text-white text-[8px] font-bold uppercase tracking-widest inline-block">
              Current Role: {role}
            </div>
          </div>
        </div>
      </section>

      {/* Team Management (Owner Only) */}
      {role === 'owner' && (
        <section className="bg-white p-6 border border-[#141414]">
          <h3 className="text-xs font-bold uppercase tracking-widest mb-6 opacity-50 flex items-center gap-2">
            <Shield size={14} /> Team & Role Control
          </h3>
          <div className="divide-y divide-[#E4E3E0]">
            {users.map(u => (
              <div key={u.id} className="py-4 flex justify-between items-center">
                <div>
                  <p className="text-sm font-bold uppercase">{u.name}</p>
                  <p className="text-[10px] opacity-50">{u.email}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={cn(
                    "px-2 py-1 text-[8px] font-bold uppercase tracking-widest border",
                    u.role === 'owner' ? "bg-purple-50 border-purple-200 text-purple-700" : "bg-blue-50 border-blue-200 text-blue-700"
                  )}>
                    {u.role}
                  </span>
                  {u.id !== user.uid && (
                    <button 
                      onClick={() => toggleRole(u.id, u.role)}
                      className="text-[10px] font-bold uppercase tracking-widest underline"
                    >
                      Change Role
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Payment Integration */}
      <section className="bg-white p-6 border border-[#141414]">
        <h3 className="text-xs font-bold uppercase tracking-widest mb-6 opacity-50 flex items-center gap-2">
          <CreditCard size={14} /> Payment Integrations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 border border-[#141414] bg-[#F9F9F8] flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold uppercase mb-1">Stripe</p>
              <p className="text-[10px] opacity-50">Collect credit card payments directly from orders.</p>
            </div>
            <button className="mt-4 py-2 bg-[#141414] text-white text-[10px] font-bold uppercase tracking-widest">Connect Stripe</button>
          </div>
          <div className="p-4 border border-[#141414] bg-[#F9F9F8] flex flex-col justify-between opacity-50">
            <div>
              <p className="text-xs font-bold uppercase mb-1">WhatsApp Business API</p>
              <p className="text-[10px] opacity-50">Automated order confirmations via WhatsApp.</p>
            </div>
            <button disabled className="mt-4 py-2 border border-[#141414] text-[10px] font-bold uppercase tracking-widest cursor-not-allowed">Coming Soon</button>
          </div>
        </div>
      </section>
    </div>
  );
}
