import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    Calendar,
    DollarSign,
    CheckCircle2,
    Clock,
    ArrowLeft,
    Loader2,
    AlertCircle
} from 'lucide-react';

const LoanRepaymentSchedule = ({ loanId, onBack }) => {
    const [schedule, setSchedule] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchSchedule = async () => {
            try {
                const { data } = await api.get(`/loans/${loanId}/schedule`);
                setSchedule(data);
            } catch (err) {
                console.error('Failed to fetch schedule', err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchSchedule();
    }, [loanId]);

    const getStatusStyle = (status) => {
        switch (status) {
            case 'paid': return 'text-emerald-600 bg-emerald-50';
            case 'overdue': return 'text-red-600 bg-red-50';
            default: return 'text-amber-600 bg-amber-50';
        }
    };

    if (isLoading) return <div className="flex justify-center p-20"><Loader2 className="h-8 w-8 animate-spin text-primary-500" /></div>;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <button onClick={onBack} className="flex items-center text-slate-500 hover:text-slate-900 font-bold transition-all">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    <span>Back to My Loans</span>
                </button>
                <span className="text-sm font-bold text-slate-400">Loan ID: #{loanId}</span>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-50 bg-slate-50/50">
                    <h2 className="text-xl font-bold text-slate-900">Repayment Schedule</h2>
                    <p className="text-sm text-slate-500">View your monthly installments and tracking status.</p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-50">
                                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">No.</th>
                                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Due Date</th>
                                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Principal</th>
                                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Interest</th>
                                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Total EMI</th>
                                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {schedule.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-8 py-6 font-bold text-slate-400">{item.installment_no}</td>
                                    <td className="px-8 py-6 font-bold text-slate-900">{new Date(item.due_date).toLocaleDateString()}</td>
                                    <td className="px-8 py-6 font-medium text-slate-600">${parseFloat(item.principal_amount).toLocaleString()}</td>
                                    <td className="px-8 py-6 font-medium text-slate-600">${parseFloat(item.interest_amount).toLocaleString()}</td>
                                    <td className="px-8 py-6">
                                        <span className="font-black text-slate-900">${parseFloat(item.total_amount).toLocaleString()}</span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className={`mx-auto w-max px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter flex items-center space-x-1.5 ${getStatusStyle(item.status)}`}>
                                            {item.status === 'paid' ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                                            <span>{item.status}</span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {schedule.length === 0 && (
                        <div className="py-20 flex flex-col items-center text-slate-400">
                            <AlertCircle className="h-12 w-12 mb-4" />
                            <p className="font-bold">Schedule not generated yet</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LoanRepaymentSchedule;
