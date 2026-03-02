import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Loader2,
  Calendar,
  AlertCircle
} from 'lucide-react';
import LoanRepaymentSchedule from './LoanRepaymentSchedule';

const MyLoans = () => {
  const [loans, setLoans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLoanId, setSelectedLoanId] = useState(null);

  useEffect(() => {
    const fetchLoans = async () => {
      try {
        setIsLoading(true);
        const { data } = await api.get('/loans/my-loans');
        setLoans(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLoans();
  }, []);

  if (selectedLoanId) {
    return <LoanRepaymentSchedule loanId={selectedLoanId} onBack={() => setSelectedLoanId(null)} />;
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
      case 'pending': return <Clock className="h-5 w-5 text-amber-500" />;
      case 'rejected': return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <FileText className="h-5 w-5 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Your Loans</h1>
        <p className="text-slate-500">Track and manage all your loan applications.</p>
      </div>

      <div className="grid gap-6">
        {loading ? (
          <p>Loading your loans...</p>
        ) : loans.length === 0 ? (
          <div className="bg-white p-20 rounded-[2.5rem] border border-slate-100 text-center text-slate-400">
            No loans found. Why not apply for one?
          </div>
        ) : (
          loans.map((loan) => (
            <div key={loan.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-wrap items-center justify-between gap-8">
              <div className="flex items-center space-x-6">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-primary-600">
                  <Landmark className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{loan.LoanType?.name || 'Loan Application'}</h3>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Applied on {new Date(loan.created_at).toLocaleDateString()}</span>
                    {(loan.status === 'approved' || loan.status === 'active' || loan.status === 'completed') && (
                      <button
                        onClick={() => setSelectedLoanId(loan.id)}
                        className="text-primary-600 font-bold text-sm flex items-center hover:translate-x-1 transition-transform"
                      >
                        <span>View Schedule</span>
                        <ArrowRight className="h-4 w-4 ml-1" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Amount</p>
                  <p className="text-xl font-black text-slate-900">${parseFloat(loan.amount).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Interest</p>
                  <p className="text-xl font-black text-slate-900">{loan.interest_rate}%</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">EMI</p>
                  <p className="text-xl font-black text-slate-900">${(parseFloat(loan.total_payable) / (loan.LoanType?.duration_months || 12)).toFixed(2)}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 bg-slate-50 px-6 py-3 rounded-2xl border border-slate-100">
                {getStatusIcon(loan.status)}
                <span className="font-bold text-slate-700 capitalize">{loan.status}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const Landmark = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 18 0" /><path d="m3 7 9-4 9 4" /><path d="m5 21 0-14" /><path d="m19 21 0-14" /><path d="m9 21 0-14" /><path d="m15 21 0-14" /></svg>
);

export default MyLoans;
