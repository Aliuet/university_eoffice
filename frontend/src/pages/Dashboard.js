import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  FiFileText, 
  FiClock, 
  FiCheckCircle, 
  FiAlertCircle,
  FiXCircle,
  FiTrendingUp,
  FiUsers,
  FiActivity,
  FiPackage,
  FiTarget,
  FiArrowUp,
  FiArrowDown
} from 'react-icons/fi';
import { 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart,
  Line,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const Dashboard = () => {
  const { isAdmin, user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const endpoint = isAdmin ? '/dashboard/admin' : '/dashboard/department';
      const response = await api.get(endpoint);
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
        <div className="relative">
          <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-blue-500"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <FiActivity className="text-blue-500 animate-pulse" size={32} />
          </div>
        </div>
      </div>
    );
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-6 space-y-6">
      {/* Header Section */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">
            {isAdmin ? '📊 Admin Dashboard' : '📂 Department Dashboard'}
          </h1>
          <p className="text-gray-400">
            Welcome back, <span className="text-blue-400 font-semibold">{user?.name}</span>
          </p>
        </div>
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 rounded-xl shadow-lg">
          <p className="text-white text-sm">Today's Date</p>
          <p className="text-white text-xl font-bold">{format(new Date(), 'MMM dd, yyyy')}</p>
        </div>
      </div>

      {isAdmin ? (
        <>
          {/* Admin Dashboard */}
          
          {/* Stats Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <EnhancedStatCard
              title="Total Cases"
              value={stats?.overview?.total_cases || 0}
              icon={FiFileText}
              gradient="from-blue-600 to-blue-800"
              trend="+12%"
              trendUp={true}
            />
            <EnhancedStatCard
              title="Pending Cases"
              value={stats?.overview?.pending_cases || 0}
              icon={FiClock}
              gradient="from-yellow-500 to-orange-600"
              trend="+5%"
              trendUp={true}
            />
            <EnhancedStatCard
              title="Approved Cases"
              value={stats?.overview?.approved_cases || 0}
              icon={FiCheckCircle}
              gradient="from-green-500 to-emerald-700"
              trend="+18%"
              trendUp={true}
            />
            <EnhancedStatCard
              title="In Progress"
              value={stats?.overview?.in_progress_cases || 0}
              icon={FiActivity}
              gradient="from-purple-600 to-pink-600"
              trend="-3%"
              trendUp={false}
            />
          </div>

          {/* Secondary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MiniStatCard
              title="Rejected Cases"
              value={stats?.overview?.rejected_cases || 0}
              icon={FiXCircle}
              color="red"
            />
            <MiniStatCard
              title="Closed Cases"
              value={stats?.overview?.closed_cases || 0}
              icon={FiTarget}
              color="gray"
            />
            <MiniStatCard
              title="High Priority"
              value={stats?.overview?.high_priority_cases || 0}
              icon={FiAlertCircle}
              color="orange"
            />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Department Distribution Bar Chart */}
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white flex items-center">
                  <FiPackage className="mr-2 text-blue-400" />
                  Department Distribution
                </h3>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats?.departmentStats || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="department_code" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px',
                      color: '#fff'
                    }} 
                  />
                  <Legend wrapperStyle={{ color: '#9ca3af' }} />
                  <Bar dataKey="total_cases" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="pending_cases" fill="#f59e0b" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Status Distribution Pie Chart */}
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white flex items-center">
                  <FiActivity className="mr-2 text-green-400" />
                  Status Distribution
                </h3>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Pending', value: stats?.overview?.pending_cases || 0 },
                      { name: 'In Progress', value: stats?.overview?.in_progress_cases || 0 },
                      { name: 'Approved', value: stats?.overview?.approved_cases || 0 },
                      { name: 'Rejected', value: stats?.overview?.rejected_cases || 0 },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomLabel}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {COLORS.map((color, index) => (
                      <Cell key={`cell-${index}`} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px'
                    }} 
                  />
                  <Legend wrapperStyle={{ color: '#9ca3af' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Monthly Trend Area Chart */}
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center">
                <FiTrendingUp className="mr-2 text-purple-400" />
                Monthly Case Trend
              </h3>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={stats?.monthlyTrend || []}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorApproved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1f2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }} 
                />
                <Legend wrapperStyle={{ color: '#9ca3af' }} />
                <Area type="monotone" dataKey="total_cases" stroke="#3b82f6" fillOpacity={1} fill="url(#colorTotal)" />
                <Area type="monotone" dataKey="approved_cases" stroke="#10b981" fillOpacity={1} fill="url(#colorApproved)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Cases Table */}
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center">
                <FiFileText className="mr-2 text-blue-400" />
                Recent Cases
              </h3>
              <Link to="/cases" className="text-blue-400 hover:text-blue-300 text-sm font-medium">
                View All →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Case Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Priority
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {stats?.recentCases?.slice(0, 5).map((caseItem) => (
                    <tr key={caseItem.id} className="hover:bg-gray-700/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-400">
                        <Link to={`/cases/${caseItem.id}`} className="hover:underline">
                          {caseItem.case_number}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300 max-w-xs truncate">
                        {caseItem.title}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                        {caseItem.current_department_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={caseItem.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <PriorityBadge priority={caseItem.priority} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* User Statistics */}
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl p-6 border border-gray-700">
            <h3 className="text-xl font-bold text-white flex items-center mb-6">
              <FiUsers className="mr-2 text-purple-400" />
              User Statistics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <UserStatBox 
                label="Total Users" 
                value={stats?.userStats?.total_users || 0} 
                color="blue"
              />
              <UserStatBox 
                label="Admin Users" 
                value={stats?.userStats?.admin_users || 0} 
                color="purple"
              />
              <UserStatBox 
                label="Department Users" 
                value={stats?.userStats?.department_users || 0} 
                color="green"
              />
              <UserStatBox 
                label="Active Users" 
                value={stats?.userStats?.active_users || 0} 
                color="cyan"
              />
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Department Dashboard */}
          
          {/* Department Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <EnhancedStatCard
              title="Total Cases"
              value={stats?.statistics?.total_cases || 0}
              icon={FiFileText}
              gradient="from-blue-600 to-blue-800"
              trend="+8%"
              trendUp={true}
            />
            <EnhancedStatCard
              title="Pending Cases"
              value={stats?.statistics?.pending_cases || 0}
              icon={FiClock}
              gradient="from-yellow-500 to-orange-600"
              trend="+3%"
              trendUp={true}
            />
            <EnhancedStatCard
              title="In Progress"
              value={stats?.statistics?.in_progress_cases || 0}
              icon={FiActivity}
              gradient="from-purple-600 to-pink-600"
              trend="+15%"
              trendUp={true}
            />
            <EnhancedStatCard
              title="Approved"
              value={stats?.statistics?.approved_cases || 0}
              icon={FiCheckCircle}
              gradient="from-green-500 to-emerald-700"
              trend="+22%"
              trendUp={true}
            />
          </div>

          {/* Inbox Cases */}
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center">
                <FiPackage className="mr-2 text-blue-400" />
                Recent Inbox Cases
              </h3>
              <Link to="/inbox" className="text-blue-400 hover:text-blue-300 text-sm font-medium">
                View All →
              </Link>
            </div>
            <div className="space-y-4">
              {stats?.inboxCases?.length === 0 ? (
                <div className="text-center py-12">
                  <FiPackage className="mx-auto text-gray-600 mb-4" size={48} />
                  <p className="text-gray-400">No cases in inbox</p>
                </div>
              ) : (
                stats?.inboxCases?.map((caseItem) => (
                  <Link 
                    key={caseItem.id}
                    to={`/cases/${caseItem.id}`}
                    className="flex items-center justify-between p-4 bg-gray-700/30 hover:bg-gray-700/50 rounded-xl transition-all border border-gray-600 hover:border-blue-500"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div className="bg-blue-600/20 p-2 rounded-lg">
                          <FiFileText className="text-blue-400" size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-white">{caseItem.case_number}</p>
                          <p className="text-sm text-gray-400 truncate max-w-md">{caseItem.title}</p>
                          <p className="text-xs text-gray-500 mt-1">By: {caseItem.initiated_by_name}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <StatusBadge status={caseItem.status} />
                      <PriorityBadge priority={caseItem.priority} />
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Recent Activity Timeline */}
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl p-6 border border-gray-700">
            <h3 className="text-xl font-bold text-white flex items-center mb-6">
              <FiActivity className="mr-2 text-green-400" />
              Recent Activity
            </h3>
            <div className="space-y-4">
              {stats?.recentActivity?.slice(0, 5).map((activity, index) => (
                <div key={activity.id} className="flex items-start space-x-4">
                  <div className="bg-blue-600/20 p-2 rounded-full">
                    <FiTarget className="text-blue-400" size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">{activity.action_by_name}</p>
                    <p className="text-gray-400 text-xs">
                      {activity.action_type === 'forward' && `Forwarded to ${activity.to_department_name}`}
                      {activity.action_type === 'comment' && 'Added a comment'}
                      {activity.action_type === 'created' && 'Created a case'}
                    </p>
                    <p className="text-gray-500 text-xs mt-1">
                      {format(new Date(activity.created_at), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// Enhanced Stat Card Component with Gradient and Trend
const EnhancedStatCard = ({ title, value, icon: Icon, gradient, trend, trendUp }) => (
  <div className={`bg-gradient-to-br ${gradient} rounded-2xl shadow-2xl p-6 border border-gray-700 transform hover:scale-105 transition-transform duration-200`}>
    <div className="flex items-center justify-between mb-4">
      <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl">
        <Icon className="text-white" size={28} />
      </div>
      {trend && (
        <div className={`flex items-center space-x-1 ${trendUp ? 'text-green-300' : 'text-red-300'}`}>
          {trendUp ? <FiArrowUp size={16} /> : <FiArrowDown size={16} />}
          <span className="text-sm font-semibold">{trend}</span>
        </div>
      )}
    </div>
    <div>
      <p className="text-white/80 text-sm font-medium mb-1">{title}</p>
      <p className="text-white text-4xl font-bold">{value}</p>
    </div>
  </div>
);

// Mini Stat Card
const MiniStatCard = ({ title, value, icon: Icon, color }) => {
  const colors = {
    red: 'from-red-600 to-red-800',
    gray: 'from-gray-600 to-gray-800',
    orange: 'from-orange-600 to-orange-800',
  };

  return (
    <div className={`bg-gradient-to-br ${colors[color]} rounded-xl shadow-xl p-4 border border-gray-700`}>
      <div className="flex items-center space-x-3">
        <div className="bg-white/10 p-2 rounded-lg">
          <Icon className="text-white" size={24} />
        </div>
        <div>
          <p className="text-white/80 text-xs font-medium">{title}</p>
          <p className="text-white text-2xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  );
};

// User Stat Box
const UserStatBox = ({ label, value, color }) => {
  const colors = {
    blue: 'bg-blue-600/20 text-blue-400 border-blue-500',
    purple: 'bg-purple-600/20 text-purple-400 border-purple-500',
    green: 'bg-green-600/20 text-green-400 border-green-500',
    cyan: 'bg-cyan-600/20 text-cyan-400 border-cyan-500',
  };

  return (
    <div className={`${colors[color]} border rounded-xl p-4 text-center`}>
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-sm mt-1 opacity-80">{label}</p>
    </div>
  );
};

// Custom Pie Chart Label
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
  const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

  return (
    <text 
      x={x} 
      y={y} 
      fill="white" 
      textAnchor={x > cx ? 'start' : 'end'} 
      dominantBaseline="central"
      className="text-xs font-semibold"
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// Status Badge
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

// Priority Badge
const PriorityBadge = ({ priority }) => {
  const colors = {
    low: 'bg-gray-500/20 text-gray-400 border-gray-500',
    medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500',
    high: 'bg-red-500/20 text-red-400 border-red-500',
  };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${colors[priority]}`}>
      {priority}
    </span>
  );
};

export default Dashboard;