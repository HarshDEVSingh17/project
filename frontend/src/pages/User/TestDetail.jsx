import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Clock, Home, Star, ArrowLeft, Loader2, Calendar, User } from 'lucide-react';
import { fetchTestById } from '../../store/slices/testsSlice';
import toast from 'react-hot-toast';

const TestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentTest, isLoading, error } = useSelector((state) => state.tests);

  useEffect(() => {
    if (id) {
      dispatch(fetchTestById(id));
    }
  }, [dispatch, id]);

  const handleBookNow = () => {
    // Navigate to booking page with test ID
    navigate(`/bookings?test=${id}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading test details...</p>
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
            onClick={() => navigate('/tests')}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
          >
            Back to Tests
          </button>
        </div>
      </div>
    );
  }

  if (!currentTest) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Test not found</p>
          <button
            onClick={() => navigate('/tests')}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
          >
            Back to Tests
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
          onClick={() => navigate('/tests')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Tests
        </button>

        {/* Test Details */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{currentTest.name}</h1>
                <p className="text-gray-600">{currentTest.description}</p>
              </div>
              {currentTest.isActive && (
                <span className="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded">
                  Available
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              {/* Price */}
              <div className="text-center p-6 bg-gray-50 rounded-lg">
                <p className="text-gray-600 mb-2">Price</p>
                <p className="text-3xl font-bold text-teal-600">₹{currentTest.price}</p>
              </div>

              {/* Duration */}
              <div className="text-center p-6 bg-gray-50 rounded-lg">
                <Clock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600 mb-2">Duration</p>
                <p className="text-xl font-semibold">{currentTest.duration} mins</p>
              </div>

              {/* Category */}
              <div className="text-center p-6 bg-gray-50 rounded-lg">
                <p className="text-gray-600 mb-2">Category</p>
                <p className="text-xl font-semibold capitalize">{currentTest.category}</p>
              </div>
            </div>

            {/* Preparation Instructions */}
            {currentTest.preparation && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Preparation Instructions</h2>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-gray-700">{currentTest.preparation}</p>
                </div>
              </div>
            )}

            {/* Parameters */}
            {currentTest.parameters && currentTest.parameters.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Test Parameters</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentTest.parameters.map((param, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <p className="font-medium text-gray-900">{param}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Book Now Button */}
            <div className="flex justify-center">
              <button
                onClick={handleBookNow}
                className="bg-teal-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-teal-700 transition"
              >
                Book This Test
              </button>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Why Choose This Test?</h3>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-center">
                <Star className="w-4 h-4 text-yellow-400 mr-2" />
                NABL certified lab
              </li>
              <li className="flex items-center">
                <Star className="w-4 h-4 text-yellow-400 mr-2" />
                Accurate results
              </li>
              <li className="flex items-center">
                <Star className="w-4 h-4 text-yellow-400 mr-2" />
                Fast turnaround time
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sample Collection</h3>
            <div className="space-y-3">
              <div className="flex items-center text-gray-600">
                <Home className="w-5 h-5 mr-2 text-teal-600" />
                Free home collection available
              </div>
              <div className="flex items-center text-gray-600">
                <Calendar className="w-5 h-5 mr-2 text-teal-600" />
                Schedule at your convenience
              </div>
              <div className="flex items-center text-gray-600">
                <User className="w-5 h-5 mr-2 text-teal-600" />
                Certified phlebotomists
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestDetail;
