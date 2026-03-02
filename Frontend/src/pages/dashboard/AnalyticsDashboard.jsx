import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import {
    TrendingUp,
    TrendingDown,
    Download,
    Filter,
    Calendar,
    DollarSign,
    AlertTriangle,
    Users,
    PieChart as PieIcon
} from 'lucide-react';

const AnalyticsDashboard = () => {
    const [metrics, setMetrics] = useState({
        totalAUM: 0,
        npaRatio: 0,
        activeCustomers: 0,
        monthlyRevenue: 0,
        portfolioDistribution: [],
        collectionPerformance: []
    });

    useEffect(() => {
        const fetchPortfolioStats = async () => {
            try {
                const res = await api.get('/admin/portfolio-stats');
                setMetrics(res.data);
            } catch (error) {
                console.error('Error fetching portfolio stats:', error);
            }
        };
        fetchPortfolioStats();
    }, []);

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#6366f1'];

    const exportData = () => {
        // Basic CSV export logic
        const headers = ['Metric', 'Value'];
        const rows = [
            ['Total AUM', metrics.totalAUM],
            ['NPA Ratio', metrics.npaRatio + '%'],
            ['Active Customers', metrics.activeCustomers]
        ];
        let csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "loanify_portfolio_report.csv");
        document.body.appendChild(link);
        link.click();
    };

    return (
        <div className="space-y-8 pb-10">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Portfolio Analytics</h1>
                    <p className="text-slate-500">Real-time financial performance and risk metrics.</p>
                </div>
                <button
                    onClick={exportData}
                    className="flex items-center space-x-2 bg-white border border-slate-200 px-5 py-3 rounded-xl font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
                >
                    <Download className="h-5 w-5" />
                    <span>Export Report</span>
                </button>
            </div>

            {/* Top Level Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total AUM', value: `$${metrics.totalAUM.toLocaleString()}`, change: '+12%', up: true, icon: DollarSign },
                    { label: 'NPA (Default) Ratio', value: `${metrics.npaRatio}%`, change: '-0.5%', up: false, icon: AlertTriangle },
                    { label: 'Active Customers', value: metrics.activeCustomers, change: '+24', up: true, icon: Users },
                    { label: 'Yield on Portfolio', value: '14.5%', change: '+2%', up: true, icon: TrendingUp },
                ].map((m, i) => (
                    <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                        <div className={`absolute top-0 right-0 w-24 h-24 blur-3xl opacity-10 rounded-full ${m.up ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                        <div className="flex justify-between items-start relative z-10">
                            <div className="p-3 bg-slate-50 rounded-xl">
                                <m.icon className="h-5 w-5 text-slate-600" />
                            </div>
                            <div className={`flex items-center space-x-1 text-[10px] font-black uppercase tracking-widest ${m.up ? 'text-emerald-600' : 'text-red-600'}`}>
                                {m.up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                                <span>{m.change}</span>
                            </div>
                        </div>
                        <div className="mt-4">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{m.label}</p>
                            <h3 className="text-2xl font-black text-slate-900 mt-1">{m.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Collection Efficiency Chart */}
                <div className="lg:col-span-2 bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-xl font-bold text-slate-900">Collection Efficiency</h3>
                        <div className="flex space-x-2">
                            <span className="flex items-center text-xs text-slate-400"><div className="w-2 h-2 bg-primary-500 rounded-full mr-1"></div> Target</span>
                            <span className="flex items-center text-xs text-slate-400"><div className="w-2 h-2 bg-emerald-500 rounded-full mr-1"></div> Actual</span>
                        </div>
                    </div>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={metrics.collectionPerformance}>
                                <defs>
                                    <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} domain={[80, 100]} />
                                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                <Area type="monotone" dataKey="actual" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorActual)" />
                                <Line type="monotone" dataKey="target" stroke="#3b82f6" strokeDasharray="5 5" strokeWidth={2} dot={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Portfolio Distribution */}
                <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col">
                    <h3 className="text-xl font-bold text-slate-900 mb-8">Asset Distribution</h3>
                    <div className="flex-1 min-h-[250px] relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={metrics.portfolioDistribution}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="mid"
                                >
                                    {metrics.portfolioDistribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                            <PieIcon className="h-6 w-6 text-slate-300 mx-auto" />
                            <p className="text-[10px] font-black text-slate-400 mt-1 uppercase">Portfolio</p>
                        </div>
                    </div>
                    <div className="mt-8 space-y-4">
                        {metrics.portfolioDistribution.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center text-sm font-bold">
                                <div className="flex items-center">
                                    <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                                    <span className="text-slate-500">{item.name}</span>
                                </div>
                                <span className="text-slate-900">${(item.mid / 1000).toFixed(0)}k</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
