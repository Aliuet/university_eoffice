import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2, FiSettings, FiCheck, FiX, FiUsers } from 'react-icons/fi';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch departments');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to deactivate this department?')) {
      try {
        await api.delete(`/departments/${id}`);
        toast.success('Department deactivated successfully');
        fetchDepartments();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to deactivate department');
      }
    }
  };

  const handleEdit = (dept) => {
    setEditingDept(dept);
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingDept(null);
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center mb-2">
            <div className="bg-gradient-to-r from-orange-600 to-red-600 p-3 rounded-xl mr-4">
              <FiSettings size={32} className="text-white" />
            </div>
            Department Management
          </h1>
          <p className="text-gray-400 ml-16">Manage organizational departments</p>
        </div>
        <button 
          onClick={handleAdd} 
          className="bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-3 rounded-xl flex items-center space-x-2 hover:shadow-lg hover:scale-105 transition-all"
        >
          <FiPlus size={20} />
          <span>Add Department</span>
        </button>
      </div>

      {/* Departments Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((dept) => (
            <div 
              key={dept.id} 
              className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700 hover:border-orange-500 transition-all overflow-hidden group hover:shadow-orange-500/20"
            >
              <div className="bg-gradient-to-r from-orange-600/20 to-red-600/20 p-4 border-b border-gray-700">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <div className="bg-gradient-to-r from-orange-600 to-red-600 p-2 rounded-xl">
                      <FiSettings className="text-white" size={20} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{dept.name}</h3>
                      <p className="text-sm text-gray-400">{dept.code}</p>
                    </div>
                  </div>
                  {dept.is_active ? (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-400 border border-green-500">
                      <FiCheck size={12} className="mr-1" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500">
                      <FiX size={12} className="mr-1" />
                      Inactive
                    </span>
                  )}
                </div>
              </div>

              <div className="p-4 space-y-3">
                <p className="text-sm text-gray-300 min-h-[40px]">
                  {dept.description || <span className="text-gray-500 italic">No description</span>}
                </p>

                {dept.head_name && (
                  <div className="flex items-center space-x-2 text-sm text-gray-400 pt-2 border-t border-gray-700">
                    <FiUsers size={14} className="text-orange-400" />
                    <span>Head:</span>
                    <span className="text-white font-medium">{dept.head_name}</span>
                  </div>
                )}
              </div>

              <div className="p-4 bg-gray-800/30 border-t border-gray-700 flex space-x-2">
                <button
                  onClick={() => handleEdit(dept)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2"
                >
                  <FiEdit2 size={14} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(dept.id)}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
                >
                  <FiTrash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <DepartmentModal
          department={editingDept}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            fetchDepartments();
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

const DepartmentModal = ({ department, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: department?.name || '',
    code: department?.code || '',
    description: department?.description || '',
    is_active: department?.is_active !== undefined ? department.is_active : true,
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (department) {
        await api.put(`/departments/${department.id}`, formData);
        toast.success('Department updated successfully');
      } else {
        await api.post('/departments', formData);
        toast.success('Department created successfully');
      }
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md border border-gray-700">
        <div className="bg-gradient-to-r from-orange-600 to-red-600 p-6 rounded-t-2xl">
          <h3 className="text-2xl font-bold text-white">
            {department ? 'Edit Department' : 'Add New Department'}
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Code *</label>
            <input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="e.g., IT, REG, VC"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
              rows="3"
            />
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              className="w-5 h-5 rounded border-gray-700 bg-gray-800 text-orange-600 focus:ring-2 focus:ring-orange-500"
            />
            <label className="text-sm font-medium text-gray-300">Active Department</label>
          </div>

          <div className="flex space-x-3 pt-4">
            <button 
              type="submit" 
              disabled={loading} 
              className="flex-1 bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all font-medium"
            >
              {loading ? 'Saving...' : department ? 'Update' : 'Create'}
            </button>
            <button 
              type="button" 
              onClick={onClose} 
              className="flex-1 bg-gray-800 text-white px-6 py-3 rounded-xl hover:bg-gray-700 transition-all font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Departments;