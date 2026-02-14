import React from 'react';
import { CreditCard } from 'lucide-react';

const Checkout = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center">
        <CreditCard className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Checkout</h2>
        <p className="text-gray-600">Checkout functionality will be implemented here</p>
      </div>
    </div>
  );
};

export default Checkout;
