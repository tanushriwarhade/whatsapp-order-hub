import React, { useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { 
  collection, 
  query, 
  getDocs, 
  limit, 
  orderBy, 
  where,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { ShoppingBag, Users, Package, TrendingUp, Clock } from 'lucide-react';
import { format } from 'date-fns';

const StatCard = ({ title, value, icon: Icon, trend }: any) => (
  <div className="bg-white p-6 border border-[#141414] flex flex-col gap-2">
    <div className="flex justify-between items-start">
      <div className="p-2 bg-[#E4E3E0] border border-[#141414]">
        <Icon size={20} />
      </div>
      {trend && (
        <span className={StatTrendClass(trend)}>
          {trend > 0 ? '+' : ''}{trend}%
        </span>
      )}
    </div>
    <div className="mt-4">
      <p className="text-[10px] uppercase tracking-widest opacity-50 font-bold">{title}</p>
      <p className="text-3xl font-bold tracking-tighter text-[#141414]">{value}</p>
    </div>
  </div>
);

const StatTrendClass = (trend: number) => {
  return `text-[10px] font-bold px-1.5 py-0.5 border ${
    trend > 0 ? 'bg-green-100 border-green-600 text-green-700' : 'bg-red-100 border-red-600 text-red-700'
  }`;
};

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    revenue: 0,
    recentOrders: [] as any[]
  });
  const [chartData, setChartData] = useState([] as any[]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      // Real data would come from Firestore
      // For now, let's fetch basics and mock some chart data
      const ordersSnap = await getDocs(collection(db, 'orders'));
      const customersSnap = await getDocs(collection(db, 'customers'));
      const inventorySnap = await getDocs(collection(db, 'inventory'));

      let totalRevenue = 0;
      const recent = [] as any[];
      
      const orders = ordersSnap.docs.map(doc => {
        const data = doc.data();
        totalRevenue += data.total || 0;
        return { id: doc.id, ...data };
      });

      setStats({
        totalOrders: ordersSnap.size,
        totalCustomers: customersSnap.size,
        totalProducts: inventorySnap.size,
        revenue: totalRevenue,
        recentOrders: orders.slice(0, 5)
      });

      // Mock chart data for sales trend
      setChartData([
        { date: 'Mon', sales: 400 },
        { date: 'Tue', sales: 300 },
        { date: 'Wed', sales: 600 },
        { date: 'Thu', sales: 800 },
        { date: 'Fri', sales: 500 },
        { date: 'Sat', sales: 900 },
        { date: 'Sun', sales: 700 },
      ]);
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) return <div>Loading reports...</div>;

  return (
    <div className="space-y-8">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Revenue" value={`$${stats.revenue.toLocaleString()}`} icon={TrendingUp} trend={12.5} />
        <StatCard title="Total Orders" value={stats.totalOrders} icon={ShoppingBag} trend={8.2} />
        <StatCard title="Active Customers" value={stats.totalCustomers} icon={Users} trend={-2.4} />
        <StatCard title="Inventory Items" value={stats.totalProducts} icon={Package} />
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 border border-[#141414]">
          <h3 className="text-xs font-bold uppercase tracking-widest mb-6 opacity-50 flex items-center gap-2">
            <TrendingUp size={14} /> Sales Performance
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E3E0" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#141414' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#141414' }} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#141414', border: 'none', borderRadius: '0px' }}
                  itemStyle={{ color: '#fff', fontSize: '12px' }}
                  labelStyle={{ color: 'rgba(255,255,255,0.5)', fontSize: '10px', textTransform: 'uppercase' }}
                />
                <Line type="monotone" dataKey="sales" stroke="#141414" strokeWidth={2} dot={{ r: 4, fill: '#141414' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 border border-[#141414]">
          <h3 className="text-xs font-bold uppercase tracking-widest mb-6 opacity-50 flex items-center gap-2">
            <Package size={14} /> Top Selling Products
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Apple Juice', sold: 45 },
                { name: 'Sandwich', sold: 38 },
                { name: 'Coffee', sold: 32 },
                { name: 'Muffin', sold: 24 },
                { name: 'Tea', sold: 18 },
              ]} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E4E3E0" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  width={80}
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#141414' }} 
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(20,20,20,0.05)' }}
                  contentStyle={{ backgroundColor: '#141414', border: 'none', borderRadius: '0px' }}
                  itemStyle={{ color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="sold" fill="#141414" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white p-6 border border-[#141414] lg:col-span-1 flex flex-col justify-center items-center text-center">
          <Users size={32} className="mb-4 opacity-20" />
          <h4 className="text-[10px] uppercase font-bold tracking-widest opacity-50 mb-1">Purchase Frequency</h4>
          <p className="text-4xl font-bold tracking-tighter">{(stats.totalOrders / (stats.totalCustomers || 1)).toFixed(1)}x</p>
          <p className="text-[10px] uppercase font-bold text-green-600 mt-2">Avg. Orders Per Customer</p>
        </div>

        <div className="bg-white p-6 border border-[#141414] lg:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-widest mb-6 opacity-50 flex items-center gap-2">
            <Clock size={14} /> Recent Orders
          </h3>
          <div className="space-y-4">
            {stats.recentOrders.length > 0 ? stats.recentOrders.map((order: any) => (
              <div key={order.id} className="flex justify-between items-center py-3 border-b border-[#E4E3E0] last:border-0">
                <div>
                  <p className="text-xs font-bold uppercase tracking-tight">{order.customerName}</p>
                  <p className="text-[10px] opacity-50">#{order.id.slice(0, 8)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold">${order.total}</p>
                  <p className={cn(
                    "text-[8px] font-bold uppercase tracking-wider px-1 inline-block border",
                    order.status === 'delivered' ? "bg-green-50 border-green-200 text-green-700" : "bg-orange-50 border-orange-200 text-orange-700"
                  )}>
                    {order.status}
                  </p>
                </div>
              </div>
            )) : (
              <div className="text-center py-12 opacity-30 italic text-sm">
                No orders yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
