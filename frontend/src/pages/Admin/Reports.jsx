import React from 'react';
import { BarChart3 } from 'lucide-react';

const AdminReports = () => {
  return (
    <div className="p-6">
      <div className="text-center">
        <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Reports & Analytics</h2>
        <p className="text-gray-600">Reports and analytics will be displayed here</p>
      </div>
    </div>
  );
};

export default AdminReports;
