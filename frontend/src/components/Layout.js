import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiCheckCircle, FiXCircle, FiMessageSquare } from 'react-icons/fi';
import api from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import {
  FiHome,
  FiFileText,
  FiInbox,
  FiSend,
  FiUsers,
  FiSettings,
  FiLogOut,
  FiBell,
  FiMenu,
  FiX,
  FiSearch,
  FiHeart,
  FiUser,
  FiActivity
} from 'react-icons/fi';
import CaseReminders from './CaseReminders'; // Add at top

const Layout = ({ children }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: FiHome, roles: ['admin', 'department_user'] },
    { name: 'All Cases', href: '/cases', icon: FiFileText, roles: ['admin', 'department_user'] },
    { name: 'My Cases', href: '/my-cases', icon: FiUser, roles: ['admin', 'department_user'] }, // Add this
    { name: 'Inbox', href: '/inbox', icon: FiInbox, roles: ['department_user'] },
    { name: 'Outbox', href: '/outbox', icon: FiSend, roles: ['department_user'] },
    { name: 'Users', href: '/users', icon: FiUsers, roles: ['admin'] },
    { name: 'Departments', href: '/departments', icon: FiSettings, roles: ['admin'] },
    { name: 'Activity Log', href: '/activity-log', icon: FiActivity, roles: ['admin'] }, // Add this
  ];

  const filteredNavigation = navigation.filter((item) =>
    item.roles.includes(user?.role)
  );

  const [searchQuery, setSearchQuery] = useState('');

  // Add search handler
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/cases?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };
  // Inside the Layout component, add these states after existing states:
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

// Add this useEffect to fetch notifications
  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Poll for new notifications every 30 seconds
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data.data);
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      fetchNotifications();
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      {/* Top Navigation - Fixed */}
      <nav className="bg-gray-900/95 backdrop-blur-xl shadow-2xl border-b border-gray-700 fixed top-0 w-full z-30">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-all"
              >
                {sidebarOpen ? <FiX size={24} /> : <FiMenu size={24} />}
              </button>
              
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-xl">
                  <FiFileText className="text-white" size={24} />
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    University E-Office
                  </h1>
                  <p className="text-xs text-gray-500">Case Tracking System</p>
                </div>
              </div>
            </div>

            {/* Search Bar - Hidden on mobile */}
            <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              
                <form onSubmit={handleSearch} className="relative w-full">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search cases by number or title..."
                    className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </form>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-all"
                >
                  <FiBell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown */}
                {showNotifications && (
                  <>
                    <div 
                      className="fixed inset-0 z-30" 
                      onClick={() => setShowNotifications(false)}
                    ></div>
                    <div className="absolute right-0 mt-2 w-96 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl z-40 max-h-[500px] overflow-hidden">
                      {/* Header */}
                      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 flex justify-between items-center">
                        <h3 className="text-white font-semibold">Notifications</h3>
                        {unreadCount > 0 && (
                          <button 
                            onClick={markAllAsRead}
                            className="text-xs text-white bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full transition-all"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      {/* Notification List */}
                      <div className="overflow-y-auto max-h-[400px]">
                        {notifications.length === 0 ? (
                          <div className="p-8 text-center">
                            <FiBell className="mx-auto text-gray-600 mb-3" size={48} />
                            <p className="text-gray-400">No notifications</p>
                          </div>
                        ) : (
                          notifications.map((notif) => (
                            <div
                              key={notif.id}
                              className={`p-4 border-b border-gray-700 hover:bg-gray-800 transition-all cursor-pointer ${
                                !notif.is_read ? 'bg-blue-900/20' : ''
                              }`}
                              onClick={() => {
                                markAsRead(notif.id);
                                navigate(`/cases/${notif.case_id}`);
                                setShowNotifications(false);
                              }}
                            >
                              <div className="flex items-start space-x-3">
                                <div className={`p-2 rounded-lg ${
                                  notif.type === 'case_assigned' ? 'bg-blue-500/20' :
                                  notif.type === 'case_forwarded' ? 'bg-purple-500/20' :
                                  notif.type === 'case_approved' ? 'bg-green-500/20' :
                                  notif.type === 'case_rejected' ? 'bg-red-500/20' :
                                  'bg-gray-500/20'
                                }`}>
                                  {notif.type === 'case_assigned' && <FiInbox className="text-blue-400" size={18} />}
                                  {notif.type === 'case_forwarded' && <FiSend className="text-purple-400" size={18} />}
                                  {notif.type === 'case_approved' && <FiCheckCircle className="text-green-400" size={18} />}
                                  {notif.type === 'case_rejected' && <FiXCircle className="text-red-400" size={18} />}
                                  {notif.type === 'comment_added' && <FiMessageSquare className="text-gray-400" size={18} />}
                                </div>
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-white">{notif.title}</p>
                                  <p className="text-xs text-gray-400 mt-1">{notif.message}</p>
                                  <p className="text-xs text-gray-500 mt-2">
                                    {format(new Date(notif.created_at), 'MMM dd, yyyy HH:mm')}
                                  </p>
                                </div>
                                {!notif.is_read && (
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* User Profile */}
              <div className="flex items-center space-x-3 bg-gray-800/50 rounded-xl px-4 py-2 border border-gray-700">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-white">{user?.name}</p>
                  <p className="text-xs text-gray-400">{user?.department_name || user?.role}</p>
                </div>
                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg">
                  {user?.name?.charAt(0)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <div className="flex pt-16">
        {/* Sidebar - Fixed with scroll */}
        <aside
          className={`${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:static w-64 bg-gray-900/95 backdrop-blur-xl border-r border-gray-700 transition-transform duration-300 z-20 shadow-2xl`}
          style={{
            top: '64px', // Height of top nav (16 * 4px = 64px)
            bottom: '60px', // Height of footer
            overflowY: 'auto',
            height: 'calc(100vh - 64px - 60px)'
          }}
        >
          <nav className="py-8 px-4 space-y-2">
            {filteredNavigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-105'
                      : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon size={20} />
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}

            <div className="pt-6 mt-6 border-t border-gray-700">
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all"
              >
                <FiLogOut size={20} />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Content - Scrollable */}
        <main 
          className="flex-1 overflow-y-auto"
          style={{
            marginLeft: '0',
            paddingBottom: '80px', // Space for footer
            minHeight: 'calc(100vh - 64px)', // Full height minus top nav
          }}
        >
          <div className="p-6 lg:ml-0">
            {children}
          </div>
        </main>
      </div>

      {/* Fixed Footer at Bottom */}
      <footer className="bg-gray-900/95 backdrop-blur-xl border-t border-gray-700 fixed bottom-0 left-0 right-0 z-20">
        <div className="px-6 py-3">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-2 md:space-y-0">
            <div className="flex items-center space-x-2 text-xs text-gray-400">
              <span>© 2024 University E-Office System</span>
              <span className="hidden md:inline">•</span>
              <span className="hidden md:inline">All rights reserved</span>
            </div>
            
            <div className="flex items-center space-x-3 text-xs">
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                Privacy Policy
              </a>
              <span className="text-gray-700">•</span>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                Terms of Service
              </a>
              <span className="text-gray-700">•</span>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                Support
              </a>
            </div>

            <div className="flex items-center space-x-2 text-xs text-gray-400">
              <span>Made with</span>
              <FiHeart className="text-red-500 animate-pulse" size={14} />
              <span>v1.0.0</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-10"
          onClick={() => setSidebarOpen(false)}
          style={{ top: '64px' }}
        ></div>
      )}
      {/* Add this before the closing div */}
      <CaseReminders />
    </div>
  );
};

export default Layout;