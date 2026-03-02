import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    CheckCircle,
    XCircle,
    Clock,
    DollarSign,
    Loader2,
    Search,
    Filter,
    Eye,
    X,
    User,
    Calendar,
    Briefcase,
    FileText,
    ShieldCheck,
    TrendingUp,
    AlertCircle,
    ChevronRight,
    CreditCard,
    BarChart2,
    Info
} from 'lucide-react';

const statusColors = {
    approved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    rejected: 'bg-red-100 text-red-700 border-red-200',
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    active: 'bg-blue-100 text-blue-700 border-blue-200',
    completed: 'bg-slate-100 text-slate-600 border-slate-200',
};

const kycColors = {
    verified: 'text-emerald-600',
    pending: 'text-amber-600',
    rejected: 'text-red-600',
};

const DetailRow = ({ icon: Icon, label, value, highlight }) => (
    <div className="flex justify-between items-center py-3 border-b border-slate-50 last:border-0">
        <div className="flex items-center space-x-2 text-slate-500">
            <Icon className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
        </div>
        <span className={`font-bold text-sm text-right ${highlight || 'text-slate-900'}`}>
            {value ?? <span className="text-slate-300 italic">N/A</span>}
        </span>
    </div>
);

const ScoreBadge = ({ score }) => {
    const color = score >= 70 ? 'text-emerald-600 bg-emerald-50' : score >= 40 ? 'text-amber-600 bg-amber-50' : 'text-red-600 bg-red-50';
    return (
        <div className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-full ${color}`}>
            <BarChart2 className="h-4 w-4" />
            <span className="font-black text-sm">{score ?? '—'} / 100</span>
        </div>
    );
};

const LoanDetailModal = ({ loan, onClose, onApprove, onReject, isUpdating }) => {
    const [activeTab, setActiveTab] = useState('overview');

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'customer', label: 'Customer' },
        { id: 'documents', label: 'Documents' },
        { id: 'schedule', label: 'Repayment' },
    ];

    const emi = (() => {
        if (!loan.LoanProduct || !loan.amount) return 0;
        const r = parseFloat(loan.interest_rate) / 12 / 100;
        const n = parseInt(loan.LoanProduct.duration_months);
        const p = parseFloat(loan.amount);
        if (!r || !n || !p) return 0;
        return ((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)).toFixed(2);
    })();

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[3rem] shadow-2xl animate-in fade-in zoom-in-95 duration-300 flex flex-col">

                {/* Header */}
                <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-8 border-b border-slate-100 rounded-t-[3rem]">
                    <div>
                        <div className="flex items-center space-x-3">
                            <h2 className="text-2xl font-black text-slate-900">Application #{loan.id}</h2>
                            <span className={`px-3 py-1 text-xs font-black uppercase tracking-wider rounded-full border ${statusColors[loan.status] || statusColors.pending}`}>
                                {loan.status}
                            </span>
                        </div>
                        <p className="text-slate-500 text-sm font-medium mt-1">
                            Submitted: {loan.created_at ? new Date(loan.created_at).toLocaleString() : 'Unknown'}
                        </p>
                    </div>
                    <button onClick={onClose} className="p-3 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-all">
                        <X className="h-5 w-5 text-slate-600" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-slate-100 px-8">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-5 py-4 text-sm font-bold uppercase tracking-wider border-b-2 transition-all ${activeTab === tab.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-400 hover:text-slate-700'}`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Body */}
                <div className="p-8 flex-1">

                    {/* OVERVIEW TAB */}
                    {activeTab === 'overview' && (
                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Loan Info */}
                            <div className="bg-slate-50 rounded-[2rem] p-6 space-y-1">
                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Loan Details</h4>
                                <DetailRow icon={FileText} label="Product" value={loan.LoanProduct?.name} />
                                <DetailRow icon={DollarSign} label="Requested Amount" value={`$${parseFloat(loan.amount || 0).toLocaleString()}`} highlight="text-primary-600" />
                                <DetailRow icon={TrendingUp} label="Interest Rate" value={`${loan.interest_rate}% p.a.`} />
                                <DetailRow icon={Calendar} label="Duration" value={loan.LoanProduct?.duration_months ? `${loan.LoanProduct.duration_months} months` : null} />
                                <DetailRow icon={CreditCard} label="Processing Fee" value={loan.origination_fee ? `$${parseFloat(loan.origination_fee).toFixed(2)}` : null} />
                                <DetailRow icon={Calendar} label="Start Date" value={loan.start_date ? new Date(loan.start_date).toLocaleDateString() : 'Not yet set'} />
                                <DetailRow icon={Info} label="Purpose" value={loan.purpose} />
                            </div>
                            {/* Summary & Score */}
                            <div className="space-y-4">
                                <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2rem] p-6 text-white">
                                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Estimated Monthly EMI</p>
                                    <p className="text-4xl font-black">${emi}</p>
                                    <p className="text-xs text-slate-400 mt-1">Over {loan.LoanProduct?.duration_months || '?'} months</p>
                                </div>
                                <div className="bg-slate-50 rounded-[2rem] p-6">
                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Credit Assessment</p>
                                    <ScoreBadge score={loan.User?.credit_score} />
                                    <div className="mt-4 grid grid-cols-2 gap-3">
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">KYC Status</p>
                                            <p className={`font-black capitalize ${kycColors[loan.User?.kyc_status] || 'text-slate-700'}`}>
                                                {loan.User?.kyc_status || 'Unknown'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">Category</p>
                                            <p className="font-black text-slate-700">{loan.LoanProduct?.LoanCategory?.name || 'N/A'}</p>
                                        </div>
                                    </div>
                                    {loan.collateral_info && (
                                        <div className="mt-4 p-3 bg-white rounded-xl border border-slate-100">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Collateral</p>
                                            <p className="text-sm text-slate-700 font-medium">{loan.collateral_info}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* CUSTOMER TAB */}
                    {activeTab === 'customer' && (
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="bg-slate-50 rounded-[2rem] p-6 flex flex-col items-center text-center">
                                <div className="w-20 h-20 bg-primary-100 text-primary-600 rounded-[1.5rem] flex items-center justify-center text-3xl font-black mb-4">
                                    {loan.User?.full_name?.charAt(0) || '?'}
                                </div>
                                <h3 className="text-xl font-black text-slate-900">{loan.User?.full_name}</h3>
                                <p className="text-slate-500 font-medium">{loan.User?.email}</p>
                                {loan.User?.phone && <p className="text-slate-500 text-sm">{loan.User.phone}</p>}
                            </div>
                            <div className="bg-slate-50 rounded-[2rem] p-6">
                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Account Info</h4>
                                <DetailRow icon={User} label="Member Since" value={loan.User?.created_at ? new Date(loan.User.created_at).toLocaleDateString() : 'N/A'} />
                                <DetailRow icon={ShieldCheck} label="KYC Status" value={loan.User?.kyc_status} highlight={kycColors[loan.User?.kyc_status]} />
                                <DetailRow icon={BarChart2} label="Credit Score" value={loan.User?.credit_score ?? 'Not evaluated'} />
                            </div>
                        </div>
                    )}

                    {/* DOCUMENTS TAB */}
                    {activeTab === 'documents' && (
                        <div>
                            {loan.Documents && loan.Documents.length > 0 ? (
                                <div className="grid md:grid-cols-2 gap-4">
                                    {loan.Documents.map((doc, i) => (
                                        <div key={i} className="flex items-center space-x-4 p-5 bg-slate-50 rounded-[1.5rem] border border-slate-100">
                                            <div className="p-3 bg-primary-50 text-primary-600 rounded-xl">
                                                <FileText className="h-5 w-5" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-slate-900 capitalize">{doc.type?.replace('_', ' ')}</p>
                                                <p className="text-xs text-slate-500 truncate">{doc.file_name}</p>
                                            </div>
                                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${doc.status === 'verified' ? 'bg-emerald-100 text-emerald-700' : doc.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                                                {doc.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-16 flex flex-col items-center text-slate-400">
                                    <FileText className="h-12 w-12 mb-3" />
                                    <p className="font-bold">No documents uploaded</p>
                                    <p className="text-sm">The customer has not submitted any documents yet.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* SCHEDULE TAB */}
                    {activeTab === 'schedule' && (
                        <div>
                            {loan.RepaymentSchedules && loan.RepaymentSchedules.length > 0 ? (
                                <div className="rounded-[2rem] overflow-hidden border border-slate-100">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-50">
                                            <tr>
                                                <th className="px-5 py-4 font-bold text-slate-700">#</th>
                                                <th className="px-5 py-4 font-bold text-slate-700">Due Date</th>
                                                <th className="px-5 py-4 font-bold text-slate-700">Principal</th>
                                                <th className="px-5 py-4 font-bold text-slate-700">Interest</th>
                                                <th className="px-5 py-4 font-bold text-slate-700">Total EMI</th>
                                                <th className="px-5 py-4 font-bold text-slate-700">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {loan.RepaymentSchedules.map(item => (
                                                <tr key={item.id} className={`${item.status === 'overdue' ? 'bg-red-50' : 'hover:bg-slate-50/50'} transition-colors`}>
                                                    <td className="px-5 py-4 font-bold text-slate-400">{item.installment_no}</td>
                                                    <td className="px-5 py-4 text-slate-700">{item.due_date ? new Date(item.due_date).toLocaleDateString() : '—'}</td>
                                                    <td className="px-5 py-4 font-medium">${parseFloat(item.principal_amount || 0).toFixed(2)}</td>
                                                    <td className="px-5 py-4 font-medium text-primary-600">${parseFloat(item.interest_amount || 0).toFixed(2)}</td>
                                                    <td className="px-5 py-4 font-black">${parseFloat(item.total_amount || 0).toFixed(2)}</td>
                                                    <td className="px-5 py-4">
                                                        <span className={`px-2 py-1 text-xs font-bold rounded-full capitalize ${statusColors[item.status] || 'bg-slate-100 text-slate-600'}`}>
                                                            {item.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="py-16 flex flex-col items-center text-slate-400">
                                    <Calendar className="h-12 w-12 mb-3" />
                                    <p className="font-bold">No repayment schedule generated</p>
                                    <p className="text-sm">The schedule will be created upon loan approval.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                {loan.status === 'pending' && (
                    <div className="sticky bottom-0 bg-white border-t border-slate-100 p-6 flex justify-end space-x-4 rounded-b-[3rem]">
                        <button
                            onClick={() => onReject(loan.id)}
                            disabled={isUpdating}
                            className="flex items-center space-x-2 px-6 py-3 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white font-bold rounded-xl transition-all disabled:opacity-50"
                        >
                            <XCircle className="h-5 w-5" />
                            <span>Reject Application</span>
                        </button>
                        <button
                            onClick={() => onApprove(loan.id)}
                            disabled={isUpdating}
                            className="flex items-center space-x-2 px-8 py-3 bg-emerald-600 text-white hover:bg-emerald-700 font-bold rounded-xl transition-all shadow-lg shadow-emerald-200 disabled:opacity-50"
                        >
                            {isUpdating ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle className="h-5 w-5" />}
                            <span>Approve Application</span>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

const ManageLoans = () => {
    const [loans, setLoans] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLoan, setSelectedLoan] = useState(null);
    const [isModalLoading, setIsModalLoading] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [error, setError] = useState('');

    const fetchLoans = async () => {
        try {
            setIsLoading(true);
            const { data } = await api.get('/admin/loans');
            setLoans(data);
        } catch (err) {
            setError('Failed to load loan applications.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchLoans();
    }, []);

    const handleViewLoan = async (id) => {
        try {
            setIsModalLoading(true);
            const { data } = await api.get(`/admin/loans/${id}`);
            setSelectedLoan(data);
        } catch (err) {
            alert('Failed to load loan details.');
        } finally {
            setIsModalLoading(false);
        }
    };

    const handleUpdateStatus = async (id, status) => {
        setIsUpdating(true);
        try {
            await api.put(`/admin/loans/${id}/status`, { status });
            setLoans(prev => prev.map(l => l.id === id ? { ...l, status } : l));
            if (selectedLoan?.id === id) {
                setSelectedLoan(prev => ({ ...prev, status }));
            }
        } catch (err) {
            alert('Failed to update loan status. Please try again.');
        } finally {
            setIsUpdating(false);
        }
    };

    const filteredLoans = loans.filter(loan => {
        const matchesFilter = filterStatus === 'all' || loan.status === filterStatus;
        const term = searchTerm.toLowerCase();
        const matchesSearch = !term ||
            loan.User?.full_name?.toLowerCase().includes(term) ||
            loan.User?.email?.toLowerCase().includes(term) ||
            loan.LoanProduct?.name?.toLowerCase().includes(term);
        return matchesFilter && matchesSearch;
    });

    const stats = {
        total: loans.length,
        pending: loans.filter(l => l.status === 'pending').length,
        approved: loans.filter(l => l.status === 'approved').length,
        rejected: loans.filter(l => l.status === 'rejected').length,
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-black text-slate-900">Loan Request Management</h1>
                <p className="text-slate-500 mt-1">Review complete application details and approve or reject loan requests.</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total', value: stats.total, color: 'bg-slate-50 text-slate-700', dot: 'bg-slate-400' },
                    { label: 'Pending', value: stats.pending, color: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
                    { label: 'Approved', value: stats.approved, color: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
                    { label: 'Rejected', value: stats.rejected, color: 'bg-red-50 text-red-700', dot: 'bg-red-500' },
                ].map(s => (
                    <div key={s.label} className={`${s.color} p-5 rounded-[1.5rem] flex items-center space-x-4`}>
                        <div className={`w-3 h-3 rounded-full ${s.dot}`} />
                        <div>
                            <p className="text-2xl font-black">{s.value}</p>
                            <p className="text-xs font-bold uppercase tracking-wider opacity-70">{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 items-center bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by customer name, email, or loan type..."
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 font-medium"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex items-center space-x-2 w-full md:w-auto">
                    <Filter className="h-5 w-5 text-slate-400" />
                    <select
                        className="flex-1 md:flex-none px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 font-medium text-slate-700"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending Review</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
            </div>

            {error && (
                <div className="flex items-center space-x-3 p-4 bg-red-50 text-red-700 rounded-2xl">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <p className="font-bold text-sm">{error}</p>
                </div>
            )}

            {/* Table */}
            {isLoading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="h-10 w-10 text-primary-500 animate-spin" />
                </div>
            ) : (
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100">
                                    <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-wider">Customer</th>
                                    <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-wider">Loan Product</th>
                                    <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-wider">Amount</th>
                                    <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-wider">Interest</th>
                                    <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-wider">Applied</th>
                                    <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-wider">Status</th>
                                    <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredLoans.map((loan) => (
                                    <tr key={loan.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center font-black text-sm shrink-0">
                                                    {loan.User?.full_name?.charAt(0) || '?'}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900 text-sm">{loan.User?.full_name || 'Unknown'}</p>
                                                    <p className="text-xs text-slate-400">{loan.User?.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <p className="font-bold text-slate-700 text-sm">{loan.LoanProduct?.name || 'N/A'}</p>
                                            <p className="text-xs text-slate-400">{loan.LoanProduct?.LoanCategory?.name}</p>
                                        </td>
                                        <td className="px-8 py-5 font-black text-slate-900">${parseFloat(loan.amount || 0).toLocaleString()}</td>
                                        <td className="px-8 py-5 font-bold text-primary-600">{loan.interest_rate}%</td>
                                        <td className="px-8 py-5 text-sm text-slate-500">
                                            {loan.created_at ? new Date(loan.created_at).toLocaleDateString() : '—'}
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border ${statusColors[loan.status] || statusColors.pending}`}>
                                                {loan.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    onClick={() => handleViewLoan(loan.id)}
                                                    className="flex items-center space-x-1.5 px-3 py-2 text-xs font-black bg-slate-100 text-slate-600 hover:bg-primary-600 hover:text-white rounded-xl transition-all"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                    <span>View</span>
                                                </button>
                                                {loan.status === 'pending' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleUpdateStatus(loan.id, 'approved')}
                                                            className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-xl transition-all"
                                                            title="Approve"
                                                        >
                                                            <CheckCircle className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleUpdateStatus(loan.id, 'rejected')}
                                                            className="p-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-xl transition-all"
                                                            title="Reject"
                                                        >
                                                            <XCircle className="h-4 w-4" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredLoans.length === 0 && (
                        <div className="py-20 flex flex-col items-center justify-center text-slate-400">
                            <Clock className="h-12 w-12 mb-4" />
                            <p className="font-bold text-lg">No loan requests found</p>
                            <p className="text-sm">Try adjusting your filters or search term.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Modal loading spinner */}
            {isModalLoading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
                    <Loader2 className="h-12 w-12 text-white animate-spin" />
                </div>
            )}

            {/* Detail Modal */}
            {selectedLoan && !isModalLoading && (
                <LoanDetailModal
                    loan={selectedLoan}
                    onClose={() => setSelectedLoan(null)}
                    onApprove={(id) => handleUpdateStatus(id, 'approved')}
                    onReject={(id) => handleUpdateStatus(id, 'rejected')}
                    isUpdating={isUpdating}
                />
            )}
        </div>
    );
};

export default ManageLoans;
