import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Bell, CheckCircle2, AlertCircle, Info, Calendar } from 'lucide-react';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mocking notifications for now
    setNotifications([
      { id: 1, message: 'Your personal loan application has been approved!', type: 'automatic', createdAt: new Date() },
      { id: 2, message: 'Reminder: Your monthly installment of $450 is due in 3 days.', type: 'automatic', createdAt: new Date(Date.now() - 86400000) },
      { id: 3, message: 'System maintenance scheduled for next Sunday at 02:00 AM.', type: 'manual', createdAt: new Date(Date.now() - 172800000) },
    ]);
    setLoading(false);
  }, []);

  const getIcon = (type) => {
    if (type === 'manual') return <Info className="h-6 w-6 text-blue-500" />;
    return <CheckCircle2 className="h-6 w-6 text-emerald-500" />;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Notifications</h1>
        <p className="text-slate-500">Stay updated with your loan status and system alerts.</p>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        {notifications.length === 0 ? (
          <div className="p-20 text-center text-slate-400">No new notifications</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {notifications.map((n) => (
              <div key={n.id} className="p-8 hover:bg-slate-50 transition-colors flex items-start space-x-6">
                <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
                  {getIcon(n.type)}
                </div>
                <div className="flex-1">
                  <p className="text-slate-900 font-medium text-lg leading-relaxed">{n.message}</p>
                  <div className="flex items-center space-x-2 text-slate-400 text-sm mt-2 font-medium">
                    <Calendar className="h-4 w-4" />
                    <span>{new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeStyle: 'short' }).format(n.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
