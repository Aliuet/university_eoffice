import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { FiInbox, FiEye, FiClock, FiUser, FiCalendar, FiPackage } from 'react-icons/fi';

const Inbox = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInboxCases();
  }, []);

  const fetchInboxCases = async () => {
    try {
      const response = await api.get('/inbox/inbox');
      setCases(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch inbox cases');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center mb-2">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-xl mr-4">
              <FiInbox size={32} className="text-white" />
            </div>
            Department Inbox
          </h1>
          <p className="text-gray-400 ml-16">Cases assigned to your department</p>
        </div>
        <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-xl px-6 py-3">
          <p className="text-gray-400 text-sm">Total Cases</p>
          <p className="text-3xl font-bold text-white">{cases.length}</p>
        </div>
      </div>

      {/* Cases Grid */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
              <FiInbox className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-blue-500" size={24} />
            </div>
          </div>
        ) : cases.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-gradient-to-r from-blue-600/10 to-purple-600/10 w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiInbox className="text-gray-600" size={64} />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Your inbox is empty</h3>
            <p className="text-gray-400">No cases assigned to your department yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-6">
            {cases.map((caseItem) => (
              <div
                key={caseItem.id}
                className="bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700 hover:border-blue-500 transition-all p-5 group hover:shadow-lg hover:shadow-blue-500/10"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-3">
                      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-xl">
                        <FiPackage className="text-white" size={24} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <h3 className="text-lg font-bold text-blue-400">
                            {caseItem.case_number}
                          </h3>
                          <StatusBadge status={caseItem.status} />
                          <PriorityBadge priority={caseItem.priority} />
                        </div>
                        <p className="text-white font-medium mt-1">{caseItem.title}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 ml-16">
                      <div className="flex items-center space-x-2 text-sm text-gray-400">
                        <FiUser className="text-blue-400" size={16} />
                        <span>By: {caseItem.initiated_by_name}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-400">
                        <FiCalendar className="text-purple-400" size={16} />
                        <span>{format(new Date(caseItem.created_at), 'MMM dd, yyyy')}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-400">
                        <FiClock className="text-green-400" size={16} />
                        <span>{format(new Date(caseItem.created_at), 'HH:mm')}</span>
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/cases/${caseItem.id}`}
                    className="ml-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl flex items-center space-x-2 hover:shadow-lg hover:scale-105 transition-all"
                  >
                    <FiEye size={18} />
                    <span className="font-medium">View Case</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const colors = {
    pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500',
    in_progress: 'bg-blue-500/20 text-blue-400 border-blue-500',
    approved: 'bg-green-500/20 text-green-400 border-green-500',
    rejected: 'bg-red-500/20 text-red-400 border-red-500',
    closed: 'bg-gray-500/20 text-gray-400 border-gray-500',
  };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${colors[status] || 'bg-gray-500/20 text-gray-400 border-gray-500'}`}>
      {status.replace('_', ' ')}
    </span>
  );
};

const PriorityBadge = ({ priority }) => {
  const colors = {
    low: 'bg-gray-500/20 text-gray-400 border-gray-500',
    medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500',
    high: 'bg-red-500/20 text-red-400 border-red-500',
  };

  return <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${colors[priority]}`}>{priority}</span>;
};

export default Inbox;