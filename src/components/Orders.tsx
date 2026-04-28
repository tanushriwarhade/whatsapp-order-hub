import React, { useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { 
  collection, 
  query, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  serverTimestamp,
  getDocs,
  where
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { parseWhatsAppOrder } from '../services/geminiService';
import { 
  Plus, 
  MessageSquare, 
  Search, 
  Filter, 
  MoreVertical,
  ChevronRight,
  Loader2,
  CheckCircle2,
  Clock,
  Truck,
  XCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

export default function Orders({ role }: { role: string | null }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [whatsappText, setWhatsappText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  useEffect(() => {
    const q = query(collection(db, 'orders'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setOrders(docs.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
    });
    return () => unsubscribe();
  }, []);

  const handleParse = async () => {
    if (!whatsappText.trim()) return;
    setIsParsing(true);
    try {
      const result = await parseWhatsAppOrder(whatsappText);
      
      // Look for or create customer
      const customerQuery = query(collection(db, 'customers'), where('phoneNumber', '==', result.phoneNumber || ''));
      const customerSnap = await getDocs(customerQuery);
      let customerId = '';
      
      if (customerSnap.empty) {
        const newCust = await addDoc(collection(db, 'customers'), {
          name: result.customerName,
          phoneNumber: result.phoneNumber || 'N/A',
          totalOrders: 1,
          createdAt: serverTimestamp()
        });
        customerId = newCust.id;
      } else {
        customerId = customerSnap.docs[0].id;
        // Optionally increment totalOrders
      }

      // Add order
      await addDoc(collection(db, 'orders'), {
        ...result,
        customerId,
        status: 'pending',
        whatsappMsg: whatsappText,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      setWhatsappText('');
      setAddModalOpen(false);
    } catch (error) {
      console.error("Failed to parse order", error);
      alert("AI failed to parse the message. Please try a clearer format.");
    } finally {
      setIsParsing(false);
    }
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Update failed", error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock size={14} className="text-orange-500" />;
      case 'confirmed': return <CheckCircle2 size={14} className="text-blue-500" />;
      case 'shipped': return <Truck size={14} className="text-indigo-500" />;
      case 'delivered': return <CheckCircle2 size={14} className="text-green-500" />;
      case 'cancelled': return <XCircle size={14} className="text-red-500" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#141414] opacity-30" size={16} />
          <input 
            type="text" 
            placeholder="Search orders..." 
            className="w-full pl-10 pr-4 py-2 bg-white border border-[#141414] focus:outline-none focus:ring-1 focus:ring-[#141414] text-sm"
          />
        </div>
        <button 
          onClick={() => setAddModalOpen(true)}
          className="bg-[#141414] text-white px-4 py-2 text-sm font-bold flex items-center gap-2 hover:bg-black transition-colors"
        >
          <Plus size={18} /> NEW ORDER
        </button>
      </div>

      <div className="bg-white border border-[#141414] overflow-hidden">
        <div className="grid grid-cols-[1fr,1.5fr,1fr,1fr,100px] gap-4 p-4 border-b border-[#141414] bg-[#F9F9F8]">
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Order ID</span>
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Customer</span>
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Status</span>
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Total</span>
          <span className="text-right"></span>
        </div>
        
        <div className="divide-y divide-[#E4E3E0]">
          {orders.length > 0 ? orders.map((order) => (
            <div 
              key={order.id} 
              className="grid grid-cols-[1fr,1.5fr,1fr,1fr,100px] gap-4 p-4 hover:bg-[#F9F9F8] transition-colors cursor-pointer group items-center"
              onClick={() => setSelectedOrder(order)}
            >
              <span className="text-xs font-mono font-bold">#{order.id.slice(0, 8)}</span>
              <div>
                <p className="text-xs font-bold uppercase">{order.customerName}</p>
                <p className="text-[10px] opacity-50 italic">
                  {order.createdAt?.seconds ? format(order.createdAt.seconds * 1000, 'MMM d, HH:mm') : 'Just now'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(order.status)}
                <span className="text-[10px] font-bold uppercase tracking-wider">{order.status}</span>
              </div>
              <span className="text-xs font-bold">${order.total}</span>
              <div className="flex justify-end pr-2">
                <ChevronRight className="opacity-20 group-hover:opacity-100 transition-opacity" size={16} />
              </div>
            </div>
          )) : (
            <div className="p-12 text-center text-sm opacity-30 italic">
              No orders found. Use "NEW ORDER" to parse messages.
            </div>
          )}
        </div>
      </div>

      {/* Add Order Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAddModalOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-white border border-[#141414] shadow-[16px_16px_0px_0px_rgba(20,20,20,1)] p-8"
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-[#E4E3E0] border border-[#141414]">
                  <MessageSquare size={20} />
                </div>
                <h3 className="text-lg font-bold uppercase tracking-tight">WhatsApp Message Parser</h3>
              </div>
              <p className="text-sm opacity-70 mb-6">
                Paste the WhatsApp order text below. Gemini AI will automatically extract items, quantities, and customer info.
              </p>
              <textarea 
                className="w-full h-48 p-4 text-sm bg-[#F9F9F8] border border-[#141414] focus:outline-none focus:ring-1 focus:ring-[#141414] mb-6 font-mono"
                placeholder="Example: Hey, I want to order 2 Apple Juices and 1 Sandwich. My name is Alex, phonenumber 555-0199."
                value={whatsappText}
                onChange={(e) => setWhatsappText(e.target.value)}
              />
              <div className="flex gap-4">
                <button 
                  onClick={() => setAddModalOpen(false)}
                  className="flex-1 py-3 px-4 border border-[#141414] font-bold uppercase text-xs hover:bg-[#F9F9F8] transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleParse}
                  disabled={isParsing || !whatsappText.trim()}
                  className="flex-1 py-3 px-4 bg-[#141414] text-white font-bold uppercase text-xs hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isParsing ? <Loader2 className="animate-spin" size={16} /> : <Plus size={16} />}
                  {isParsing ? 'PARSING...' : 'ADD ORDER'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Order Detail View */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="relative w-full max-w-xl bg-white border border-[#141414] shadow-[16px_16px_0px_0px_rgba(20,20,20,1)] p-8 max-h-[90vh] overflow-auto"
            >
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-2xl font-bold tracking-tighter">ORDER #{selectedOrder.id.slice(0, 8)}</h3>
                  <p className="text-xs uppercase opacity-50 font-bold tracking-widest mt-1">
                    Placed on {selectedOrder.createdAt?.seconds ? format(selectedOrder.createdAt.seconds * 1000, 'PPPP p') : 'N/A'}
                  </p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-[#E4E3E0]">
                  <XCircle size={20} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <h4 className="text-[10px] uppercase tracking-widest opacity-50 font-bold mb-2">Customer</h4>
                  <p className="font-bold text-sm">{selectedOrder.customerName}</p>
                  <p className="text-xs opacity-70">{selectedOrder.phoneNumber || 'No phone'}</p>
                </div>
                <div>
                  <h4 className="text-[10px] uppercase tracking-widest opacity-50 font-bold mb-2">Current Status</h4>
                  <div className="flex flex-wrap gap-2">
                    {['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(s => (
                      <button
                        key={s}
                        onClick={() => updateStatus(selectedOrder.id, s)}
                        disabled={role === 'staff' && !['pending', 'confirmed'].includes(s)}
                        className={cn(
                          "px-2 py-1 text-[8px] font-bold uppercase tracking-wider border transition-all",
                          selectedOrder.status === s 
                            ? "bg-[#141414] text-white border-[#141414]" 
                            : "bg-white text-[#141414] border-[#E4E3E0] hover:border-[#141414]"
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border border-[#141414] mb-8">
                <div className="grid grid-cols-[2fr,1fr,1fr] gap-4 p-3 bg-[#F9F9F8] border-b border-[#141414]">
                  <span className="text-[10px] font-bold uppercase">Item</span>
                  <span className="text-[10px] font-bold uppercase text-center">Qty</span>
                  <span className="text-[10px] font-bold uppercase text-right">Price</span>
                </div>
                <div className="divide-y divide-[#E4E3E0]">
                  {selectedOrder.items?.map((item: any, idx: number) => (
                    <div key={idx} className="grid grid-cols-[2fr,1fr,1fr] gap-4 p-3 text-sm">
                      <span className="font-medium">{item.name}</span>
                      <span className="text-center opacity-50">{item.quantity}</span>
                      <span className="text-right font-bold">${item.price || 0}</span>
                    </div>
                  ))}
                </div>
                <div className="p-4 bg-[#F9F9F8] border-t border-[#141414] flex justify-between items-center">
                  <span className="text-xs font-bold uppercase">Grand Total</span>
                  <span className="text-xl font-bold tracking-tighter">${selectedOrder.total}</span>
                </div>
              </div>

              <div>
                <h4 className="text-[10px] uppercase tracking-widest opacity-50 font-bold mb-2">Original WhatsApp Message</h4>
                <div className="p-4 bg-[#E4E3E0] text-[10px] font-mono whitespace-pre-wrap border border-dashed border-[#141414]">
                  {selectedOrder.whatsappMsg}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
