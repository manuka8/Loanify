import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    User,
    MapPin,
    Briefcase,
    DollarSign,
    FileText,
    Upload,
    ChevronRight,
    ChevronLeft,
    CheckCircle2,
    Loader2,
    AlertCircle,
    FileCheck,
    Save,
    ClipboardCheck,
    CalendarDays,
    Zap,
    TrendingUp,
    Info
} from 'lucide-react';
import EMIPlusCalculator from '../../components/common/EMIPlusCalculator';

const steps = [
    { id: 1, title: 'Personal Info', icon: User },
    { id: 2, title: 'Income & Loan', icon: Briefcase },
    { id: 3, title: 'Documents', icon: FileText },
    { id: 4, title: 'Agreement', icon: ClipboardCheck },
    { id: 5, title: 'Confirmation', icon: CheckCircle2 }
];

const LoanApplicationWizard = () => {
    const location = useLocation();
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        loan_product_id: location.state?.loanProductId || '',
        amount: '',
        purpose: '',
        tenure: '',
        monthly_income: '',
        employment_status: '',
        collateral_info: '',
        agreed: false
    });

    const [categories, setCategories] = useState([]);
    const [loanProducts, setLoanProducts] = useState([]);
    const [documents, setDocuments] = useState([
        { type: 'id_proof', file: null, name: 'ID / Passport' },
        { type: 'income_proof', file: null, name: 'Income Proof / Pay Slip' }
    ]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [scoringResult, setScoringResult] = useState(null);
    const [error, setError] = useState('');
    const [showResumePrompt, setShowResumePrompt] = useState(false);
    const [draftData, setDraftData] = useState(null);

    const navigate = useNavigate();

    const handleFileChange = (idx, file) => {
        const newDocs = [...documents];
        newDocs[idx].file = file;
        // Simulate a file URL for the backend until a real storage integration is added
        newDocs[idx].file_url = `uploads/${file.name}`;
        setDocuments(newDocs);
    };

    const validateStep = () => {
        setError('');
        if (currentStep === 1) {
            if (!formData.purpose.trim()) {
                setError('Please state the purpose of the loan.');
                return false;
            }
        } else if (currentStep === 2) {
            if (!formData.employment_status) {
                setError('Please select your employment status.');
                return false;
            }
            if (!formData.monthly_income || parseFloat(formData.monthly_income) <= 0) {
                setError('Please enter a valid monthly income.');
                return false;
            }
            if (!formData.loan_product_id) {
                setError('Please select a loan product.');
                return false;
            }
            if (!formData.amount || parseFloat(formData.amount) <= 0) {
                setError('Please enter a valid loan amount.');
                return false;
            }
        } else if (currentStep === 3) {
            const uploadedCount = documents.filter(d => d.file).length;
            if (uploadedCount < documents.length) {
                setError('Please upload all required documents.');
                return false;
            }
        }
        return true;
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data } = await api.get('/loans/categories');
                setCategories(data);

                // Flatten products for easy search in wizard
                const allProducts = data.flatMap(cat => cat.LoanProducts);
                setLoanProducts(allProducts);

                const { data: draft } = await api.get('/drafts');
                if (draft) {
                    setDraftData(draft);
                    setShowResumePrompt(true);
                }
            } catch (err) {
                console.error('Initialization error', err);
            }
        };
        fetchData();
    }, []);

    const resumeDraft = () => {
        setFormData(draftData.draft_data);
        setCurrentStep(draftData.step_index);
        setShowResumePrompt(false);
    };

    const saveDraft = async (step = currentStep) => {
        setIsSaving(true);
        try {
            await api.post('/drafts', {
                step_index: step,
                draft_data: formData
            });
        } catch (err) {
            console.error('Failed to save draft', err);
        } finally {
            setIsSaving(false);
        }
    };

    const handleNext = () => {
        if (!validateStep()) return;
        const nextStep = Math.min(currentStep + 1, steps.length);
        setCurrentStep(nextStep);
        saveDraft(nextStep);
    };

    const handleBack = () => setCurrentStep(prev => Math.max(prev - 1, 1));

    const handleSubmit = async () => {
        if (!formData.agreed) {
            setError('Please accept the terms and conditions to proceed.');
            return;
        }
        setIsSubmitting(true);
        setError('');
        try {
            const submissionData = {
                ...formData,
                documents: documents.map(doc => ({
                    type: doc.type,
                    file_name: doc.file?.name || 'document.pdf',
                    file_url: doc.file_url || 'uploads/placeholder.pdf'
                }))
            };

            const { data } = await api.post('/loans/apply-advanced', submissionData);
            setScoringResult(data.scoring);
            await api.delete('/drafts');

            if (data.scoring.decision === 'rejected') {
                setError('Based on our automated scoring, your application might be rejected due to high risk.');
            } else {
                // Success - currentStep will be 5
                setCurrentStep(5);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit application');
        } finally {
            setIsSubmitting(false);
        }
    };

    const selectedLoanProduct = loanProducts.find(p => p.id === parseInt(formData.loan_product_id));

    const calculateProjectedEMI = () => {
        if (!selectedLoanProduct || !formData.amount) return 0;
        const r = parseFloat(selectedLoanProduct.interest_rate) / 12 / 100;
        const n = parseInt(selectedLoanProduct.duration_months);
        const p = parseFloat(formData.amount);
        if (isNaN(r) || isNaN(n) || isNaN(p) || r === 0) return (p / n).toFixed(2);
        const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        return emi.toFixed(2);
    };

    const projectedEMI = calculateProjectedEMI();

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            {/* Progress Stepper */}
            <div className="flex justify-between items-center bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-x-auto">
                {steps.map((step, idx) => (
                    <React.Fragment key={step.id}>
                        <div className={`flex flex-col items-center space-y-2 min-w-[100px] ${currentStep >= step.id ? 'text-primary-600' : 'text-slate-400'}`}>
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${currentStep >= step.id ? 'bg-primary-50 text-primary-600 shadow-sm' : 'bg-slate-50 text-slate-400'}`}>
                                <step.icon className="h-6 w-6" />
                            </div>
                            <span className="text-xs font-bold uppercase tracking-wider whitespace-nowrap">{step.title}</span>
                        </div>
                        {idx < steps.length - 1 && (
                            <div className={`flex-1 h-1 mx-4 rounded-full min-w-[40px] ${currentStep > step.id ? 'bg-primary-500' : 'bg-slate-100'}`}></div>
                        )}
                    </React.Fragment>
                ))}
            </div>

            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm min-h-[500px] flex flex-col">
                {currentStep === 1 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h2 className="text-2xl font-bold text-slate-900">Personal Information</h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="md:col-span-2 space-y-2">
                                <label className="text-sm font-bold text-slate-700">Loan Purpose</label>
                                <textarea
                                    placeholder="Briefly describe what the loan is for..."
                                    className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none h-24"
                                    value={formData.purpose}
                                    onChange={e => setFormData({ ...formData, purpose: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {currentStep === 2 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-slate-900">Financial & Product Selection</h2>
                            <div className="flex items-center space-x-2 text-xs font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-full">
                                <Zap className="h-4 w-4 text-emerald-500" />
                                <span>Real-time Quote</span>
                            </div>
                        </div>
                        <div className="grid lg:grid-cols-2 gap-12">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700">Employment Status</label>
                                    <select
                                        className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                                        value={formData.employment_status}
                                        onChange={e => setFormData({ ...formData, employment_status: e.target.value })}
                                    >
                                        <option value="">Select status...</option>
                                        <option value="employed">Employed</option>
                                        <option value="self_employed">Self Employed</option>
                                        <option value="retired">Retired</option>
                                        <option value="student">Student</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700">Monthly Net Income ($)</label>
                                    <input
                                        type="number"
                                        className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                                        value={formData.monthly_income}
                                        onChange={e => setFormData({ ...formData, monthly_income: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700">Select Loan Product</label>
                                    <select
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-primary-100 outline-none font-medium text-slate-700"
                                        value={formData.loan_product_id}
                                        onChange={(e) => setFormData({ ...formData, loan_product_id: e.target.value })}
                                    >
                                        <option value="">Select a product...</option>
                                        {loanProducts.map(p => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700">Requested Amount ($)</label>
                                    <input
                                        type="number"
                                        className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                                        value={formData.amount}
                                        onChange={e => setFormData({ ...formData, amount: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="bg-slate-50 rounded-[2.5rem] p-4 flex items-center justify-center border border-slate-200 shadow-inner">
                                <EMIPlusCalculator
                                    initialAmount={parseInt(formData.amount) || 10000}
                                    initialRate={parseFloat(selectedLoanProduct?.interest_rate) || 12}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {currentStep === 3 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                        <h2 className="text-2xl font-bold text-slate-900">Document Submission</h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            {documents.map((doc, idx) => (
                                <div key={idx} className={`p-8 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center space-y-4 hover:border-primary-500 transition-colors group ${doc.file ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white'}`}>
                                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all ${doc.file ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-50 text-slate-400 group-hover:bg-primary-50 group-hover:text-primary-600'}`}>
                                        {doc.file ? <FileCheck className="h-8 w-8" /> : <Upload className="h-8 w-8" />}
                                    </div>
                                    <div className="text-center">
                                        <p className="font-bold text-slate-900">{doc.name}</p>
                                        <p className="text-xs text-slate-500">{doc.file ? doc.file.name : 'PDF, PNG, JPG (Max 5MB)'}</p>
                                    </div>
                                    <input
                                        type="file"
                                        id={`file-${idx}`}
                                        className="hidden"
                                        onChange={(e) => handleFileChange(idx, e.target.files[0])}
                                    />
                                    <label
                                        htmlFor={`file-${idx}`}
                                        className={`cursor-pointer font-bold text-sm px-4 py-2 rounded-lg transition-all ${doc.file ? 'bg-emerald-600 text-white' : 'bg-primary-50 text-primary-600 hover:bg-primary-600 hover:text-white'}`}
                                    >
                                        {doc.file ? 'Change File' : 'Choose File'}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {currentStep === 4 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 pb-10">
                        <h2 className="text-2xl font-bold text-slate-900">Loan Agreement & Schedule</h2>

                        <div className="grid lg:grid-cols-5 gap-8">
                            <div className="lg:col-span-2 space-y-6">
                                <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 flex flex-col h-full">
                                    <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Financial Summary</h4>
                                    <div className="space-y-4 flex-1">
                                        {[
                                            { label: 'Loan Product', value: selectedLoanProduct?.name, icon: FileText },
                                            { label: 'Amount', value: `$${parseFloat(formData.amount).toLocaleString()}`, icon: DollarSign },
                                            { label: 'Tenure', value: `${selectedLoanProduct?.duration_months} Months`, icon: CalendarDays },
                                            { label: 'Interest Rate', value: `${selectedLoanProduct?.interest_rate}% p.a.`, icon: TrendingUp },
                                        ].map((item, i) => (
                                            <div key={i} className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100">
                                                <div className="flex items-center text-slate-500">
                                                    <item.icon className="h-4 w-4 mr-2" />
                                                    <span className="text-xs font-bold">{item.label}</span>
                                                </div>
                                                <span className="font-black text-slate-900">{item.value || 'N/A'}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-8 p-4 bg-primary-900 rounded-2xl text-white">
                                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-tighter opacity-60 mb-1">
                                            <span>Approx. Monthly EMI</span>
                                            <Info className="h-3 w-3" />
                                        </div>
                                        <div className="text-2xl font-black italic">${projectedEMI}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-3 space-y-6">
                                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                                    <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Projected Schedule Preview</span>
                                        <span className="text-[10px] font-bold text-slate-400">Reducing Balance</span>
                                    </div>
                                    <div className="p-2 h-[280px] overflow-y-auto divide-y divide-slate-50">
                                        {Array.from({ length: Math.min(parseInt(selectedLoanProduct?.duration_months) || 12, 12) }).map((_, i) => (
                                            <div key={i} className="p-4 flex justify-between items-center hover:bg-slate-50/50 transition-all">
                                                <div className="flex items-center space-x-3">
                                                    <span className="w-6 h-6 rounded-full bg-slate-100 text-[10px] flex items-center justify-center font-bold text-slate-400">#{i + 1}</span>
                                                    <span className="text-xs font-bold text-slate-900">Installment {i + 1}</span>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xs font-black text-slate-900">${projectedEMI}</p>
                                                    <p className="text-[10px] text-slate-400 font-bold">Principal + Interest</p>
                                                </div>
                                            </div>
                                        ))}
                                        {(parseInt(selectedLoanProduct?.duration_months) > 12) && (
                                            <div className="p-4 text-center">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">+{parseInt(selectedLoanProduct.duration_months) - 12} More Installments</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                                    <label className="flex items-start space-x-4 cursor-pointer group">
                                        <div className="mt-1">
                                            <input
                                                type="checkbox"
                                                className="w-5 h-5 rounded-lg border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                                                checked={formData.agreed}
                                                onChange={e => setFormData({ ...formData, agreed: e.target.checked })}
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-xs font-bold text-slate-900 group-hover:text-primary-600 transition-colors">I accept the Loan Agreement, Terms & Conditions, and Privacy Policy.</p>
                                            <p className="text-[10px] text-slate-400 mt-1">By checking this box, I acknowledge that the provided information is accurate and I authorize the credit assessment.</p>
                                        </div>
                                    </label>
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div className="p-4 bg-red-50 text-red-600 rounded-2xl flex items-center space-x-3 text-sm font-bold animate-shake mt-4">
                                <AlertCircle className="h-5 w-5 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}
                    </div>
                )}

                {currentStep === 5 && (
                    <div className="space-y-10 py-10 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-700">
                        <div className="relative">
                            <div className="absolute inset-0 bg-primary-100 blur-3xl opacity-30 rounded-full"></div>
                            <div className={`w-32 h-32 rounded-[2.5rem] flex items-center justify-center relative z-10 ${scoringResult?.decision === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                {scoringResult?.decision === 'rejected' ? <AlertCircle className="h-16 w-16" /> : <FileCheck className="h-16 w-16 animate-bounce" />}
                            </div>
                        </div>

                        <div className="max-w-md space-y-4">
                            <h2 className="text-3xl font-black text-slate-900">
                                {scoringResult?.decision === 'rejected' ? 'Application Flagged' : 'Application Received!'}
                            </h2>
                            <p className="text-slate-500 font-bold">
                                {scoringResult?.decision === 'rejected'
                                    ? 'Our automated system has flagged your application for manual review due to high risk factors.'
                                    : 'Success! Your eligibility score is high. We are now processing your disbursement request.'}
                            </p>
                            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 shadow-sm mt-4">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Credit Score Result</p>
                                <p className="text-4xl font-black text-slate-900">{scoringResult?.score || 0}<span className="text-slate-300 text-lg">/100</span></p>
                            </div>
                        </div>

                        <div className="w-full flex justify-center space-x-4">
                            <button onClick={() => navigate('/dashboard/loans')} className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-sm hover:scale-105 transition-all shadow-xl shadow-slate-900/20">
                                Go to My Loans
                            </button>
                        </div>
                    </div>
                )}

                {/* Resume Prompt Modal */}
                {showResumePrompt && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"></div>
                        <div className="bg-white rounded-[3rem] p-10 max-w-md w-full relative z-10 shadow-2xl animate-in fade-in zoom-in duration-300">
                            <div className="w-16 h-16 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mb-6">
                                <Save className="h-8 w-8" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900">Resume Application?</h3>
                            <p className="text-slate-500 font-bold mt-2">You have an incomplete application from your last visit. Would you like to continue where you left off?</p>
                            <div className="mt-8 grid grid-cols-2 gap-4">
                                <button onClick={() => setShowResumePrompt(false)} className="py-4 rounded-2xl font-black text-slate-500 border border-slate-100 hover:bg-slate-50 transition-all">Start New</button>
                                <button onClick={resumeDraft} className="py-4 rounded-2xl font-black text-white bg-primary-600 hover:bg-primary-700 transition-all shadow-lg shadow-primary-900/20">Resume</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="mt-auto pt-10 flex justify-between items-center">
                    <button
                        onClick={handleBack}
                        disabled={currentStep === 1 || currentStep === steps.length || isSubmitting}
                        className="flex items-center space-x-2 px-6 py-3 text-slate-600 font-bold hover:bg-slate-50 rounded-xl disabled:opacity-0 transition-all underline underline-offset-4"
                    >
                        <ChevronLeft className="h-5 w-5" />
                        <span>Back</span>
                    </button>

                    <div className="flex items-center space-x-4">
                        {(currentStep < steps.length - 1) && (
                            <button
                                onClick={() => saveDraft()}
                                disabled={isSaving}
                                className="px-6 py-3 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-primary-600 transition-all flex items-center"
                            >
                                {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                                <span>Save Draft</span>
                            </button>
                        )}

                        {currentStep < steps.length - 1 ? (
                            <button
                                onClick={handleNext}
                                className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold flex items-center space-x-2 hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"
                            >
                                <span>Continue</span>
                                <ChevronRight className="h-5 w-5" />
                            </button>
                        ) : currentStep === steps.length - 1 && (
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="bg-primary-600 text-white px-8 py-3 rounded-xl font-bold flex items-center space-x-2 hover:bg-primary-700 transition-all shadow-lg shadow-primary-600/20 disabled:bg-primary-300"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                        <span>Confirming...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>I Agree & Submit</span>
                                        <ChevronRight className="h-5 w-5" />
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoanApplicationWizard;
