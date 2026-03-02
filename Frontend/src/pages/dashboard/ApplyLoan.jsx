import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import {
  Calculator,
  ArrowRight,
  CheckCircle2,
  Loader2,
  FileCheck,
  Info
} from 'lucide-react';

const ApplyLoan = () => {
  const [loanTypes, setLoanTypes] = useState([]);
  const [formData, setFormData] = useState({
    loan_type_id: '',
    amount: ''
  });
  const [preview, setPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const { data } = await api.get('/loans/loan-types'); // Using correct endpoint for customers
        setLoanTypes(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchTypes();
  }, []);

  const handleCalculate = () => {
    if (!formData.loan_type_id || !formData.amount) return;

    const type = loanTypes.find(t => t.id === parseInt(formData.loan_type_id));
    if (!type) return;

    const principal = parseFloat(formData.amount);
    const monthlyRate = type.interest_rate / 12 / 100;
    const months = type.duration_months;

    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    const total = emi * months;

    setPreview({
      emi: emi.toFixed(2),
      total: total.toFixed(2),
      rate: type.interest_rate,
      duration: months
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await api.post('/loans/apply', formData);
      setIsSuccess(true);
      setTimeout(() => navigate('/dashboard/loans'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-10 text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center animate-bounce">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900">Application Submitted!</h2>
        <p className="text-slate-500 max-w-sm">Your loan application has been received and is being processed. Redirecting to your loans...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Apply for a New Loan</h1>
        <p className="text-slate-500">Calculate your EMI and submit your application in seconds.</p>
      </div>

      <div className="grid md:grid-cols-5 gap-8">
        <div className="md:col-span-3 bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Select Loan Type</label>
              <select
                required
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 font-medium"
                value={formData.loan_type_id}
                onChange={(e) => {
                  setFormData({ ...formData, loan_type_id: e.target.value });
                  setPreview(null);
                }}
              >
                <option value="">Choose a plan...</option>
                {loanTypes.map(type => (
                  <option key={type.id} value={type.id}>{type.name} ({type.interest_rate}% APR)</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Loan Amount ($)</label>
              <input
                type="number"
                required
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 font-medium"
                placeholder="e.g. 5000"
                value={formData.amount}
                onChange={(e) => {
                  setFormData({ ...formData, amount: e.target.value });
                  setPreview(null);
                }}
              />
            </div>

            {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

            <div className="flex space-x-4">
              <button
                type="button"
                onClick={handleCalculate}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold py-4 rounded-xl transition-all flex items-center justify-center space-x-2"
              >
                <Calculator className="h-5 w-5" />
                <span>Calculate EMI</span>
              </button>
              <button
                type="submit"
                disabled={isLoading || !preview}
                className="flex-[2] bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center space-x-2 shadow-lg shadow-primary-600/20"
              >
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <span>Apply Now</span>}
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </form>
        </div>

        <div className="md:col-span-2 space-y-6">
          {preview ? (
            <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-600/20 blur-3xl rounded-full"></div>
              <h3 className="text-xl font-bold flex items-center space-x-2 relative z-10">
                <FileCheck className="h-6 w-6 text-primary-400" />
                <span>Repayment Preview</span>
              </h3>

              <div className="space-y-4 relative z-10">
                <div className="flex justify-between border-b border-white/10 pb-4">
                  <span className="text-slate-400 text-sm">Monthly EMI</span>
                  <span className="text-2xl font-bold">${preview.emi}</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-4">
                  <span className="text-slate-400 text-sm">Interest Rate</span>
                  <span className="text-lg font-bold text-primary-400">{preview.rate}%</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-4">
                  <span className="text-slate-400 text-sm">Duration</span>
                  <span className="text-lg font-bold">{preview.duration} Months</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-white text-sm font-bold">Total Payable</span>
                  <span className="text-white font-black text-xl">${preview.total}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-primary-50 p-8 rounded-[2.5rem] border border-primary-100 flex flex-col items-center justify-center text-center space-y-4">
              <Info className="h-12 w-12 text-primary-400" />
              <p className="text-primary-800 font-medium">Select a plan and enter an amount to see your repayment schedule.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplyLoan;
