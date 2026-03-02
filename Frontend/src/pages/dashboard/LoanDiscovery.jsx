import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import EMIPlusCalculator from '../../components/common/EMIPlusCalculator';
import {
    Search,
    Filter,
    ArrowRight,
    CheckCircle2,
    Info,
    Briefcase,
    Home,
    Car,
    User,
    Zap,
    Loader2,
    ChevronRight,
    ArrowLeft,
    Sparkles,
    ShieldCheck,
    Clock,
    DollarSign
} from 'lucide-react';

const LoanDiscovery = () => {
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [filters, setFilters] = useState({
        minAmount: 0,
        maxRate: 20
    });
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const { data } = await api.get('/loans/categories');
                setCategories(data);
            } catch (err) {
                console.error('Failed to fetch categories', err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchCategories();
    }, []);

    const getIcon = (name) => {
        const n = name.toLowerCase();
        if (n.includes('home') || n.includes('mortgage') || n.includes('property')) return Home;
        if (n.includes('car') || n.includes('auto') || n.includes('vehicle')) return Car;
        if (n.includes('business') || n.includes('commercial')) return Briefcase;
        if (n.includes('personal') || n.includes('individual')) return User;
        return Sparkles;
    };

    const filteredCategories = (categories || []).filter(cat =>
        cat.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cat.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const activeProducts = selectedCategory?.LoanProducts?.filter(p =>
        parseFloat(p.interest_rate) <= filters.maxRate
    ) || [];

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary-600" />
                <p className="text-slate-500 font-bold animate-pulse">Curating your financial options...</p>
            </div>
        );
    }

    return (
        <div className="max-w-[1600px] mx-auto pb-24">
            {/* Header Section */}
            {!selectedCategory ? (
                <div className="mb-12 animate-in fade-in slide-in-from-top duration-700">
                    <div className="flex items-center space-x-3 mb-4">
                        <div className="h-1 w-12 bg-primary-600 rounded-full" />
                        <span className="text-primary-600 font-black uppercase tracking-[0.2em] text-xs">Financial Ecosystem</span>
                    </div>
                    <h1 className="text-5xl lg:text-7xl font-black text-slate-900 tracking-tight leading-[0.9]">
                        Find Your <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600">Perfect Match.</span>
                    </h1>
                    <p className="text-slate-500 text-xl mt-6 max-w-2xl font-medium leading-relaxed">
                        Navigate through our specialized loan categories to discover precision-engineered financial products designed for your success.
                    </p>

                    <div className="mt-10 flex flex-col md:flex-row gap-4 items-center">
                        <div className="relative flex-1 w-full group">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-400 group-focus-within:text-primary-600 transition-colors" />
                            <input
                                type="text"
                                placeholder="What are you looking for today? (e.g. Home, Business, Personal)"
                                className="w-full pl-14 pr-6 py-5 bg-white border-2 border-slate-100 rounded-[2rem] focus:outline-none focus:border-primary-500 focus:ring-8 focus:ring-primary-50 transition-all font-semibold text-slate-700 shadow-xl shadow-slate-200/50 text-lg"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            ) : (
                <div className="mb-12 flex items-center justify-between animate-in fade-in slide-in-from-left duration-500">
                    <div>
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className="flex items-center space-x-2 text-slate-500 hover:text-primary-600 font-bold mb-4 transition-colors group"
                        >
                            <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
                            <span>Back to Categories</span>
                        </button>
                        <h2 className="text-4xl font-black text-slate-900 flex items-center">
                            {selectedCategory.name}
                            <span className="ml-4 text-sm font-black bg-primary-100 text-primary-700 px-3 py-1 rounded-full uppercase">
                                {selectedCategory.LoanProducts?.length || 0} Products
                            </span>
                        </h2>
                    </div>

                    <div className="hidden lg:flex items-center space-x-6">
                        <div className="text-right">
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Starting Rate</p>
                            <p className="text-2xl font-black text-primary-600">
                                {selectedCategory.LoanProducts?.length > 0
                                    ? `${Math.min(...selectedCategory.LoanProducts.map(p => p.interest_rate))}%`
                                    : 'N/A'}
                            </p>
                        </div>
                        <div className="h-10 w-px bg-slate-200" />
                        <ShieldCheck className="h-10 w-10 text-emerald-500" />
                    </div>
                </div>
            )}

            <div className="grid lg:grid-cols-12 gap-10">
                {/* Main Content Area */}
                <div className="lg:col-span-8">
                    {!selectedCategory ? (
                        <div className="grid md:grid-cols-2 gap-8 animate-in fade-in zoom-in duration-500">
                            {filteredCategories.map(cat => {
                                const Icon = getIcon(cat.name);
                                return (
                                    <div
                                        key={cat.id}
                                        onClick={() => setSelectedCategory(cat)}
                                        className="group relative bg-white border-2 border-slate-50 rounded-[3rem] p-10 cursor-pointer hover:border-primary-500 active:scale-[0.98] transition-all overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary-100"
                                    >
                                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                            <Icon className="h-32 w-32" />
                                        </div>

                                        <div className="relative z-10">
                                            <div className="p-5 bg-slate-50 rounded-[1.5rem] w-fit group-hover:bg-primary-600 group-hover:text-white transition-all duration-500 mb-8 shadow-inner">
                                                <Icon className="h-8 w-8" />
                                            </div>

                                            <h3 className="text-2xl font-black text-slate-900 group-hover:text-primary-700 transition-colors uppercase tracking-tight">{cat.name}</h3>
                                            <p className="text-slate-500 mt-4 line-clamp-2 font-medium leading-relaxed">{cat.description}</p>

                                            <div className="mt-8 flex flex-wrap gap-2">
                                                {Array.isArray(cat.features) && cat.features.slice(0, 3).map((f, i) => (
                                                    <span key={i} className="text-[10px] font-black bg-slate-100 text-slate-500 px-3 py-1.5 rounded-xl uppercase tracking-wider group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
                                                        {f}
                                                    </span>
                                                ))}
                                            </div>

                                            <div className="mt-10 flex items-center text-primary-600 font-black text-sm group-hover:translate-x-2 transition-transform">
                                                <span>EXPLORE PRODUCTS</span>
                                                <ChevronRight className="h-5 w-5 ml-1" />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Product Filters */}
                            <div className="bg-slate-50 p-6 rounded-[2rem] flex flex-wrap gap-6 items-center mb-8 border border-slate-100">
                                <div className="flex items-center space-x-3">
                                    <Filter className="h-5 w-5 text-slate-400" />
                                    <span className="text-sm font-black text-slate-900 uppercase tracking-widest">Filter By:</span>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <span className="text-xs font-bold text-slate-500">Max Interest: {filters.maxRate}%</span>
                                    <input
                                        type="range"
                                        min="5"
                                        max="25"
                                        className="accent-primary-600"
                                        value={filters.maxRate}
                                        onChange={(e) => setFilters({ ...filters, maxRate: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-6">
                                {activeProducts.length > 0 ? activeProducts.map(product => (
                                    <div
                                        key={product.id}
                                        className="bg-white border-2 border-slate-50 rounded-[2.5rem] p-8 hover:border-emerald-500 transition-all flex flex-col md:flex-row gap-8 items-center group shadow-sm hover:shadow-xl hover:shadow-emerald-50"
                                    >
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-3 mb-2">
                                                <Zap className="h-5 w-5 text-primary-500 fill-primary-500" />
                                                <h4 className="text-2xl font-black text-slate-900">{product.name}</h4>
                                            </div>
                                            <p className="text-slate-500 font-medium mb-6">{product.description || 'Professional financial solution with competitive rates and flexible terms.'}</p>

                                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Interest Rate</p>
                                                    <p className="text-xl font-black text-slate-900">{product.interest_rate}% <span className="text-xs text-slate-400 font-bold">{product.interest_type}</span></p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Max Amount</p>
                                                    <p className="text-xl font-black text-slate-900">${(product.max_amount / 1000).toFixed(0)}k</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Tenure</p>
                                                    <p className="text-xl font-black text-slate-900">{product.duration_months} Mo</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Processing</p>
                                                    <p className="text-xl font-black text-slate-900">{product.processing_fee_percent}%</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="w-full md:w-auto">
                                            <button
                                                onClick={() => navigate('/dashboard/apply', { state: { loanProductId: product.id } })}
                                                className="w-full md:w-48 bg-slate-900 text-white font-black py-5 rounded-2xl hover:bg-emerald-600 transition-all shadow-xl shadow-slate-200 group-hover:shadow-emerald-200"
                                            >
                                                Apply Now
                                            </button>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="p-20 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                                        <Info className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                                        <p className="text-slate-500 font-bold text-lg">No products match your current filters.</p>
                                        <button
                                            onClick={() => setFilters({ minAmount: 0, maxRate: 20 })}
                                            className="mt-4 text-primary-600 font-black uppercase text-xs tracking-widest hover:underline"
                                        >
                                            Reset Filters
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar Utilities */}
                <div className="lg:col-span-4 space-y-10">
                    <div className="sticky top-10 space-y-10">
                        {/* Interactive Calculator */}
                        <div className="bg-white p-2 rounded-[3.2rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                            <EMIPlusCalculator />
                        </div>

                        {/* Trusted Banner */}
                        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-10 rounded-[3rem] text-white overflow-hidden relative group">
                            <Sparkles className="absolute top-0 right-0 h-40 w-40 text-white/5 -rotate-12 group-hover:rotate-0 transition-transform duration-700" />
                            <div className="relative z-10">
                                <div className="h-12 w-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6">
                                    <ShieldCheck className="h-7 w-7 text-primary-400" />
                                </div>
                                <h4 className="text-2xl font-black leading-tight">Secure <br />Processing</h4>
                                <p className="text-slate-400 mt-4 text-sm font-medium leading-relaxed">
                                    Your data is encrypted using military-grade AES-256 protocols. We prioritize your financial privacy.
                                </p>
                            </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100">
                                <div className="flex items-center space-x-2 text-emerald-600 mb-2">
                                    <Clock className="h-4 w-4" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Instant</span>
                                </div>
                                <p className="text-sm font-bold text-emerald-900">Pre-Approval <br />in 5 Mins</p>
                            </div>
                            <div className="bg-amber-50 p-6 rounded-[2rem] border border-amber-100">
                                <div className="flex items-center space-x-2 text-amber-600 mb-2">
                                    <DollarSign className="h-4 w-4" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Zero</span>
                                </div>
                                <p className="text-sm font-bold text-amber-900">Hidden Fees <br />Guaranteed</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoanDiscovery;
