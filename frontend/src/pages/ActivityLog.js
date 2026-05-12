import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { 
  FiActivity, 
  FiUser, 
  FiFileText, 
  FiSend, 
  FiMessageSquare,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiFilter
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

const ActivityLog = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    action_type: '',
    user_id: '',
    date: ''
  });
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchActivities();
    fetchUsers();
  }, [filters]);

  const fetchActivities = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.action_type) params.append('action_type', filters.action_type);
      if (filters.user_id) params.append('user_id', filters.user_id);
      
      const response = await api.get(`/activity-log?${params.toString()}`);
      let activitiesData = response.data.data;

      // Client-side date filter
      if (filters.date) {
        activitiesData = activitiesData.filter(activity => {
          const activityDate = format(new Date(activity.created_at), 'yyyy-MM-dd');
          return activityDate === filters.date;
        });
      }

      setActivities(activitiesData);
    } catch (error) {
      toast.error('Failed to fetch activity log');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const clearFilters = () => {
    setFilters({
      action_type: '',
      user_id: '',
      date: ''
    });
  };

  const getActionIcon = (actionType) => {
    switch (actionType) {
      case 'created':
        return <FiFileText className="text-blue-400" size={20} />;
      case 'forward':
        return <FiSend className="text-purple-400" size={20} />;
      case 'comment':
        return <FiMessageSquare className="text-gray-400" size={20} />;
      case 'approve':
        return <FiCheckCircle className="text-green-400" size={20} />;
      case 'reject':
        return <FiXCircle className="text-red-400" size={20} />;
      default:
        return <FiActivity className="text-gray-400" size={20} />;
    }
  };

  const getActionColor = (actionType) => {
    switch (actionType) {
      case 'created':
        return 'bg-blue-500';
      case 'forward':
        return 'bg-purple-500';
      case 'comment':
        return 'bg-gray-500';
      case 'approve':
        return 'bg-green-500';
      case 'reject':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center mb-2">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-3 rounded-xl mr-4">
            <FiActivity size={32} className="text-white" />
          </div>
          System Activity Log
        </h1>
        <p className="text-gray-400 ml-16">Complete system-wide activity tracking</p>
      </div>

      {/* Filters */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl p-6 border border-gray-700">
        <div className="flex items-center mb-4">
          <FiFilter className="mr-2 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">Filters</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <select
            name="action_type"
            value={filters.action_type}
            onChange={handleFilterChange}
            className="px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="">All Actions</option>
            <option value="created">Created</option>
            <option value="forward">Forwarded</option>
            <option value="comment">Comment</option>
            <option value="approve">Approved</option>
            <option value="reject">Rejected</option>
            <option value="status_change">Status Change</option>
          </select>

          <select
            name="user_id"
            value={filters.user_id}
            onChange={handleFilterChange}
            className="px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="">All Users</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            name="date"
            value={filters.date}
            onChange={handleFilterChange}
            className="px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          />

          <button
            onClick={clearFilters}
            className="px-4 py-2 bg-red-600/20 border border-red-600 text-red-400 rounded-xl hover:bg-red-600/30 transition-all"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-16">
            <FiActivity className="mx-auto text-gray-600 mb-4" size={64} />
            <h3 className="text-xl font-semibold text-white mb-2">No activities found</h3>
            <p className="text-gray-400">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="p-6">
            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-600 to-pink-600"></div>

              {/* Activities */}
              <div className="space-y-6">
                {activities.map((activity, index) => (
                  <div key={activity.id} className="relative pl-16">
                    {/* Timeline Dot */}
                    <div className={`absolute left-3 top-3 w-6 h-6 rounded-full ${getActionColor(activity.action_type)} ring-4 ring-gray-900 flex items-center justify-center`}>
                      {getActionIcon(activity.action_type)}
                    </div>

                    {/* Activity Card */}
                    <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700 hover:border-purple-500 transition-all">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <div className="bg-purple-600/20 p-2 rounded-lg">
                            <FiUser className="text-purple-400" size={16} />
                          </div>
                          <div>
                            <p className="text-white font-semibold">{activity.action_by_name}</p>
                            <p className="text-xs text-gray-400">
                              {activity.action_type === 'created' && 'Created a case'}
                              {activity.action_type === 'forward' && `Forwarded case from ${activity.from_department_name} to ${activity.to_department_name}`}
                              {activity.action_type === 'comment' && 'Added a comment'}
                              {activity.action_type === 'approve' && 'Approved a case'}
                              {activity.action_type === 'reject' && 'Rejected a case'}
                              {activity.action_type === 'status_change' && `Changed status to ${activity.status_after}`}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">
                            {format(new Date(activity.created_at), 'MMM dd, yyyy')}
                          </p>
                          <p className="text-xs text-gray-600">
                            {format(new Date(activity.created_at), 'HH:mm')}
                          </p>
                        </div>
                      </div>

                      {activity.case_number && (
                        <div className="mt-3 flex items-center space-x-2">
                          <span className="text-xs text-gray-400">Case:</span>
                          <Link
                            to={`/cases/${activity.case_id}`}
                            className="text-sm text-blue-400 hover:text-blue-300 font-mono"
                          >
                            {activity.case_number}
                          </Link>
                          {activity.case_title && (
                            <span className="text-xs text-gray-500">• {activity.case_title}</span>
                          )}
                        </div>
                      )}

                      {activity.comment && (
                        <div className="mt-3 p-3 bg-gray-900/50 rounded-lg border-l-2 border-purple-500">
                          <p className="text-sm text-gray-300 italic">{activity.comment}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityLog;