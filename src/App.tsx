/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth, db } from './lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Users, 
  Package, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Plus,
  MessageSquare,
  BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from './lib/utils';

// Pages
import Dashboard from './components/Dashboard';
import Orders from './components/Orders';
import Customers from './components/Customers';
import Inventory from './components/Inventory';
import UserSettings from './components/Settings';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'owner' | 'staff' | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Fetch or init user role
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setRole(userDoc.data().role);
        } else {
          // Default to staff for first time if not specified, 
          // or owner if it's the first user ever (simplified here)
          const newRole = 'staff'; 
          await setDoc(doc(db, 'users', user.uid), {
            id: user.uid,
            email: user.email,
            name: user.displayName,
            role: newRole
          });
          setRole(newRole);
        }
      } else {
        setRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const logout = () => signOut(auth);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#E4E3E0]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#141414]"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#E4E3E0] font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full p-8 bg-white border border-[#141414] shadow-[8px_8px_0px_0px_rgba(20,20,20,1)]"
        >
          <div className="flex items-center gap-3 mb-6">
            <MessageSquare className="w-8 h-8 text-[#141414]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#141414]">WhatsApp Hub</h1>
          </div>
          <p className="text-[#141414] opacity-70 mb-8">
            The all-in-one dashboard to manage your WhatsApp orders, inventory, and customers.
          </p>
          <button 
            onClick={login}
            className="w-full py-3 px-4 bg-[#141414] text-white font-medium hover:bg-black transition-colors flex items-center justify-center gap-2 group"
          >
            <span>Sign in with Google</span>
          </button>
        </motion.div>
      </div>
    );
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-[#E4E3E0] font-sans overflow-hidden">
      {/* Sidebar */}
      <aside 
        className={cn(
          "bg-white border-r border-[#141414] flex flex-col transition-all duration-300",
          isSidebarOpen ? "w-64" : "w-20"
        )}
      >
        <div className="p-4 border-b border-[#141414] flex items-center justify-between">
          {isSidebarOpen ? (
            <div className="flex items-center gap-2 font-bold tracking-tighter">
              <MessageSquare className="w-6 h-6" />
              <span>HUB</span>
            </div>
          ) : (
            <MessageSquare className="w-6 h-6 mx-auto" />
          )}
          <button 
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="p-1 hover:bg-[#E4E3E0] rounded transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 py-4 px-2 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-3 p-3 text-sm font-medium transition-all group",
                activeTab === tab.id 
                  ? "bg-[#141414] text-white" 
                  : "text-[#141414] hover:bg-[#E4E3E0]"
              )}
            >
              <tab.icon className={cn("w-5 h-5", activeTab === tab.id ? "text-white" : "text-[#141414]")} />
              {isSidebarOpen && <span>{tab.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[#141414]">
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 p-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            {isSidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="h-16 bg-white border-b border-[#141414] flex items-center justify-between px-8 sticky top-0 z-10">
          <h2 className="text-lg italic font-serif opacity-50 uppercase tracking-widest leading-none">
            {tabs.find(t => t.id === activeTab)?.label}
          </h2>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs font-bold uppercase tracking-tight">{user.displayName}</p>
              <p className="text-[10px] uppercase tracking-wider opacity-50">{role}</p>
            </div>
            {user.photoURL && (
              <img 
                src={user.photoURL} 
                alt="Profile" 
                className="w-8 h-8 rounded-full border border-[#141414]" 
              />
            )}
          </div>
        </header>

        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && <Dashboard />}
              {activeTab === 'orders' && <Orders role={role} />}
              {activeTab === 'customers' && <Customers />}
              {activeTab === 'inventory' && <Inventory role={role} />}
              {activeTab === 'settings' && <UserSettings user={user} role={role} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
