import React from 'react';
import { Button } from 'primereact/button';
import { Badge } from 'primereact/badge';
import { Avatar } from 'primereact/avatar';
import { Chip } from 'primereact/chip';
import { useTripSelectors } from '../../store/tripStore';
import { useAuthSelectors } from '../../store/authStore';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, activeTab, onTabChange }) => {
  const tripCount = useTripSelectors.tripCount();
  const activeTripCount = useTripSelectors.activeTripCount();
  const completedTripCount = useTripSelectors.completedTripCount();
  const user = useAuthSelectors.user();
  const isAdmin = useAuthSelectors.isAdmin();
  const isManager = useAuthSelectors.isManager();

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'System Admin';
      case 'manager': return 'Operations Manager';
      case 'driver': return 'Driver';
      default: return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'manager': return 'bg-blue-100 text-blue-800';
      case 'driver': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  // Base menu items for all users
  let menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'pi pi-home',
      badge: null,
      color: 'text-blue-600'
    },
    {
      id: 'trips',
      label: 'Trips',
      icon: 'pi pi-list',
      badge: tripCount.toString(),
      color: 'text-green-600'
    },
    {
      id: 'map',
      label: 'Map',
      icon: 'pi pi-map',
      badge: activeTripCount > 0 ? activeTripCount.toString() : null,
      color: 'text-purple-600'
    }
  ];

  // Add admin/manager specific items
  if (isAdmin || isManager) {
    menuItems = [
      ...menuItems,
      {
        id: 'trucks',
        label: 'Trucks',
        icon: 'pi pi-truck',
        badge: null,
        color: 'text-orange-600'
      },
      {
        id: 'drivers',
        label: 'Drivers',
        icon: 'pi pi-users',
        badge: null,
        color: 'text-indigo-600'
      },
      {
        id: 'customers',
        label: 'Customers',
        icon: 'pi pi-building',
        badge: null,
        color: 'text-cyan-600'
      },
      {
        id: 'reports',
        label: 'Reports',
        icon: 'pi pi-chart-bar',
        badge: null,
        color: 'text-red-600'
      }
    ];
  }

  // Add settings for admin only
  if (isAdmin) {
    menuItems.push({
      id: 'settings',
      label: 'Settings',
      icon: 'pi pi-cog',
      badge: null,
      color: 'text-gray-600'
    });
  }

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white/95 backdrop-blur-sm shadow-xl transform transition-transform duration-300 ease-in-out z-50
        lg:relative lg:translate-x-0 lg:shadow-lg lg:border-r lg:border-gray-200
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-blue-700">
            <div className="flex items-center justify-between mb-4 lg:mb-0">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 bg-white bg-opacity-20 rounded-lg">
                  <i className="pi pi-truck text-white text-lg"></i>
                </div>
                <div className="text-white">
                  <h2 className="text-lg font-bold">Truck Tracer</h2>
                  <p className="text-xs text-blue-100">Transport Management System</p>
                </div>
              </div>
              <Button
                icon="pi pi-times"
                className="p-button-text p-button-rounded text-white hover:bg-white hover:bg-opacity-20 lg:hidden"
                onClick={onClose}
              />
            </div>
          </div>

          {/* User Info */}
          {user && (
            <div className="p-4 bg-gray-50 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <Avatar
                  label={user.name?.charAt(0).toUpperCase()}
                  className="bg-blue-600 text-white"
                  size="large"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{user.name}</p>
                  <Chip
                    label={getRoleLabel(user.role)}
                    className={`text-xs ${getRoleColor(user.role)}`}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Quick Stats */}
          <div className="p-4 bg-gray-50 border-b border-gray-200">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-3 rounded-lg shadow-sm">
                <div className="flex items-center gap-2">
                  <i className="pi pi-truck text-blue-600"></i>
                  <div>
                    <p className="text-xs text-gray-500">Active</p>
                    <p className="font-bold text-blue-600">{activeTripCount}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white p-3 rounded-lg shadow-sm">
                <div className="flex items-center gap-2">
                  <i className="pi pi-check-circle text-green-600"></i>
                  <div>
                    <p className="text-xs text-gray-500">Completed</p>
                    <p className="font-bold text-green-600">{completedTripCount}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {menuItems.map((item) => (
              <Button
                key={item.id}
                className={`
                  w-full justify-start text-left p-3 rounded-xl transition-all duration-200
                  ${activeTab === item.id 
                    ? 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border-blue-200 shadow-sm' 
                    : 'p-button-text text-gray-700 hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50'
                  }
                `}
                onClick={() => {
                  onTabChange(item.id);
                  onClose();
                }}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <i className={`${item.icon} text-lg`}></i>
                    <span className="font-medium">{item.label}</span>
                  </div>
                  {item.badge && (
                    <Badge value={item.badge} severity="info" className="bg-blue-500" />
                  )}
                </div>
              </Button>
            ))}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-gray-200">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-xl shadow-lg">
                  <i className="pi pi-star text-white"></i>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Premium Version</p>
                  <p className="text-xs text-gray-600">Upgrade for more features</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};