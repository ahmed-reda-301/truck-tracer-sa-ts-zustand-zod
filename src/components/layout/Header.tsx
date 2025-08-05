import React, { useRef } from 'react';
import { Toolbar } from 'primereact/toolbar';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { Menu } from 'primereact/menu';
import { Badge } from 'primereact/badge';
import { Chip } from 'primereact/chip';
import { useAuthSelectors, useAuthActions } from '../../store/authStore';
import { useTripSelectors } from '../../store/tripStore';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const user = useAuthSelectors.user();
  const { logout } = useAuthActions();
  const activeTrips = useTripSelectors.activeTripCount();
  const menuRef = useRef<Menu>(null);

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin':
        return 'System Admin';
      case 'manager':
        return 'Operations Manager';
      case 'driver':
        return 'Driver';
      default:
        return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'manager':
        return 'bg-blue-100 text-blue-800';
      case 'driver':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const userMenuItems = [
    {
      label: 'Profile',
      icon: 'pi pi-user',
      command: () => {
        // Navigate to profile
      },
    },
    {
      label: 'Settings',
      icon: 'pi pi-cog',
      command: () => {
        // Navigate to settings
      },
    },
    {
      separator: true,
    },
    {
      label: 'Logout',
      icon: 'pi pi-sign-out',
      command: () => {
        logout();
      },
    },
  ];

  const startContent = (
    <div className="flex items-center gap-3">
      <Button
        icon="pi pi-bars"
        className="p-button-text p-button-rounded"
        onClick={onToggleSidebar}
      />
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center w-10 h-10 bg-blue-600 rounded-lg">
          <i className="pi pi-truck text-white text-lg"></i>
        </div>
        <div className="hidden md:block">
          <h1 className="text-xl font-bold text-gray-900">Truck Tracer</h1>
          <p className="text-xs text-gray-500">Transport Management System</p>
        </div>
      </div>
    </div>
  );

  const centerContent = (
    <div className="hidden lg:flex items-center gap-4">
      <div className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-lg">
        <i className="pi pi-truck text-blue-600"></i>
        <span className="text-sm font-medium text-blue-900">
          {activeTrips} Active Trips
        </span>
      </div>
      <div className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-lg">
        <i className="pi pi-check-circle text-green-600"></i>
        <span className="text-sm font-medium text-green-900">System Online</span>
      </div>
    </div>
  );

  const endContent = (
    <div className="flex items-center gap-3">
      {/* Notifications */}
      <Button
        icon="pi pi-bell"
        className="p-button-text p-button-rounded relative"
        badge="3"
        badgeClassName="p-badge-danger"
      />

      {/* Messages */}
      <Button
        icon="pi pi-envelope"
        className="p-button-text p-button-rounded relative"
        badge="5"
        badgeClassName="p-badge-info"
      />

      {/* User Info */}
      <div className="flex items-center gap-3 border-l pl-3">
        <div className="hidden md:block text-right">
          <p className="text-sm font-medium text-gray-900">{user?.name}</p>
          <Chip
            label={getRoleLabel(user?.role || '')}
            className={`text-xs ${getRoleColor(user?.role || '')}`}
          />
        </div>
        
        <div className="relative">
          <Avatar
            label={user?.name?.charAt(0).toUpperCase()}
            className="bg-blue-600 text-white cursor-pointer hover:bg-blue-700 transition-colors"
            size="large"
            shape="circle"
            onClick={(e) => menuRef.current?.toggle(e)}
          />
          <Menu
            ref={menuRef}
            model={userMenuItems}
            popup
            className="mt-2"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <Toolbar
        start={startContent}
        center={centerContent}
        end={endContent}
        className="px-4 py-3"
      />
    </div>
  );
};