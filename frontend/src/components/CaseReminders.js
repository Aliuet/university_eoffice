import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { FiAlertCircle, FiClock, FiX } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';

const CaseReminders = () => {
  const [overdueCase, setOverdueCases] = useState([]);
  const [showReminders, setShowReminders] = useState(true);

  useEffect(() => {
    fetchOverdueCases();
  }, []);

  const fetchOverdueCases = async () => {
    try {
      const response = await api.get('/cases/overdue');
      setOverdueCases(response.data.data);
    } catch (error) {
      console.error('Error fetching overdue cases:', error);
    }
  };

  if (!showReminders || overdueCase.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-24 right-6 w-96 z-50 animate-slide-up">
      <div className="bg-gradient-to-r from-orange-600 to-red-600 rounded-2xl shadow-2xl border border-orange-500 overflow-hidden">
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <FiAlertCircle className="text-white animate-pulse" size={24} />
            </div>
            <div>
              <h3 className="text-white font-bold">Pending Cases Alert</h3>
              <p className="text-white/80 text-sm">{overdueCase.length} case(s) need attention</p>
            </div>
          </div>
          <button
            onClick={() => setShowReminders(false)}
            className="text-white/80 hover:text-white"
          >
            <FiX size={20} />
          </button>
        </div>

        <div className="bg-white/10 backdrop-blur-sm max-h-60 overflow-y-auto">
          {overdueCase.map((caseItem) => (
            <Link
              key={caseItem.id}
              to={`/cases/${caseItem.id}`}
              className="block p-4 hover:bg-white/10 transition-all border-t border-white/10"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-white font-semibold text-sm">{caseItem.case_number}</p>
                  <p className="text-white/80 text-xs mt-1 truncate">{caseItem.title}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <FiClock className="text-white/60" size={12} />
                    <span className="text-white/60 text-xs">
                      {formatDistanceToNow(new Date(caseItem.created_at), { addSuffix: true })}
                    </span>
                  </div>
                </div>
                <span className="px-2 py-1 bg-white/20 text-white text-xs rounded-full">
                  {caseItem.priority}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CaseReminders;