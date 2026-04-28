import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { format } from 'date-fns';
import { User, Phone, Calendar, ShoppingBag } from 'lucide-react';

export default function Customers() {
  const [customers, setCustomers] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'customers'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCustomers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {customers.map(customer => (
        <div key={customer.id} className="bg-white p-6 border border-[#141414] group hover:shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] transition-all">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-[#E4E3E0] border border-[#141414] flex items-center justify-center">
              <User size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight uppercase tracking-tight">{customer.name}</h3>
              <p className="text-[10px] uppercase opacity-50 font-bold tracking-widest">Customer ID: {customer.id.slice(0, 8)}</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-xs">
              <Phone size={14} className="opacity-50" />
              <span className="font-medium">{customer.phoneNumber}</span>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <ShoppingBag size={14} className="opacity-50" />
              <span className="font-medium">{customer.totalOrders || 0} Total Orders</span>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <Calendar size={14} className="opacity-50" />
              <span className="font-medium">
                Joined {customer.createdAt?.seconds ? format(customer.createdAt.seconds * 1000, 'MMM yyyy') : 'N/A'}
              </span>
            </div>
          </div>

          <div className="mt-8">
            <button className="w-full py-2 border border-[#141414] text-[10px] font-bold uppercase tracking-widest hover:bg-[#141414] hover:text-white transition-all">
              View Purchase History
            </button>
          </div>
        </div>
      ))}
      {customers.length === 0 && (
        <div className="col-span-full p-12 text-center border border-[#141414] bg-white opacity-30 italic">
          No customers found in database.
        </div>
      )}
    </div>
  );
}
