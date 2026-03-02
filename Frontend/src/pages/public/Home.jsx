import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, BarChart3, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';

const Home = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden bg-slate-900 text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=2000')] bg-cover bg-center opacity-20"></div>
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="lg:w-2/3">
            <h1 className="text-5xl lg:text-7xl font-extrabold mb-6 leading-tight">
              Modern Loans for <br />
              <span className="text-primary-400">Modern Banking</span>
            </h1>
            <p className="text-xl text-slate-300 mb-10 max-w-2xl">
              Experience the fastest, most secure loan management system. Get approved in minutes, track your progress, and manage your finances with Loanify.
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <Link to="/register" className="bg-primary-500 hover:bg-primary-600 px-8 py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center space-x-2 shadow-lg shadow-primary-500/20">
                <span>Get Started Now</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to="/about" className="bg-white/10 hover:bg-white/20 backdrop-blur-md px-8 py-4 rounded-xl font-bold text-lg transition-all border border-white/20 text-center">
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
            <div>
              <p className="text-4xl font-bold mb-1">$2B+</p>
              <p className="text-primary-100 opacity-80">Loans Distributed</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-1">500k+</p>
              <p className="text-primary-100 opacity-80">Active Users</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-1">99.9%</p>
              <p className="text-primary-100 opacity-80">Client Satisfaction</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-1">24/7</p>
              <p className="text-primary-100 opacity-80">Expert Support</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Why Choose Loanify?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">We provide the most robust and transparent financial tools in the industry, designed to empower your financial future.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300">
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-6">
                <ShieldCheck className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-slate-900">Secure & Robust</h3>
              <p className="text-slate-600">High-grade encryption and secure infrastructure to keep your financial data safe at all times.</p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300">
              <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mb-6">
                <Zap className="h-8 w-8 text-amber-600" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-slate-900">Instant Approval</h3>
              <p className="text-slate-600">Our advanced algorithms process your application in real-time, providing near-instant feedback.</p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300">
              <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6">
                <BarChart3 className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-slate-900">Smart Analytics</h3>
              <p className="text-slate-600">Get deep insights into your loan status, payments, and interest with professional data visualization.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-slate-900 rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/20 blur-[100px] rounded-full"></div>
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-8">Ready to grow your finances?</h2>
              <div className="flex flex-wrap justify-center gap-6 mb-12">
                <div className="flex items-center space-x-2 text-slate-300">
                  <CheckCircle2 className="h-5 w-5 text-primary-400" />
                  <span>No Hidden Fees</span>
                </div>
                <div className="flex items-center space-x-2 text-slate-300">
                  <CheckCircle2 className="h-5 w-5 text-primary-400" />
                  <span>Transparent Rates</span>
                </div>
                <div className="flex items-center space-x-2 text-slate-300">
                  <CheckCircle2 className="h-5 w-5 text-primary-400" />
                  <span>Flexible Terms</span>
                </div>
              </div>
              <Link to="/register" className="inline-block bg-white text-slate-900 px-10 py-4 rounded-xl font-bold text-lg hover:bg-slate-100 transition-colors">
                Apply for Loan
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
