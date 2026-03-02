import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { Wallet, Landmark, Clock, CheckCircle2, TrendingUp, AlertCircle } from 'lucide-react';

const UserOverview = () => {
  const { user } = useAuth();
  const [loans, setLoans] = useState([]);
  const [stats, setStats] = useState({
    totalBorrowed: 0,
    activeLoans: 0,
    paidAmount: 0
  });

  const [repaymentTrend, setRepaymentTrend] = useState([]);

  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const { data } = await api.get('/loans/my-loans');
        setLoans(data);

        const active = data.filter(l => l.status === 'active' || l.status === 'approved').length;
        const total = data.reduce((acc, l) => acc + parseFloat(l.amount), 0);

        // Fetch specific stats
        const statsRes = await api.get('/loans/stats');

        setStats({
          totalBorrowed: total,
          activeLoans: active,
          paidAmount: statsRes.data.totalPaid
        });
        setRepaymentTrend(statsRes.data.repaymentTrend);
      } catch (err) {
        console.error(err);
      }
    };
    fetchLoans();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Welcome, {user?.full_name}</h1>
        <p className="text-slate-500">Here's an overview of your financial status.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="bg-blue-50 p-4 rounded-2xl">
            <Landmark className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Total Borrowed</p>
            <p className="text-2xl font-bold text-slate-900">${stats.totalBorrowed.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="bg-amber-50 p-4 rounded-2xl">
            <Clock className="h-8 w-8 text-amber-600" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Active Loans</p>
            <p className="text-2xl font-bold text-slate-900">{stats.activeLoans}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="bg-emerald-50 p-4 rounded-2xl">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Credit Score</p>
            <p className="text-2xl font-bold text-slate-900">742</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold text-slate-900">Repayment Trend</h3>
            <div className="flex items-center space-x-2 text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded-full text-sm">
              <TrendingUp className="h-4 w-4" />
              <span>+12.5%</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={repaymentTrend}>
                <defs>
                  <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorAmt)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900 mb-6">Recent Activity</h3>
          <div className="space-y-6">
            {loans.length === 0 ? (
              <p className="text-center text-slate-400 py-10">No recent activity</p>
            ) : (
              loans.slice(0, 4).map((loan) => (
                <div key={loan.id} className="flex items-center space-x-4">
                  <div className={`p-3 rounded-xl ${loan.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                    <Wallet className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900">Loan Application</p>
                    <p className="text-xs text-slate-500">{new Date(loan.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900">${parseFloat(loan.amount).toLocaleString()}</p>
                    <p className={`text-[10px] uppercase font-bold tracking-wider ${loan.status === 'approved' ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {loan.status}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserOverview;
