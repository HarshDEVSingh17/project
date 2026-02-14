import React from 'react';
import { Bell } from 'lucide-react';

const AdminNotifications = () => {
  return (
    <div className="p-6">
      <div className="text-center">
        <Bell className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Notifications</h2>
        <p className="text-gray-600">Notification management will be implemented here</p>
      </div>
    </div>
  );
};

export default AdminNotifications;
