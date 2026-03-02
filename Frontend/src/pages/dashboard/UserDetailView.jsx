import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    User,
    Mail,
    MapPin,
    Calendar,
    Briefcase,
    DollarSign,
    ShieldCheck,
    FileText,
    ArrowLeft,
    Clock,
    CheckCircle2,
    AlertCircle,
    ExternalLink,
    Loader2
} from 'lucide-react';

const UserDetailView = ({ userId, onBack }) => {
    const [userData, setUserData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('portfolio'); // portfolio, history, activity

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setIsLoading(true);
                const { data } = await api.get(`/admin/users/${userId}`);
                setUserData(data);
            } catch (err) {
                console.error('Failed to fetch user details', err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDetails();
    }, [userId]);

    if (isLoading) return <div className="flex justify-center p-20"><Loader2 className="h-8 w-8 animate-spin text-primary-500" /></div>;
    if (!userData) return <div className="p-20 text-center text-slate-500">User not found</div>;

    const allPayments = userData.Loans?.flatMap(l => l.Payments.map(p => ({ ...p, loan_product: l.LoanProduct?.name }))) || [];
    const allSchedules = userData.Loans?.flatMap(l => l.RepaymentSchedules.map(s => ({ ...s, loan_product: l.LoanProduct?.name }))) || [];

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-20">
            <div className="flex items-center justify-between">
                <button onClick={onBack} className="flex items-center text-slate-500 hover:text-slate-900 font-bold transition-all">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    <span>Back to User List</span>
                </button>
                <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${userData.role === 'customer' ? 'bg-slate-100 text-slate-600' : 'bg-primary-50 text-primary-600'}`}>
                        {userData.role?.replace('_', ' ')}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${userData.kyc_status === 'verified' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                        KYC: {userData.kyc_status}
                    </span>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Profile Card */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col items-center">
                        <div className="w-24 h-24 rounded-[2rem] bg-slate-50 flex items-center justify-center text-3xl font-black text-slate-300 mb-4">
                            {userData.full_name?.charAt(0)}
                        </div>
                        <h2 className="text-xl font-black text-slate-900 text-center">{userData.full_name}</h2>
                        <p className="text-sm text-slate-400 font-bold flex items-center mt-1">
                            <Mail className="h-3 w-3 mr-1" />
                            {userData.email}
                        </p>

                        <div className="w-full mt-8 pt-8 border-t border-slate-50 space-y-4">
                            <div className="flex items-center p-4 bg-slate-50 rounded-2xl">
                                <div className="p-2 bg-white rounded-lg mr-3">
                                    <DollarSign className="h-4 w-4 text-emerald-600" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase">Monthly Income</p>
                                    <p className="font-bold text-slate-900">${parseFloat(userData.monthly_income || 0).toLocaleString()}</p>
                                </div>
                            </div>
                            <div className="flex items-center p-4 bg-slate-50 rounded-2xl">
                                <div className="p-2 bg-white rounded-lg mr-3">
                                    <ShieldCheck className="h-4 w-4 text-primary-600" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase">Credit Score</p>
                                    <p className="font-bold text-slate-900">{userData.credit_score || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="bg-slate-900 p-8 rounded-[3rem] text-white shadow-xl shadow-slate-200">
                        <h3 className="text-lg font-bold mb-6">Financial Summary</h3>
                        <div className="space-y-6">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Active Principal</p>
                                <p className="text-2xl font-black">${userData.Loans?.filter(l => l.status === 'approved' || l.status === 'active').reduce((acc, l) => acc + parseFloat(l.amount), 0).toLocaleString()}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800">
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Paid EMIs</p>
                                    <p className="text-lg font-bold text-emerald-400">{allSchedules.filter(s => s.status === 'paid').length}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Overdue</p>
                                    <p className="text-lg font-bold text-red-400">{allSchedules.filter(s => s.status === 'overdue').length}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Tabs */}
                    <div className="flex bg-white p-2 border border-slate-100 rounded-2xl shadow-sm">
                        {[
                            { id: 'portfolio', label: 'Lending Portfolio' },
                            { id: 'history', label: 'Financial History' },
                            { id: 'activity', label: 'User Activity' }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {activeTab === 'portfolio' && (
                        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
                            <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">Loan Applications</h3>
                                    <p className="text-sm text-slate-400">Detailed history of all requested products.</p>
                                </div>
                            </div>

                            <div className="divide-y divide-slate-50">
                                {userData.Loans?.length > 0 ? userData.Loans.map(loan => (
                                    <div key={loan.id} className="p-8 hover:bg-slate-50/50 transition-all group">
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="flex items-center space-x-4">
                                                <div className={`p-4 rounded-2xl ${loan.status === 'approved' || loan.status === 'active' ? 'bg-emerald-50 text-emerald-600' : loan.status === 'pending' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'}`}>
                                                    <Clock className="h-6 w-6" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{loan.LoanProduct?.name}</p>
                                                    <h4 className="text-xl font-black text-slate-900">${parseFloat(loan.amount).toLocaleString()}</h4>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${loan.status === 'approved' || loan.status === 'active' ? 'text-emerald-600 bg-emerald-50' : 'text-amber-600 bg-amber-50'}`}>
                                                    {loan.status}
                                                </div>
                                                <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-tighter">Due in {loan.LoanProduct?.duration_months} Months</p>
                                            </div>
                                        </div>

                                        {/* Repayment Mini Tracker */}
                                        {loan.RepaymentSchedules?.length > 0 && (
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center text-xs font-black text-slate-400 uppercase tracking-widest">
                                                    <span>Repayment Progress</span>
                                                    <span className="text-emerald-600">
                                                        {loan.RepaymentSchedules.filter(s => s.status === 'paid').length} / {loan.RepaymentSchedules.length} PAID
                                                    </span>
                                                </div>
                                                <div className="flex gap-1.5 overflow-x-auto pb-2">
                                                    {loan.RepaymentSchedules.map(s => (
                                                        <div key={s.id} className={`w-3 h-3 rounded-full flex-shrink-0 ${s.status === 'paid' ? 'bg-emerald-500' : s.status === 'overdue' ? 'bg-red-500' : 'bg-slate-100'}`} title={`EMI #${s.installment_no} - ${s.status}`}></div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )) : (
                                    <div className="p-20 text-center space-y-4">
                                        <AlertCircle className="h-10 w-10 text-slate-200 mx-auto" />
                                        <p className="text-sm font-bold text-slate-400">No loan applications found</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'history' && (
                        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                            {/* Repayment Schedule Tabular View */}
                            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                                <div className="p-8 border-b border-slate-100">
                                    <h3 className="text-lg font-bold text-slate-900">Upcoming & Past Installments</h3>
                                    <p className="text-sm text-slate-400">Complete breakdown of repayment obligations.</p>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-slate-50 border-b border-slate-100">
                                                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">EMI Details</th>
                                                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Due Date</th>
                                                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                                                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {allSchedules.sort((a, b) => new Date(a.due_date) - new Date(b.due_date)).map((s, i) => (
                                                <tr key={i} className={`hover:bg-slate-50/50 transition-colors ${s.status === 'overdue' ? 'bg-red-50/30' : ''}`}>
                                                    <td className="px-8 py-4">
                                                        <p className="text-xs font-bold text-slate-900">EMI #{s.installment_no}</p>
                                                        <p className="text-[10px] text-slate-400">{s.loan_product}</p>
                                                    </td>
                                                    <td className="px-8 py-4 text-xs font-bold text-slate-600">{new Date(s.due_date).toLocaleDateString()}</td>
                                                    <td className="px-8 py-4 text-xs font-black text-slate-900">${parseFloat(s.total_amount).toLocaleString()}</td>
                                                    <td className="px-8 py-4">
                                                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${s.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : s.status === 'overdue' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
                                                            {s.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                            {allSchedules.length === 0 && (
                                                <tr><td colSpan="4" className="px-8 py-10 text-center text-slate-400 italic">No schedules found</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Payment History View */}
                            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                                <div className="p-8 border-b border-slate-100">
                                    <h3 className="text-lg font-bold text-slate-900">Payment Transactions</h3>
                                    <p className="text-sm text-slate-400">Actual record of funds received from the customer.</p>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-slate-50 border-b border-slate-100">
                                                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                                                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount Paid</th>
                                                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {allPayments.sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date)).map((p, i) => (
                                                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-8 py-4">
                                                        <p className="text-xs font-bold text-slate-900">{new Date(p.payment_date).toLocaleDateString()}</p>
                                                        <p className="text-[10px] text-slate-400">{new Date(p.payment_date).toLocaleTimeString()}</p>
                                                    </td>
                                                    <td className="px-8 py-4 text-xs font-black text-emerald-600">+${parseFloat(p.amount_paid).toLocaleString()}</td>
                                                    <td className="px-8 py-4">
                                                        <span className="px-2 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-widest">
                                                            {p.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                            {allPayments.length === 0 && (
                                                <tr><td colSpan="3" className="px-8 py-10 text-center text-slate-400 italic">No payments recorded</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'activity' && (
                        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm p-8 animate-in slide-in-from-bottom-4 duration-500">
                            <h3 className="text-lg font-bold text-slate-900 mb-8">System Activity Logs</h3>
                            <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-100 before:to-transparent">
                                {userData.UserActivities?.length > 0 ? userData.UserActivities.map((activity, i) => (
                                    <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group select-none">
                                        {/* Dot */}
                                        <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-900 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                                        </div>
                                        {/* Card */}
                                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl bg-slate-50 border border-slate-100 shadow-sm">
                                            <div className="flex items-center justify-between space-x-2 mb-1">
                                                <div className="font-black text-slate-900 uppercase text-[10px] tracking-widest">{activity.action}</div>
                                                <time className="font-bold text-[10px] text-slate-400">{new Date(activity.created_at).toLocaleString()}</time>
                                            </div>
                                            <div className="text-slate-600 text-xs font-medium">{activity.description}</div>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="py-10 text-center text-slate-400 italic">No activity logs found for this user</div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserDetailView;
