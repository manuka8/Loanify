import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import {
    DollarSign,
    Calendar,
    TrendingUp,
    Info,
    ArrowRight
} from 'lucide-react';

const EMIPlusCalculator = ({ initialAmount = 10000, initialRate = 12, initialTenure = 12 }) => {
    const [amount, setAmount] = useState(initialAmount);
    const [rate, setRate] = useState(initialRate);
    const [tenure, setTenure] = useState(initialTenure);
    const [emiData, setEmiData] = useState({ emi: 0, totalInterest: 0, totalPayable: 0 });

    useEffect(() => {
        calculateEMI();
    }, [amount, rate, tenure]);

    const calculateEMI = () => {
        const r = rate / 12 / 100;
        const n = tenure;
        const emi = (amount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const totalPayable = emi * n;
        const totalInterest = totalPayable - amount;

        setEmiData({
            emi: emi.toFixed(2),
            totalInterest: totalInterest.toFixed(2),
            totalPayable: totalPayable.toFixed(2)
        });
    };

    const chartData = [
        { name: 'Principal', value: parseFloat(amount), color: '#3b82f6' },
        { name: 'Interest', value: parseFloat(emiData.totalInterest), color: '#fbbf24' }
    ];

    return (
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="p-8 lg:p-12 grid lg:grid-cols-2 gap-12">
                <div className="space-y-8">
                    <div>
                        <h3 className="text-2xl font-black text-slate-900">Loan Calculator</h3>
                        <p className="text-slate-500 text-sm mt-1">Adjust the sliders to estimate your monthly plan.</p>
                    </div>

                    <div className="space-y-10">
                        {/* Amount Slider */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Loan Amount</label>
                                <div className="text-xl font-black text-primary-600">${amount.toLocaleString()}</div>
                            </div>
                            <input
                                type="range" min="1000" max="500000" step="1000"
                                value={amount} onChange={(e) => setAmount(parseInt(e.target.value))}
                                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary-600"
                            />
                            <div className="flex justify-between text-[10px] font-bold text-slate-300">
                                <span>$1k</span><span>$500k</span>
                            </div>
                        </div>

                        {/* Interest Rate Slider */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Interest Rate</label>
                                <div className="text-xl font-black text-primary-600">{rate}%</div>
                            </div>
                            <input
                                type="range" min="5" max="25" step="0.5"
                                value={rate} onChange={(e) => setRate(parseFloat(e.target.value))}
                                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary-600"
                            />
                            <div className="flex justify-between text-[10px] font-bold text-slate-300">
                                <span>5%</span><span>25%</span>
                            </div>
                        </div>

                        {/* Tenure Slider */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Tenure (Months)</label>
                                <div className="text-xl font-black text-primary-600">{tenure} Mo</div>
                            </div>
                            <input
                                type="range" min="3" max="60" step="1"
                                value={tenure} onChange={(e) => setTenure(parseInt(e.target.value))}
                                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary-600"
                            />
                            <div className="flex justify-between text-[10px] font-bold text-slate-300">
                                <span>3 Mo</span><span>60 Mo</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 rounded-[2rem] p-8 flex flex-col justify-center items-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary-100 blur-[80px] rounded-full opacity-50"></div>

                    <div className="w-full h-[220px] relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    innerRadius={65}
                                    outerRadius={85}
                                    paddingAngle={8}
                                    dataKey="value"
                                >
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                                    ))}
                                </Pie>
                                <RechartsTooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Your EMI</p>
                            <p className="text-3xl font-black text-slate-900">${emiData.emi || 0}</p>
                            <p className="text-[10px] text-slate-500 font-bold">Per Month</p>
                        </div>
                    </div>

                    <div className="w-full grid grid-cols-2 gap-4 mt-8">
                        <div className="p-4 bg-white rounded-2xl border border-slate-100 text-center">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Interest</p>
                            <p className="text-lg font-black text-amber-500">${parseFloat(emiData.totalInterest).toLocaleString()}</p>
                        </div>
                        <div className="p-4 bg-white rounded-2xl border border-slate-100 text-center">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Payable</p>
                            <p className="text-lg font-black text-primary-600">${parseFloat(emiData.totalPayable).toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EMIPlusCalculator;
