import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    Plus,
    Pencil,
    Trash2,
    Percent,
    DollarSign,
    Calendar,
    Loader2,
    AlertCircle,
    X,
    Check,
    ChevronDown,
    ChevronUp,
    Briefcase,
    PlusCircle,
    Settings2,
    Info,
    Layout
} from 'lucide-react';

const LoanTypes = () => {
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [expandedCategory, setExpandedCategory] = useState(null);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showProductModal, setShowProductModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [editingProduct, setEditingProduct] = useState(null);

    // Category Form State
    const [categoryForm, setCategoryForm] = useState({
        name: '',
        description: '',
        features: '' // Will be parsed/stringified as JSON
    });

    // Product Form State
    const [productForm, setProductForm] = useState({
        category_id: '',
        name: '',
        description: '',
        interest_rate: '',
        min_amount: '',
        max_amount: '',
        duration_months: '',
        interest_type: 'fixed',
        processing_fee_percent: '1.00'
    });

    const fetchCategories = async () => {
        try {
            setIsLoading(true);
            const { data } = await api.get('/admin/categories');
            setCategories(data);
        } catch (err) {
            console.error('Failed to load categories', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // --- Category Actions ---
    const handleAddCategory = () => {
        setEditingCategory(null);
        setCategoryForm({ name: '', description: '', features: '' });
        setShowCategoryModal(true);
    };

    const handleEditCategory = (cat) => {
        setEditingCategory(cat);
        setCategoryForm({
            name: cat.name,
            description: cat.description,
            features: JSON.stringify(cat.features || [], null, 2)
        });
        setShowCategoryModal(true);
    };

    const saveCategory = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...categoryForm,
                features: categoryForm.features ? JSON.parse(categoryForm.features) : []
            };
            if (editingCategory) {
                await api.put(`/admin/categories/${editingCategory.id}`, payload);
            } else {
                await api.post('/admin/categories', payload);
            }
            fetchCategories();
            setShowCategoryModal(false);
        } catch (err) {
            alert('Error saving category: ' + err.message);
        }
    };

    const deleteCategory = async (id) => {
        if (!window.confirm('Delete category and all its products?')) return;
        await api.delete(`/admin/categories/${id}`);
        fetchCategories();
    };

    // --- Product Actions ---
    const handleAddProduct = (catId) => {
        setEditingProduct(null);
        setProductForm({
            category_id: catId,
            name: '',
            description: '',
            interest_rate: '',
            min_amount: '',
            max_amount: '',
            duration_months: '',
            interest_type: 'fixed',
            processing_fee_percent: '1.00'
        });
        setShowProductModal(true);
    };

    const handleEditProduct = (prod) => {
        setEditingProduct(prod);
        setProductForm({
            category_id: prod.category_id,
            name: prod.name,
            description: prod.description,
            interest_rate: prod.interest_rate,
            min_amount: prod.min_amount,
            max_amount: prod.max_amount,
            duration_months: prod.duration_months,
            interest_type: prod.interest_type,
            processing_fee_percent: prod.processing_fee_percent
        });
        setShowProductModal(true);
    };

    const saveProduct = async (e) => {
        e.preventDefault();
        try {
            if (editingProduct) {
                await api.put(`/admin/products/${editingProduct.id}`, productForm);
            } else {
                await api.post('/admin/products', productForm);
            }
            fetchCategories();
            setShowProductModal(false);
        } catch (err) {
            alert('Error saving product: ' + err.message);
        }
    };

    const deleteProduct = async (id) => {
        if (!window.confirm('Delete this product?')) return;
        await api.delete(`/admin/products/${id}`);
        fetchCategories();
    };

    return (
        <div className="space-y-8 pb-20">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Hierarchy Manager</h1>
                    <p className="text-slate-500 font-medium">Define loan categories and specific products available in the system.</p>
                </div>
                <button
                    onClick={handleAddCategory}
                    className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black flex items-center space-x-2 shadow-xl shadow-slate-200 transition-all hover:bg-primary-600 active:scale-95"
                >
                    <PlusSquare className="h-5 w-5" />
                    <span>Create Category</span>
                </button>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-primary-600" /></div>
            ) : (
                <div className="space-y-6">
                    {categories.map(cat => (
                        <div key={cat.id} className="bg-white border-2 border-slate-50 rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-xl transition-all">
                            {/* Category Header */}
                            <div className="p-8 flex items-center justify-between bg-slate-50/50">
                                <div className="flex items-center space-x-6">
                                    <div className="p-4 bg-white rounded-2xl shadow-inner text-primary-600">
                                        <Layout className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-900">{cat.name}</h3>
                                        <p className="text-sm text-slate-500 font-medium">{cat.description}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <button onClick={() => handleEditCategory(cat)} className="p-3 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-primary-600 transition-colors shadow-sm">
                                        <Pencil className="h-4 w-4" />
                                    </button>
                                    <button onClick={() => deleteCategory(cat.id)} className="p-3 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-red-600 transition-colors shadow-sm">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                    <div className="h-8 w-px bg-slate-200 mx-2" />
                                    <button
                                        onClick={() => setExpandedCategory(expandedCategory === cat.id ? null : cat.id)}
                                        className="flex items-center space-x-2 bg-slate-900 text-white px-5 py-3 rounded-xl font-bold text-xs"
                                    >
                                        <span>{cat.LoanProducts?.length || 0} Products</span>
                                        {expandedCategory === cat.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>

                            {/* Products List */}
                            {expandedCategory === cat.id && (
                                <div className="p-8 space-y-4 bg-white animate-in slide-in-from-top-4 duration-300">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {cat.LoanProducts?.map(prod => (
                                            <div key={prod.id} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 relative group">
                                                <div className="absolute top-4 right-4 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => handleEditProduct(prod)} className="p-2 bg-white rounded-lg text-slate-400 hover:text-primary-600 shadow-sm border border-slate-100"><Pencil className="h-3 w-3" /></button>
                                                    <button onClick={() => deleteProduct(prod.id)} className="p-2 bg-white rounded-lg text-slate-400 hover:text-red-600 shadow-sm border border-slate-100"><Trash2 className="h-3 w-3" /></button>
                                                </div>
                                                <h4 className="font-black text-slate-900 truncate pr-16">{prod.name}</h4>
                                                <div className="mt-4 grid grid-cols-2 gap-4">
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rate</p>
                                                        <p className="text-sm font-black text-primary-600">{prod.interest_rate}%</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Max</p>
                                                        <p className="text-sm font-black text-slate-900">${(prod.max_amount / 1000).toFixed(0)}k</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => handleAddProduct(cat.id)}
                                            className="p-6 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-slate-400 hover:border-primary-500 hover:text-primary-600 transition-all bg-slate-50/30"
                                        >
                                            <PlusCircle className="h-8 w-8 mb-2" />
                                            <span className="text-xs font-black uppercase tracking-widest">Add Product</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Category Modal */}
            {showCategoryModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowCategoryModal(false)}></div>
                    <form onSubmit={saveCategory} className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                            <h2 className="text-2xl font-black text-slate-900">{editingCategory ? 'Edit Category' : 'New Category'}</h2>
                            <button type="button" onClick={() => setShowCategoryModal(false)} className="p-2 hover:bg-white rounded-full transition-colors"><X className="h-6 w-6 text-slate-400" /></button>
                        </div>
                        <div className="p-10 space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Category Name</label>
                                <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-primary-50" value={categoryForm.name} onChange={e => setCategoryForm({ ...categoryForm, name: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Description</label>
                                <textarea required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-primary-50 h-24" value={categoryForm.description} onChange={e => setCategoryForm({ ...categoryForm, description: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Features (JSON Array)</label>
                                <textarea placeholder='["Fast Approval", "No Collateral"]' className="w-full p-4 bg-slate-900 text-primary-400 border border-slate-800 rounded-2xl font-mono text-xs outline-none focus:ring-4 focus:ring-primary-900/50 h-32" value={categoryForm.features} onChange={e => setCategoryForm({ ...categoryForm, features: e.target.value })} />
                            </div>
                            <button type="submit" className="w-full bg-primary-600 text-white py-5 rounded-2xl font-black shadow-xl shadow-primary-600/20 active:scale-95 transition-all">SAVE CATEGORY</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Product Modal */}
            {showProductModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowProductModal(false)}></div>
                    <form onSubmit={saveProduct} className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                            <h2 className="text-2xl font-black text-slate-900">{editingProduct ? 'Edit Product' : 'New Product'}</h2>
                            <button type="button" onClick={() => setShowProductModal(false)} className="p-2 hover:bg-white rounded-full transition-colors"><X className="h-6 w-6 text-slate-400" /></button>
                        </div>
                        <div className="p-10 grid md:grid-cols-2 gap-8 max-h-[70vh] overflow-y-auto">
                            <div className="space-y-2 md:col-span-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Product Name</label>
                                <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-primary-50" value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Interest Rate (%)</label>
                                <input type="number" step="0.01" required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold" value={productForm.interest_rate} onChange={e => setProductForm({ ...productForm, interest_rate: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Duration (Months)</label>
                                <input type="number" required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold" value={productForm.duration_months} onChange={e => setProductForm({ ...productForm, duration_months: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Min Amount ($)</label>
                                <input type="number" required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold" value={productForm.min_amount} onChange={e => setProductForm({ ...productForm, min_amount: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Max Amount ($)</label>
                                <input type="number" required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold" value={productForm.max_amount} onChange={e => setProductForm({ ...productForm, max_amount: e.target.value })} />
                            </div>
                            <button type="submit" className="md:col-span-2 bg-slate-900 text-white py-5 rounded-2xl font-black shadow-xl active:scale-95 transition-all">SAVE PRODUCT</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

// Simple utility component used but missing in local scope
const PlusSquare = ({ className }) => <PlusCircle className={className} />;

export default LoanTypes;
