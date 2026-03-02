import React from 'react';

const About = () => {
  return (
    <div className="bg-white min-h-screen">
      <div className="bg-slate-50 py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold text-slate-900 mb-6">Empowering Financial Freedom</h1>
          <p className="text-xl text-slate-600">At Loanify, we believe everyone deserves access to fair and transparent financial services. Our mission is to simplify the loan process through innovation and technology.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-24">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <img 
              src="https://images.unsplash.com/photo-1553729459-efe14ef6055d?q=80&w=1000" 
              alt="Banking" 
              className="rounded-3xl shadow-2xl"
            />
          </div>
          <div className="space-y-8">
            <h2 className="text-3xl font-bold text-slate-900">Our Vision & Values</h2>
            <div className="space-y-6">
              <div className="flex space-x-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-primary-600 font-bold">1</span>
                </div>
                <div>
                  <h4 className="font-bold text-xl text-slate-900">Transparency</h4>
                  <p className="text-slate-600">We provide all details upfront. No hidden charges, no surprises.</p>
                </div>
              </div>
              <div className="flex space-x-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-primary-600 font-bold">2</span>
                </div>
                <div>
                  <h4 className="font-bold text-xl text-slate-900">Security</h4>
                  <p className="text-slate-600">Your data privacy and security are our top priorities.</p>
                </div>
              </div>
              <div className="flex space-x-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-primary-600 font-bold">3</span>
                </div>
                <div>
                  <h4 className="font-bold text-xl text-slate-900">Customer First</h4>
                  <p className="text-slate-600">Our platform is designed around the needs of our users.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
