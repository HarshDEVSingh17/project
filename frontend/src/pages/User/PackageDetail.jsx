import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Star, Clock, Home, ArrowLeft, Loader2, CheckCircle, Users, Calendar } from 'lucide-react';
import { fetchPackageById } from '../../store/slices/packagesSlice';

const PackageDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentPackage, isLoading, error } = useSelector((state) => state.packages);

  useEffect(() => {
    if (id) {
      dispatch(fetchPackageById(id));
    }
  }, [dispatch, id]);

  const handleBookNow = () => {
    navigate(`/bookings?package=${id}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading package details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/packages')}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
          >
            Back to Packages
          </button>
        </div>
      </div>
    );
  }

  if (!currentPackage) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Package not found</p>
          <button
            onClick={() => navigate('/packages')}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
          >
            Back to Packages
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/packages')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Packages
        </button>

        {/* Package Header */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-8">
          <div className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{currentPackage.name}</h1>
                  {currentPackage.popular && (
                    <span className="bg-teal-100 text-teal-800 text-sm font-medium px-3 py-1 rounded">
                      ⭐ Most Popular
                    </span>
                  )}
                </div>
                <p className="text-gray-600 text-lg">{currentPackage.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {/* Price */}
              <div className="text-center p-6 bg-gray-50 rounded-lg">
                <p className="text-gray-600 mb-2">Package Price</p>
                {currentPackage.originalPrice && (
                  <span className="text-gray-500 line-through text-sm block mb-1">₹{currentPackage.originalPrice}</span>
                )}
                <p className="text-3xl font-bold text-teal-600">₹{currentPackage.price}</p>
                {currentPackage.discount && (
                  <span className="bg-red-100 text-red-600 text-sm font-medium px-2 py-1 rounded mt-2 inline-block">
                    {currentPackage.discount}% OFF
                  </span>
                )}
              </div>

              {/* Tests Included */}
              <div className="text-center p-6 bg-gray-50 rounded-lg">
                <p className="text-gray-600 mb-2">Tests Included</p>
                <p className="text-3xl font-bold text-gray-900">{currentPackage.testsIncluded?.length || 0}</p>
              </div>

              {/* Category */}
              <div className="text-center p-6 bg-gray-50 rounded-lg">
                <p className="text-gray-600 mb-2">Category</p>
                <p className="text-xl font-semibold capitalize">{currentPackage.category}</p>
              </div>

              {/* Suitable For */}
              <div className="text-center p-6 bg-gray-50 rounded-lg">
                <p className="text-gray-600 mb-2">Suitable For</p>
                <p className="text-xl font-semibold capitalize">{currentPackage.suitableFor}</p>
              </div>
            </div>

            {/* Book Now Button */}
            <div className="flex justify-center">
              <button
                onClick={handleBookNow}
                className="bg-teal-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-teal-700 transition"
              >
                Book This Package
              </button>
            </div>
          </div>
        </div>

        {/* Tests Included */}
        <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Tests Included in this Package</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentPackage.testsIncluded?.map((test, index) => (
              <div key={index} className="flex items-center p-4 border border-gray-200 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">{test.testName || test}</p>
                  {test.description && (
                    <p className="text-sm text-gray-600">{test.description}</p>
                  )}
                </div>
              </div>
            )) || (
              <p className="text-gray-500">No tests information available</p>
            )}
          </div>
        </div>

        {/* Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Package Benefits</h3>
            <ul className="space-y-3">
              <li className="flex items-center text-gray-600">
                <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                Comprehensive health screening
              </li>
              <li className="flex items-center text-gray-600">
                <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                Cost-effective compared to individual tests
              </li>
              <li className="flex items-center text-gray-600">
                <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                NABL certified laboratory
              </li>
              <li className="flex items-center text-gray-600">
                <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                Accurate and reliable results
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sample Collection</h3>
            <div className="space-y-3">
              <div className="flex items-center text-gray-600">
                <Home className="w-5 h-5 mr-3 text-teal-600" />
                Free home collection available
              </div>
              <div className="flex items-center text-gray-600">
                <Calendar className="w-5 h-5 mr-3 text-teal-600" />
                Schedule at your convenience
              </div>
              <div className="flex items-center text-gray-600">
                <Users className="w-5 h-5 mr-3 text-teal-600" />
                Certified phlebotomists
              </div>
              <div className="flex items-center text-gray-600">
                <Clock className="w-5 h-5 mr-3 text-teal-600" />
                Reports within 24-48 hours
              </div>
            </div>
          </div>
        </div>

        {/* Preparation Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Preparation Instructions</h3>
          <ul className="space-y-2 text-gray-700">
            <li>• Fasting for 10-12 hours may be required</li>
            <li>• Drink plenty of water (unless advised otherwise)</li>
            <li>• Avoid alcohol and heavy exercise 24 hours before</li>
            <li>• Bring previous medical reports if any</li>
            <li>• Wear comfortable clothing for sample collection</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PackageDetail;
