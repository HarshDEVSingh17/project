import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { MapPin, Phone, Mail, Clock, Star, Shield, ArrowLeft, Loader2, CheckCircle, Calendar, Users } from 'lucide-react';
import { fetchLabById } from '../../store/slices/labsSlice';

const LabDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentLab, isLoading, error } = useSelector((state) => state.labs);

  useEffect(() => {
    if (id) {
      dispatch(fetchLabById(id));
    }
  }, [dispatch, id]);

  const handleBookTest = () => {
    navigate(`/bookings?lab=${id}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading lab details...</p>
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
            onClick={() => navigate('/labs')}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
          >
            Back to Labs
          </button>
        </div>
      </div>
    );
  }

  if (!currentLab) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Lab not found</p>
          <button
            onClick={() => navigate('/labs')}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
          >
            Back to Labs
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
          onClick={() => navigate('/labs')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Labs
        </button>

        {/* Lab Header */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-8">
          <div className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{currentLab.name}</h1>
                  {currentLab.verified && (
                    <div className="flex items-center text-green-600">
                      <Shield className="w-5 h-5 mr-1" />
                      <span className="font-medium">Verified</span>
                    </div>
                  )}
                </div>
                {currentLab.rating && (
                  <div className="flex items-center mb-4">
                    <Star className="w-5 h-5 text-yellow-400 fill-current mr-1" />
                    <span className="font-semibold mr-2">{currentLab.rating}</span>
                    <span className="text-gray-600">({currentLab.totalReviews || 0} reviews)</span>
                  </div>
                )}
              </div>
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-4">
                <div className="flex items-start">
                  <MapPin className="w-5 h-5 text-gray-400 mr-3 mt-1" />
                  <div>
                    <p className="font-medium text-gray-900">Address</p>
                    <p className="text-gray-600">
                      {currentLab.address?.street},<br />
                      {currentLab.address?.city}, {currentLab.address?.state} - {currentLab.address?.pinCode}
                    </p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Phone className="w-5 h-5 text-gray-400 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">Phone</p>
                    <p className="text-gray-600">{currentLab.phone}</p>
                  </div>
                </div>
                {currentLab.email && (
                  <div className="flex items-center">
                    <Mail className="w-5 h-5 text-gray-400 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">Email</p>
                      <p className="text-gray-600">{currentLab.email}</p>
                    </div>
                  </div>
                )}
              </div>
              <div className="space-y-4">
                {currentLab.operatingHours && (
                  <div className="flex items-start">
                    <Clock className="w-5 h-5 text-gray-400 mr-3 mt-1" />
                    <div>
                      <p className="font-medium text-gray-900">Operating Hours</p>
                      <p className="text-gray-600">{currentLab.operatingHours}</p>
                    </div>
                  </div>
                )}
                {currentLab.licenseNumber && (
                  <div className="flex items-start">
                    <Shield className="w-5 h-5 text-gray-400 mr-3 mt-1" />
                    <div>
                      <p className="font-medium text-gray-900">License Number</p>
                      <p className="text-gray-600">{currentLab.licenseNumber}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={handleBookTest}
                className="flex-1 bg-teal-600 text-white py-3 rounded-lg hover:bg-teal-700 transition font-medium"
              >
                Book Test at This Lab
              </button>
              <button className="flex-1 border border-teal-600 text-teal-600 py-3 rounded-lg hover:bg-teal-50 transition font-medium">
                Call Lab
              </button>
            </div>
          </div>
        </div>

        {/* Services and Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Specialties */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Specialties</h3>
            <div className="grid grid-cols-2 gap-3">
              {currentLab.specialties?.map((specialty, index) => (
                <div key={index} className="flex items-center bg-blue-50 p-3 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-blue-600 mr-2" />
                  <span className="text-sm font-medium text-blue-900">{specialty}</span>
                </div>
              )) || (
                <p className="text-gray-500">No specialties listed</p>
              )}
            </div>
          </div>

          {/* Features */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Features & Services</h3>
            <div className="space-y-3">
              {currentLab.homeCollection && (
                <div className="flex items-center text-green-600">
                  <CheckCircle className="w-5 h-5 mr-3" />
                  <span className="font-medium">Home Sample Collection</span>
                </div>
              )}
              <div className="flex items-center text-gray-600">
                <CheckCircle className="w-5 h-5 mr-3" />
                <span>NABL Certified Laboratory</span>
              </div>
              <div className="flex items-center text-gray-600">
                <CheckCircle className="w-5 h-5 mr-3" />
                <span>Qualified Technicians</span>
              </div>
              <div className="flex items-center text-gray-600">
                <CheckCircle className="w-5 h-5 mr-3" />
                <span>Digital Reports</span>
              </div>
            </div>
          </div>
        </div>

        {/* About Lab */}
        {currentLab.description && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">About This Lab</h3>
            <p className="text-gray-600">{currentLab.description}</p>
          </div>
        )}

        {/* Why Choose This Lab */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Why Choose {currentLab.name}?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-teal-600" />
              </div>
              <h4 className="font-medium text-gray-900 mb-2">Quality Assurance</h4>
              <p className="text-sm text-gray-600">NABL certified with strict quality control measures</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-teal-600" />
              </div>
              <h4 className="font-medium text-gray-900 mb-2">Expert Staff</h4>
              <p className="text-sm text-gray-600">Experienced technicians and pathologists</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-teal-600" />
              </div>
              <h4 className="font-medium text-gray-900 mb-2">Quick Results</h4>
              <p className="text-sm text-gray-600">Fast turnaround time for accurate results</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LabDetail;
