import React from 'react';
import { User } from 'lucide-react';

const AdminUserDetail = () => {
  return (
    <div className="p-6">
      <div className="text-center">
        <User className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">User Details</h2>
        <p className="text-gray-600">User details will be displayed here</p>
      </div>
    </div>
  );
};

export default AdminUserDetail;
