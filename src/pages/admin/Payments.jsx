import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { Card } from '../../components/ui/Card';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { DollarSign, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export const AdminPayments = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const { data } = await API.get('/admin/payments');
        setTransactions(data.transactions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, []);

  if (loading) return <LoadingSpinner fullPage />;

  const totalRevenue = transactions.reduce((sum, tx) => sum + tx.amount, 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#181818] mb-2">Platform Revenue</h1>
          <p className="text-[#555555]">Track therapist subscription payments and active tier distribution.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-[#202020] text-white p-6 rounded-3xl border border-[#333333]">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-sm font-bold tracking-widest uppercase text-[#858585]">Total MRR</h3>
            <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
              <DollarSign size={20} className="text-white" />
            </div>
          </div>
          <div className="text-4xl font-bold">${totalRevenue}</div>
          <div className="text-sm font-medium text-[#A8A8A8] mt-2 flex items-center gap-1">
            <ArrowUpRight size={14} className="text-emerald-400" /> +12% this month
          </div>
        </Card>
        
        <Card className="p-6 rounded-3xl border border-[#DCDCDC]">
          <h3 className="text-sm font-bold tracking-widest uppercase text-[#858585] mb-4">Active Subscriptions</h3>
          <div className="text-4xl font-bold text-[#181818]">{transactions.length}</div>
          <p className="text-sm text-[#555555] mt-2 font-medium">Verified professionals</p>
        </Card>
      </div>

      <Card className="p-0 overflow-hidden rounded-3xl border border-[#DCDCDC]">
        <div className="p-6 border-b border-[#EEEEEC]">
          <h2 className="text-lg font-bold text-[#181818]">Recent Transactions</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F6F6F4] text-[10px] uppercase tracking-widest text-[#858585] font-bold">
                <th className="p-4 pl-6">Therapist</th>
                <th className="p-4">Plan Tier</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Date</th>
                <th className="p-4 pr-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEEEC] text-sm">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-[#858585] font-medium">No active subscriptions yet.</td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-[#F6F6F4]/50 transition-colors">
                    <td className="p-4 pl-6">
                      <div className="font-bold text-[#181818]">{tx.therapistName}</div>
                      <div className="text-xs text-[#858585]">{tx.therapistEmail}</div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide
                        ${tx.plan === 'elite' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                          tx.plan === 'pro' ? 'bg-[#202020] text-white' :
                          'bg-[#EEEEEC] text-[#555555]'
                        }
                      `}>
                        {tx.plan}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-[#181818]">${tx.amount}/mo</td>
                    <td className="p-4 text-[#555555]">{new Date(tx.date).toLocaleDateString()}</td>
                    <td className="p-4 pr-6 text-right">
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-xs bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">
                        <CheckCircle2 size={12} /> {tx.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
