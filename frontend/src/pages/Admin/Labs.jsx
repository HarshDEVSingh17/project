import React from 'react';
import { Building } from 'lucide-react';

const AdminLabs = () => {
  return (
    <div className="p-6">
      <div className="text-center">
        <Building className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Manage Labs</h2>
        <p className="text-gray-600">Lab management will be implemented here</p>
      </div>
    </div>
  );
};

export default AdminLabs;
