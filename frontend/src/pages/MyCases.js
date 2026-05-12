import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { FiFileText, FiEye, FiUser, FiCalendar } from 'react-icons/fi';

const MyCases = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });

  useEffect(() => {
    fetchMyCases();
  }, []);

  const fetchMyCases = async () => {
    try {
        console.log('Fetching my cases from API...');
        const response = await api.get('/cases/my-cases');
        console.log('My cases response:', response.data);
        const casesData = response.data.data;
        setCases(casesData);
        
        setStats({
        total: casesData.length,
        pending: casesData.filter(c => c.status === 'pending').length,
        approved: casesData.filter(c => c.status === 'approved').length,
        rejected: casesData.filter(c => c.status === 'rejected').length
        });
    } catch (error) {
        console.error('Fetch my cases error:', error);
        console.error('Error response:', error.response);
        toast.error('Failed to fetch your cases');
    } finally {
        setLoading(false);
    }
};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center mb-2">
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-3 rounded-xl mr-4">
            <FiUser size={32} className="text-white" />
          </div>
          My Cases
        </h1>
        <p className="text-gray-400 ml-16">Cases initiated by you</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Cases" value={stats.total} color="blue" />
        <StatCard title="Pending" value={stats.pending} color="yellow" />
        <StatCard title="Approved" value={stats.approved} color="green" />
        <StatCard title="Rejected" value={stats.rejected} color="red" />
      </div>

      {/* Cases List */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
          </div>
        ) : cases.length === 0 ? (
          <div className="text-center py-16">
            <FiFileText className="mx-auto text-gray-600 mb-4" size={64} />
            <h3 className="text-xl font-semibold text-white mb-2">No cases found</h3>
            <p className="text-gray-400">You haven't created any cases yet</p>
            <Link to="/cases/create" className="mt-6 inline-block bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all">
              Create Your First Case
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-6">
            {cases.map((caseItem) => (
              <div
                key={caseItem.id}
                className="bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700 hover:border-green-500 transition-all p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-3">
                      <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-3 rounded-xl">
                        <FiFileText className="text-white" size={24} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <h3 className="text-lg font-bold text-green-400">
                            {caseItem.case_number}
                          </h3>
                          <StatusBadge status={caseItem.status} />
                          <PriorityBadge priority={caseItem.priority} />
                        </div>
                        <p className="text-white font-medium mt-1">{caseItem.title}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-16">
                      <div className="flex items-center space-x-2 text-sm text-gray-400">
                        <FiFileText className="text-green-400" size={16} />
                        <span>Current: {caseItem.current_department_name}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-400">
                        <FiCalendar className="text-purple-400" size={16} />
                        <span>{format(new Date(caseItem.created_at), 'MMM dd, yyyy')}</span>
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/cases/${caseItem.id}`}
                    className="ml-6 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl flex items-center space-x-2 hover:shadow-lg hover:scale-105 transition-all"
                  >
                    <FiEye size={18} />
                    <span className="font-medium">View</span>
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

const StatCard = ({ title, value, color }) => {
  const colors = {
    blue: 'from-blue-600 to-blue-800',
    yellow: 'from-yellow-600 to-orange-600',
    green: 'from-green-600 to-emerald-600',
    red: 'from-red-600 to-red-800',
  };

  return (
    <div className={`bg-gradient-to-r ${colors[color]} rounded-xl p-6 shadow-xl`}>
      <p className="text-white/80 text-sm font-medium mb-2">{title}</p>
      <p className="text-white text-4xl font-bold">{value}</p>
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
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${colors[status]}`}>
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

export default MyCases;