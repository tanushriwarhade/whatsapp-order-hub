import React, { useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Plus, Package, Edit, Trash2, Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Inventory({ role }: { role: string | null }) {
  const [items, setItems] = useState<any[]>([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', sku: '', stock: 0, price: 0 });

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'inventory'), (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await updateDoc(doc(db, 'inventory', editingItem.id), formData);
      } else {
        await addDoc(collection(db, 'inventory'), { ...formData, createdAt: serverTimestamp() });
      }
      setModalOpen(false);
      setEditingItem(null);
      setFormData({ name: '', sku: '', stock: 0, price: 0 });
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (item: any) => {
    setEditingItem(item);
    setFormData({ name: item.name, sku: item.sku, stock: item.stock, price: item.price });
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#141414] opacity-30" size={16} />
          <input type="text" placeholder="Search inventory..." className="w-full pl-10 pr-4 py-2 bg-white border border-[#141414] text-sm" />
        </div>
        {role === 'owner' && (
          <button onClick={() => setModalOpen(true)} className="bg-[#141414] text-white px-4 py-2 text-sm font-bold flex items-center gap-2">
            <Plus size={18} /> ADD ITEM
          </button>
        )}
      </div>

      <div className="bg-white border border-[#141414]">
        <div className="grid grid-cols-[1.5fr,1fr,1fr,1fr,100px] gap-4 p-4 border-b border-[#141414] bg-[#F9F9F8]">
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Product Name</span>
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">SKU</span>
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Stock</span>
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Price</span>
          <span className="text-right"></span>
        </div>
        <div className="divide-y divide-[#E4E3E0]">
          {items.map(item => (
            <div key={item.id} className="grid grid-cols-[1.5fr,1fr,1fr,1fr,100px] gap-4 p-4 items-center">
              <span className="text-sm font-bold">{item.name}</span>
              <span className="text-xs font-mono opacity-50">{item.sku || 'N/A'}</span>
              <span className={cn("text-xs font-bold", item.stock < 10 ? "text-red-600" : "text-[#141414]")}>
                {item.stock}
              </span>
              <span className="text-xs font-bold">${item.price}</span>
              <div className="flex justify-end gap-2">
                <button onClick={() => startEdit(item)} className="p-1 hover:bg-[#E4E3E0]"><Edit size={14} /></button>
                {role === 'owner' && (
                  <button onClick={() => deleteDoc(doc(db, 'inventory', item.id))} className="p-1 hover:bg-red-50 text-red-600"><Trash2 size={14} /></button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModalOpen(false)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.form 
              onSubmit={handleSubmit}
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white border border-[#141414] shadow-[16px_16px_0px_0px_rgba(20,20,20,1)] p-8"
            >
              <h3 className="text-lg font-bold uppercase mb-6">{editingItem ? 'Edit' : 'Add'} Product</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase opacity-50 block mb-1">Name</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 bg-[#F9F9F8] border border-[#141414] text-sm" />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase opacity-50 block mb-1">SKU</label>
                  <input type="text" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} className="w-full p-2 bg-[#F9F9F8] border border-[#141414] text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase opacity-50 block mb-1">Stock</label>
                    <input required type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: parseInt(e.target.value)})} className="w-full p-2 bg-[#F9F9F8] border border-[#141414] text-sm" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase opacity-50 block mb-1">Price</label>
                    <input required type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})} className="w-full p-2 bg-[#F9F9F8] border border-[#141414] text-sm" />
                  </div>
                </div>
              </div>
              <div className="flex gap-4 mt-8">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2 border border-[#141414] font-bold text-xs uppercase">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#141414] text-white font-bold text-xs uppercase hover:bg-black">Save</button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
