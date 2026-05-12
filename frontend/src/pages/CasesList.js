import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { 
  FiPlus, 
  FiSearch, 
  FiFilter, 
  FiEye, 
  FiMapPin, 
  FiClock, 
  FiCheckCircle, 
  FiAlertCircle,
  FiDownload,
  FiChevronDown,
  FiChevronUp,
  FiCalendar,
  FiX
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { printCaseToPDF } from '../utils/printCasePDF';

const CasesList = () => {
  const { isAdmin } = useAuth();
  const [searchParams] = useSearchParams();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState([]);
  const [trackingCase, setTrackingCase] = useState(null);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });

  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    department_id: '',
    search: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    const searchFromUrl = searchParams.get('search');
    if (searchFromUrl) {
      setFilters(prev => ({ ...prev, search: searchFromUrl }));
    }
  }, [searchParams]);

  useEffect(() => {
    fetchCases();
    if (isAdmin) {
      fetchDepartments();
    }
  }, [filters]);

  const fetchCases = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.department_id) params.append('department_id', filters.department_id);

      const response = await api.get(`/cases?${params.toString()}`);
      let casesData = response.data.data;

      // Client-side search filter
      if (filters.search) {
        casesData = casesData.filter(
          (c) =>
            c.case_number.toLowerCase().includes(filters.search.toLowerCase()) ||
            c.title.toLowerCase().includes(filters.search.toLowerCase())
        );
      }

      // Client-side date range filter
      if (filters.startDate) {
        casesData = casesData.filter(c => 
          new Date(c.created_at) >= new Date(filters.startDate)
        );
      }
      if (filters.endDate) {
        const endDate = new Date(filters.endDate);
        endDate.setHours(23, 59, 59, 999);
        casesData = casesData.filter(c => 
          new Date(c.created_at) <= endDate
        );
      }

      setCases(casesData);
    } catch (error) {
      toast.error('Failed to fetch cases');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data.data);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleDateRangeChange = (e) => {
    const { name, value } = e.target;
    setDateRange({ ...dateRange, [name]: value });
    setFilters({ ...filters, [name]: value });
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      priority: '',
      department_id: '',
      search: '',
      startDate: '',
      endDate: ''
    });
    setDateRange({
      startDate: '',
      endDate: ''
    });
  };

  const handleTrackCase = async (caseId) => {
    try {
      const response = await api.get(`/cases/${caseId}`);
      setTrackingCase(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch tracking data');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">All Cases</h1>
          <p className="text-gray-400">Manage and track all case files</p>
        </div>
        <Link 
          to="/cases/create" 
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl flex items-center space-x-2 hover:shadow-lg hover:scale-105 transition-all"
        >
          <FiPlus />
          <span>Create Case</span>
        </Link>
      </div>

      {/* Advanced Filters */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center">
            <FiFilter className="mr-2 text-blue-400" />
            Filters
          </h3>
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="text-sm text-blue-400 hover:text-blue-300 flex items-center space-x-2"
          >
            <span>{showAdvancedFilters ? 'Hide' : 'Show'} Advanced</span>
            {showAdvancedFilters ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
          </button>
        </div>

        {/* Basic Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search cases..."
              className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            className="px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="closed">Closed</option>
          </select>

          <select
            name="priority"
            value={filters.priority}
            onChange={handleFilterChange}
            className="px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          {isAdmin && (
            <select
              name="department_id"
              value={filters.department_id}
              onChange={handleFilterChange}
              className="px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          )}

          <button 
            onClick={clearFilters} 
            className="px-4 py-2 bg-red-600/20 border border-red-600 text-red-400 rounded-xl hover:bg-red-600/30 transition-all flex items-center justify-center space-x-2"
          >
            <FiX size={16} />
            <span>Clear</span>
          </button>
        </div>

        {/* Advanced Filters */}
        {showAdvancedFilters && (
          <div className="mt-6 pt-6 border-t border-gray-700">
            <h4 className="text-sm font-semibold text-gray-300 mb-4 flex items-center">
              <FiCalendar className="mr-2 text-purple-400" />
              Date Range Filter
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-2">From Date</label>
                <input
                  type="date"
                  name="startDate"
                  value={dateRange.startDate}
                  onChange={handleDateRangeChange}
                  className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-2">To Date</label>
                <input
                  type="date"
                  name="endDate"
                  value={dateRange.endDate}
                  onChange={handleDateRangeChange}
                  className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
            
            {/* Active Filters Display */}
            {(filters.startDate || filters.endDate || filters.status || filters.priority || filters.department_id) && (
              <div className="mt-4 p-4 bg-blue-600/10 border border-blue-600/30 rounded-xl">
                <p className="text-xs text-blue-400 mb-2">Active Filters:</p>
                <div className="flex flex-wrap gap-2">
                  {filters.startDate && (
                    <span className="px-3 py-1 bg-purple-600/20 text-purple-400 rounded-full text-xs border border-purple-600">
                      From: {format(new Date(filters.startDate), 'MMM dd, yyyy')}
                    </span>
                  )}
                  {filters.endDate && (
                    <span className="px-3 py-1 bg-purple-600/20 text-purple-400 rounded-full text-xs border border-purple-600">
                      To: {format(new Date(filters.endDate), 'MMM dd, yyyy')}
                    </span>
                  )}
                  {filters.status && (
                    <span className="px-3 py-1 bg-blue-600/20 text-blue-400 rounded-full text-xs border border-blue-600">
                      Status: {filters.status}
                    </span>
                  )}
                  {filters.priority && (
                    <span className="px-3 py-1 bg-yellow-600/20 text-yellow-400 rounded-full text-xs border border-yellow-600">
                      Priority: {filters.priority}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Cases Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : cases.length === 0 ? (
        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl p-12 border border-gray-700 text-center">
          <FiFilter className="mx-auto text-gray-600 mb-4" size={48} />
          <p className="text-gray-400">No cases found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cases.map((caseItem) => (
            <div
              key={caseItem.id}
              className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700 overflow-hidden hover:border-blue-500 transition-all hover:shadow-blue-500/20 group"
            >
              {/* Card Header */}
              <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 p-4 border-b border-gray-700">
                <div className="flex items-center justify-between">
                  <h3 className="text-blue-400 font-bold text-lg">{caseItem.case_number}</h3>
                  <PriorityBadge priority={caseItem.priority} />
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 space-y-3">
                <h4 className="text-white font-semibold line-clamp-2 h-12">{caseItem.title}</h4>
                
                <div className="flex items-center space-x-2 text-sm text-gray-400">
                  <FiMapPin size={14} className="text-blue-400" />
                  <span>{caseItem.current_department_name}</span>
                </div>

                <div className="flex items-center space-x-2 text-sm text-gray-400">
                  <FiClock size={14} className="text-purple-400" />
                  <span>{format(new Date(caseItem.created_at), 'MMM dd, yyyy')}</span>
                </div>

                <StatusBadge status={caseItem.status} />
              </div>

              {/* Card Actions */}
              <div className="p-4 bg-gray-800/30 border-t border-gray-700 flex space-x-2">
                <Link
                  to={`/cases/${caseItem.id}`}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2"
                >
                  <FiEye size={16} />
                  <span>View</span>
                </Link>
                <button
                  onClick={() => handleTrackCase(caseItem.id)}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2"
                >
                  <FiMapPin size={16} />
                  <span>Track</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tracking Modal */}
      {trackingCase && (
        <TrackingModal 
          caseData={trackingCase} 
          onClose={() => setTrackingCase(null)} 
        />
      )}
    </div>
  );
};

// Tracking Modal Component
const TrackingModal = ({ caseData, onClose }) => {
  const handleDownloadPDF = () => {
    try {
      if (!caseData) {
        toast.error('Case data not available');
        return;
      }
      
      printCaseToPDF(caseData);
      toast.success('Opening print dialog...');
    } catch (error) {
      console.error('PDF Error:', error);
      toast.error('Failed to generate report');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden border border-gray-700">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-2xl font-bold text-white flex items-center">
                <FiMapPin className="mr-3" />
                Case Tracking
              </h3>
              <p className="text-blue-100 mt-1">{caseData.case.case_number}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 p-2 rounded-lg transition-all"
            >
              <FiAlertCircle size={24} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto max-h-[70vh]">
          {/* Case Info */}
          <div className="bg-gray-800/50 rounded-xl p-4 mb-6 border border-gray-700">
            <h4 className="text-white font-semibold mb-2">{caseData.case.title}</h4>
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <span className="text-gray-400">Status:</span>
                <StatusBadge status={caseData.case.status} />
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-400">Priority:</span>
                <PriorityBadge priority={caseData.case.priority} />
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-4">
            <h4 className="text-white font-semibold flex items-center mb-4">
              <FiClock className="mr-2 text-blue-400" />
              Complete File Movement History
            </h4>

            {caseData.history.map((item, index) => (
              <div key={item.id} className="flex">
                {/* Timeline Line */}
                <div className="flex flex-col items-center mr-4">
                  <div className={`w-4 h-4 rounded-full ${getTimelineColor(item.action_type)} ring-4 ring-gray-900`}></div>
                  {index !== caseData.history.length - 1 && (
                    <div className="w-0.5 h-full bg-gray-700 mt-2"></div>
                  )}
                </div>

                {/* Timeline Content */}
                <div className="flex-1 pb-8">
                  <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700 hover:border-blue-500 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium">{item.action_by_name}</span>
                      <span className="text-xs text-gray-500">
                        {format(new Date(item.created_at), 'MMM dd, yyyy HH:mm')}
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-400 mb-2">
                      {item.action_type === 'created' && (
                        <span className="flex items-center">
                          <FiCheckCircle className="mr-2 text-green-400" />
                          Created the case
                        </span>
                      )}
                      {item.action_type === 'forward' && (
                        <span>
                          📤 Forwarded from <strong className="text-blue-400">{item.from_department_name}</strong> to{' '}
                          <strong className="text-purple-400">{item.to_department_name}</strong>
                        </span>
                      )}
                      {item.action_type === 'comment' && (
                        <span className="flex items-center">
                          💬 Added a comment
                        </span>
                      )}
                      {item.action_type === 'approve' && (
                        <span className="flex items-center">
                          <FiCheckCircle className="mr-2 text-green-400" />
                          Approved the case
                        </span>
                      )}
                      {item.action_type === 'reject' && (
                        <span className="flex items-center">
                          <FiAlertCircle className="mr-2 text-red-400" />
                          Rejected the case
                        </span>
                      )}
                    </div>

                    {item.comment && (
                      <div className="mt-2 p-3 bg-gray-900/50 rounded-lg border border-gray-700">
                        <p className="text-sm text-gray-300">{item.comment}</p>
                      </div>
                    )}

                    {item.status_after && (
                      <div className="mt-2">
                        <StatusBadge status={item.status_after} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-gray-800/50 border-t border-gray-700 flex space-x-3">
          <button
            onClick={handleDownloadPDF}
            className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all flex items-center justify-center space-x-2"
          >
            <FiDownload size={18} />
            <span>Download PDF</span>
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// Helper function for timeline colors
const getTimelineColor = (actionType) => {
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

export default CasesList;