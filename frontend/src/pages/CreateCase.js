import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiFileText, FiAlertCircle, FiMapPin, FiSave } from 'react-icons/fi';

const CreateCase = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    current_department_id: '',
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch departments');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/cases', formData);
      toast.success('Case created successfully');
      navigate(`/cases/${response.data.data.id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create case');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button 
          onClick={() => navigate(-1)} 
          className="bg-gray-800 hover:bg-gray-700 text-white p-3 rounded-xl transition-all border border-gray-700"
        >
          <FiArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-xl mr-4">
              <FiFileText size={32} className="text-white" />
            </div>
            Create New Case
          </h1>
          <p className="text-gray-400 ml-16 mt-1">Initialize a new case file</p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 p-6 border-b border-gray-700">
          <h2 className="text-xl font-semibold text-white">Case Details</h2>
          <p className="text-sm text-gray-400 mt-1">Fill in the information below to create a new case</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Case Title */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center">
              <FiFileText className="mr-2 text-blue-400" />
              Case Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="Enter a descriptive title for the case"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Provide a clear and concise title</p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center">
              <FiFileText className="mr-2 text-purple-400" />
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
              rows="8"
              placeholder="Provide detailed information about the case..."
              required
            />
            <p className="text-xs text-gray-500 mt-1">Include all relevant details and background information</p>
          </div>

          {/* Department and Priority */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center">
                <FiMapPin className="mr-2 text-green-400" />
                Assign to Department *
              </label>
              <select
                name="current_department_id"
                value={formData.current_department_id}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                required
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">Initial department for case handling</p>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center">
                <FiAlertCircle className="mr-2 text-orange-400" />
                Priority Level *
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                required
              >
                <option value="low">🟢 Low Priority</option>
                <option value="medium">🟡 Medium Priority</option>
                <option value="high">🔴 High Priority</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">Set the urgency level</p>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
            <div className="flex items-start space-x-3">
              <FiAlertCircle className="text-blue-400 mt-1" size={20} />
              <div>
                <h4 className="text-sm font-semibold text-blue-400 mb-1">Important Information</h4>
                <ul className="text-xs text-gray-400 space-y-1">
                  <li>• The case will be automatically assigned a unique case number</li>
                  <li>• The selected department will receive a notification</li>
                  <li>• You can track the case progress after creation</li>
                  <li>• All actions will be logged in the case history</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-xl hover:shadow-lg hover:scale-105 transition-all font-semibold flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiSave size={20} />
              <span>{loading ? 'Creating Case...' : 'Create Case'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-8 bg-gray-800 hover:bg-gray-700 text-white py-4 rounded-xl transition-all font-semibold border border-gray-700"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCase;