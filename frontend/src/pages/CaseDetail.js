import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { printCaseToPDF } from '../utils/printCasePDF';
import {
  FiArrowLeft,
  FiSend,
  FiMessageSquare,
  FiCheckCircle,
  FiXCircle,
  FiPaperclip,
  FiDownload,
  FiClock,
  FiUser,
  FiMapPin,
  FiCalendar,
  FiActivity,
  FiFileText,
  FiAlertCircle,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const CaseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForwardModal, setShowForwardModal] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    fetchCaseDetail();
  }, [id]);

  const fetchCaseDetail = async () => {
    try {
      const response = await api.get(`/cases/${id}`);
      setCaseData(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch case details');
      navigate('/cases');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (attachmentId, fileName) => {
    try {
      const response = await api.get(`/attachments/${attachmentId}/download`, {
        responseType: 'blob',
        transformResponse: []
      });
      
      if (response.status === 200 && response.data instanceof Blob) {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        toast.success('Download successful');
      } else {
        toast.error('Download failed - unexpected response');
      }
    } catch (error) {
      if (error.response && error.response.status === 200 && error.request?.responseURL) {
        const url = window.URL.createObjectURL(new Blob([error.response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        toast.success('Download successful');
      } else {
        toast.error(error.response?.data?.message || 'Download failed');
      }
    }
  };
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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="relative">
          <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-blue-500"></div>
          <FiFileText className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-blue-500" size={32} />
        </div>
      </div>
    );
  }

  const canTakeAction =
    user?.role === 'admin' ||
    (user?.role === 'department_user' &&
      user?.department_id === caseData?.case?.current_department_id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => navigate(-1)} 
            className="bg-gray-800 hover:bg-gray-700 text-white p-3 rounded-xl transition-all border border-gray-700"
          >
            <FiArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center">
              {caseData?.case?.case_number}
            </h1>
            <p className="text-gray-400 mt-1">{caseData?.case?.title}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <StatusBadge status={caseData?.case?.status} />
          <PriorityBadge priority={caseData?.case?.priority} />
        </div>
         <button
          onClick={handleDownloadPDF}
          className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl flex items-center space-x-2 hover:shadow-lg hover:scale-105 transition-all font-medium"
        >
          <FiDownload size={18} />
          <span>Download PDF</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Case Information */}
          <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 p-6 border-b border-gray-700">
              <h2 className="text-xl font-semibold text-white flex items-center">
                <FiFileText className="mr-3 text-blue-400" />
                Case Information
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <InfoRow 
                icon={FiFileText} 
                label="Description" 
                value={caseData?.case?.description}
                iconColor="text-purple-400"
              />
              <InfoRow 
                icon={FiUser}
                label="Initiated By" 
                value={caseData?.case?.initiated_by_name}
                iconColor="text-green-400"
              />
              <InfoRow 
                icon={FiMapPin}
                label="Current Department" 
                value={caseData?.case?.current_department_name}
                iconColor="text-blue-400"
              />
              <InfoRow 
                icon={FiCalendar}
                label="Created At" 
                value={format(new Date(caseData?.case?.created_at), 'MMM dd, yyyy HH:mm')}
                iconColor="text-orange-400"
              />
              {caseData?.case?.closed_at && (
                <InfoRow 
                  icon={FiCheckCircle}
                  label="Closed At" 
                  value={format(new Date(caseData?.case?.closed_at), 'MMM dd, yyyy HH:mm')}
                  iconColor="text-green-400"
                />
              )}
            </div>
          </div>

          {/* Timeline / History */}
          <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 p-6 border-b border-gray-700">
              <h2 className="text-xl font-semibold text-white flex items-center">
                <FiActivity className="mr-3 text-purple-400" />
                Case Timeline
              </h2>
            </div>
            <div className="p-6 space-y-4">
              {caseData?.history?.map((item, index) => (
                <TimelineItem 
                  key={item.id} 
                  item={item} 
                  isLast={index === caseData.history.length - 1} 
                />
              ))}
            </div>
          </div>

          {/* Attachments */}
          <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700 overflow-hidden">
            <div className="bg-gradient-to-r from-green-600/20 to-emerald-600/20 p-6 border-b border-gray-700">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-white flex items-center">
                  <FiPaperclip className="mr-3 text-green-400" />
                  Attachments ({caseData?.attachments?.length || 0})
                </h2>
                {canTakeAction && (
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:shadow-lg transition-all flex items-center space-x-2"
                  >
                    <FiPaperclip size={16} />
                    <span>Upload File</span>
                  </button>
                )}
              </div>
            </div>
            <div className="p-6 space-y-3">
              {caseData?.attachments?.length === 0 ? (
                <div className="text-center py-8">
                  <FiPaperclip className="mx-auto text-gray-600 mb-3" size={48} />
                  <p className="text-gray-500 text-sm">No attachments</p>
                </div>
              ) : (
                caseData?.attachments?.map((attachment) => (
                  <div
                    key={attachment.id}
                    className="flex items-center justify-between p-4 bg-gray-800/30 rounded-xl border border-gray-700 hover:border-green-500 transition-all"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="bg-green-600/20 p-2 rounded-lg">
                        <FiPaperclip className="text-green-400" size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">
                          {attachment.file_name}
                        </p>
                        <p className="text-xs text-gray-400">
                          Uploaded by {attachment.uploaded_by_name} •{' '}
                          {format(new Date(attachment.created_at), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownload(attachment.id, attachment.file_name)}
                      className="bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 p-2 rounded-lg transition-all"
                    >
                      <FiDownload size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar - Actions */}
        <div className="space-y-6">
          <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700 overflow-hidden sticky top-6">
            <div className="bg-gradient-to-r from-orange-600/20 to-red-600/20 p-6 border-b border-gray-700">
              <h2 className="text-xl font-semibold text-white flex items-center">
                <FiAlertCircle className="mr-3 text-orange-400" />
                Quick Actions
              </h2>
            </div>
            <div className="p-6">
              {canTakeAction ? (
                <div className="space-y-3">
                  {caseData?.case?.status !== 'closed' &&
                    caseData?.case?.status !== 'rejected' && (
                      <>
                        <button
                          onClick={() => setShowForwardModal(true)}
                          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-3 rounded-xl flex items-center justify-center space-x-2 hover:shadow-lg transition-all font-medium"
                        >
                          <FiSend size={18} />
                          <span>Forward Case</span>
                        </button>

                        <button
                          onClick={() => setShowCommentModal(true)}
                          className="w-full bg-gray-800 hover:bg-gray-700 text-white px-4 py-3 rounded-xl flex items-center justify-center space-x-2 transition-all font-medium border border-gray-700"
                        >
                          <FiMessageSquare size={18} />
                          <span>Add Comment</span>
                        </button>

                        <button
                          onClick={() => setShowStatusModal(true)}
                          className="w-full bg-gray-800 hover:bg-gray-700 text-white px-4 py-3 rounded-xl flex items-center justify-center space-x-2 transition-all font-medium border border-gray-700"
                        >
                          <FiCheckCircle size={18} />
                          <span>Update Status</span>
                        </button>
                      </>
                    )}
                </div>
              ) : (
                <div className="text-center py-6">
                  <FiMapPin className="mx-auto text-gray-600 mb-3" size={48} />
                  <p className="text-sm text-gray-400">
                    This case is currently in another department.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showForwardModal && (
        <ForwardModal
          caseId={id}
          currentDepartment={caseData?.case?.current_department_id}
          onClose={() => setShowForwardModal(false)}
          onSuccess={fetchCaseDetail}
        />
      )}

      {showCommentModal && (
        <CommentModal
          caseId={id}
          onClose={() => setShowCommentModal(false)}
          onSuccess={fetchCaseDetail}
        />
      )}

      {showStatusModal && (
        <StatusModal
          caseId={id}
          currentStatus={caseData?.case?.status}
          onClose={() => setShowStatusModal(false)}
          onSuccess={fetchCaseDetail}
        />
      )}

      {showUploadModal && (
        <UploadModal
          caseId={id}
          onClose={() => setShowUploadModal(false)}
          onSuccess={fetchCaseDetail}
        />
      )}
    </div>
  );
};

// Helper Components
const InfoRow = ({ icon: Icon, label, value, iconColor = "text-blue-400" }) => (
  <div className="flex items-start space-x-3 py-3 border-b border-gray-700 last:border-0">
    <Icon className={`${iconColor} mt-1`} size={18} />
    <div className="flex-1">
      <span className="text-sm font-medium text-gray-400">{label}:</span>
      <p className="text-white mt-1">{value}</p>
    </div>
  </div>
);

const TimelineItem = ({ item, isLast }) => {
  const getActionIcon = (actionType) => {
    switch (actionType) {
      case 'forward':
        return <FiSend className="text-blue-400" />;
      case 'comment':
        return <FiMessageSquare className="text-gray-400" />;
      case 'approve':
        return <FiCheckCircle className="text-green-400" />;
      case 'reject':
        return <FiXCircle className="text-red-400" />;
      case 'created':
        return <FiFileText className="text-purple-400" />;
      default:
        return <FiActivity className="text-gray-400" />;
    }
  };

  const getActionColor = (actionType) => {
    switch (actionType) {
      case 'forward':
        return 'bg-blue-500';
      case 'comment':
        return 'bg-gray-500';
      case 'approve':
        return 'bg-green-500';
      case 'reject':
        return 'bg-red-500';
      case 'created':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="flex">
      <div className="flex flex-col items-center mr-4">
        <div className={`w-10 h-10 rounded-full ${getActionColor(item.action_type)} flex items-center justify-center ring-4 ring-gray-900`}>
          {getActionIcon(item.action_type)}
        </div>
        {!isLast && <div className="w-0.5 h-full bg-gray-700 mt-2"></div>}
      </div>
      <div className="flex-1 pb-8">
        <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white font-medium">{item.action_by_name}</span>
            <span className="text-xs text-gray-500 flex items-center">
              <FiClock className="mr-1" size={12} />
              {format(new Date(item.created_at), 'MMM dd, yyyy HH:mm')}
            </span>
          </div>
          
          <p className="text-sm text-gray-400 mb-2">
            {item.action_type === 'forward' && (
              <>
                📤 Forwarded from <strong className="text-blue-400">{item.from_department_name}</strong> to{' '}
                <strong className="text-purple-400">{item.to_department_name}</strong>
              </>
            )}
            {item.action_type === 'comment' && '💬 Added a comment'}
            {item.action_type === 'approve' && '✅ Approved the case'}
            {item.action_type === 'reject' && '❌ Rejected the case'}
            {item.action_type === 'created' && '📝 Created the case'}
            {item.action_type === 'status_change' && `🔄 Changed status to ${item.status_after}`}
          </p>
          
          {item.comment && (
            <div className="mt-3 p-3 bg-gray-900/50 rounded-lg border border-gray-700">
              <p className="text-sm text-gray-300">{item.comment}</p>
            </div>
          )}

          {item.status_after && (
            <div className="mt-3">
              <StatusBadge status={item.status_after} />
            </div>
          )}
        </div>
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

// Forward Modal Component
const ForwardModal = ({ caseId, currentDepartment, onClose, onSuccess }) => {
  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({
    to_department_id: '',
    comment: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      const filteredDepts = response.data.data.filter(
        (dept) => dept.id !== currentDepartment
      );
      setDepartments(filteredDepts);
    } catch (error) {
      toast.error('Failed to fetch departments');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post(`/cases/${caseId}/forward`, formData);
      toast.success('Case forwarded successfully');
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to forward case');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md border border-gray-700">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-t-2xl">
          <h3 className="text-2xl font-bold text-white flex items-center">
            <FiSend className="mr-3" />
            Forward Case
          </h3>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Select Department *</label>
            <select
              value={formData.to_department_id}
              onChange={(e) =>
                setFormData({ ...formData, to_department_id: e.target.value })
              }
              className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Comment (Optional)</label>
            <textarea
              value={formData.comment}
              onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
              className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="4"
              placeholder="Add forwarding remarks..."
            />
          </div>

          <div className="flex space-x-3 pt-2">
            <button type="submit" disabled={loading} className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all font-medium">
              {loading ? 'Forwarding...' : 'Forward'}
            </button>
            <button type="button" onClick={onClose} className="flex-1 bg-gray-800 text-white px-6 py-3 rounded-xl hover:bg-gray-700 transition-all font-medium">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Comment Modal Component
const CommentModal = ({ caseId, onClose, onSuccess }) => {
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post(`/cases/${caseId}/comment`, { comment });
      toast.success('Comment added successfully');
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add comment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md border border-gray-700">
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-6 rounded-t-2xl">
          <h3 className="text-2xl font-bold text-white flex items-center">
            <FiMessageSquare className="mr-3" />
            Add Comment
          </h3>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Comment *</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
              rows="5"
              placeholder="Enter your comment..."
              required
            />
          </div>

          <div className="flex space-x-3 pt-2">
            <button type="submit" disabled={loading} className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all font-medium">
              {loading ? 'Adding...' : 'Add Comment'}
            </button>
            <button type="button" onClick={onClose} className="flex-1 bg-gray-800 text-white px-6 py-3 rounded-xl hover:bg-gray-700 transition-all font-medium">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Status Modal Component
const StatusModal = ({ caseId, currentStatus, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    status: '',
    comment: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.patch(`/cases/${caseId}/status`, formData);
      toast.success('Status updated successfully');
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md border border-gray-700">
        <div className="bg-gradient-to-r from-orange-600 to-red-600 p-6 rounded-t-2xl">
          <h3 className="text-2xl font-bold text-white flex items-center">
            <FiCheckCircle className="mr-3" />
            Update Status
          </h3>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">New Status *</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              required
            >
              <option value="">Select Status</option>
              {currentStatus !== 'approved' && <option value="approved">✅ Approve</option>}
              {currentStatus !== 'rejected' && <option value="rejected">❌ Reject</option>}
              {currentStatus !== 'in_progress' && (
                <option value="in_progress">🔄 In Progress</option>
              )}
              {currentStatus !== 'closed' && <option value="closed">🔒 Close</option>}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Comment *</label>
            <textarea
              value={formData.comment}
              onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
              className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
              rows="4"
              placeholder="Add remarks..."
              required
            />
          </div>

          <div className="flex space-x-3 pt-2">
            <button type="submit" disabled={loading} className="flex-1 bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all font-medium">
              {loading ? 'Updating...' : 'Update Status'}
            </button>
            <button type="button" onClick={onClose} className="flex-1 bg-gray-800 text-white px-6 py-3 rounded-xl hover:bg-gray-700 transition-all font-medium">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Upload Modal Component
const UploadModal = ({ caseId, onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      await api.post(`/cases/${caseId}/attachments`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('File uploaded successfully');
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload file');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md border border-gray-700">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-t-2xl">
          <h3 className="text-2xl font-bold text-white flex items-center">
            <FiPaperclip className="mr-3" />
            Upload Attachment
          </h3>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Select File *</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-purple-600 file:text-white file:cursor-pointer hover:file:bg-purple-700"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
              required
            />
            <p className="text-xs text-gray-500 mt-2">
              📎 Allowed: PDF, DOC, DOCX, XLS, XLSX, Images (Max: 5MB)
            </p>
          </div>

          <div className="flex space-x-3 pt-2">
            <button type="submit" disabled={loading} className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all font-medium">
              {loading ? 'Uploading...' : 'Upload'}
            </button>
            <button type="button" onClick={onClose} className="flex-1 bg-gray-800 text-white px-6 py-3 rounded-xl hover:bg-gray-700 transition-all font-medium">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CaseDetail;