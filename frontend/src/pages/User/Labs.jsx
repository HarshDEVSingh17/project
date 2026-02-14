import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Search, MapPin, Phone, Star, Clock, Shield, Loader2, Filter, CheckCircle } from 'lucide-react';
import { fetchLabs, searchLabs } from '../../store/slices/labsSlice';

const Labs = () => {
  const dispatch = useDispatch();
  const { labs, isLoading, error } = useSelector((state) => state.labs);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');

  useEffect(() => {
    dispatch(fetchLabs());
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      dispatch(searchLabs({ 
        search: searchTerm,
        city: selectedCity,
        specialty: selectedSpecialty 
      }));
    } else {
      dispatch(fetchLabs({ city: selectedCity, specialty: selectedSpecialty }));
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading diagnostic centers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Diagnostic Centers</h1>
          <p className="text-gray-600">Find certified diagnostic centers near you</p>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search by name or location..."
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <select
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
              >
                <option value="">All Cities</option>
                <option value="mumbai">Mumbai</option>
                <option value="delhi">Delhi</option>
                <option value="bangalore">Bangalore</option>
                <option value="pune">Pune</option>
                <option value="hyderabad">Hyderabad</option>
              </select>
              <select
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
              >
                <option value="">All Specialties</option>
                <option value="pathology">Pathology</option>
                <option value="biochemistry">Biochemistry</option>
                <option value="microbiology">Microbiology</option>
                <option value="hematology">Hematology</option>
                <option value="immunology">Immunology</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full md:w-auto bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition"
            >
              Search Centers
            </button>
          </form>
        </div>

        {/* Labs Grid */}
        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-600">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {labs?.map((lab) => (
              <div key={lab._id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition overflow-hidden">
                {/* Lab Header */}
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-1">{lab.name}</h3>
                      {lab.verified && (
                        <div className="flex items-center text-green-600 text-sm">
                          <Shield className="w-4 h-4 mr-1" />
                          Verified Center
                        </div>
                      )}
                    </div>
                    {lab.rating && (
                      <div className="flex items-center bg-yellow-50 px-2 py-1 rounded">
                        <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                        <span className="text-sm font-medium">{lab.rating}</span>
                      </div>
                    )}
                  </div>

                  {/* Address */}
                  <div className="mb-4">
                    <div className="flex items-start text-gray-600">
                      <MapPin className="w-4 h-4 mr-2 mt-1 flex-shrink-0" />
                      <span className="text-sm">{lab.address?.street}, {lab.address?.city}, {lab.address?.state} - {lab.address?.pinCode}</span>
                    </div>
                  </div>

                  {/* Contact */}
                  <div className="mb-4">
                    <div className="flex items-center text-gray-600 mb-2">
                      <Phone className="w-4 h-4 mr-2" />
                      <span className="text-sm">{lab.phone}</span>
                    </div>
                    {lab.email && (
                      <div className="text-sm text-gray-600">
                        Email: {lab.email}
                      </div>
                    )}
                  </div>

                  {/* Specialties */}
                  {lab.specialties && lab.specialties.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-2">Specialties:</p>
                      <div className="flex flex-wrap gap-1">
                        {lab.specialties.slice(0, 3).map((specialty, index) => (
                          <span key={index} className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded">
                            {specialty}
                          </span>
                        ))}
                        {lab.specialties.length > 3 && (
                          <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded">
                            +{lab.specialties.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Features */}
                  <div className="space-y-2 mb-4">
                    {lab.homeCollection && (
                      <div className="flex items-center text-green-600 text-sm">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Home Collection Available
                      </div>
                    )}
                    {lab.operatingHours && (
                      <div className="flex items-center text-gray-600 text-sm">
                        <Clock className="w-4 h-4 mr-2" />
                        {lab.operatingHours}
                      </div>
                    )}
                  </div>

                  {/* License */}
                  {lab.licenseNumber && (
                    <div className="text-xs text-gray-500 mb-4">
                      License No: {lab.licenseNumber}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button className="flex-1 bg-teal-600 text-white py-2 rounded-lg hover:bg-teal-700 transition text-sm">
                      View Details
                    </button>
                    <button className="flex-1 border border-teal-600 text-teal-600 py-2 rounded-lg hover:bg-teal-50 transition text-sm">
                      Book Test
                    </button>
                  </div>
                </div>
              </div>
            )) || (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500">No diagnostic centers found</p>
              </div>
            )}
          </div>
        )}

        {/* Benefits Section */}
        <div className="mt-16 bg-white rounded-lg shadow-sm p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Why Choose Our Partner Labs?</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">NABL Certified</h3>
              <p className="text-gray-600">All labs are NABL accredited for quality assurance</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Highly Rated</h3>
              <p className="text-gray-600">Top-rated centers with excellent patient reviews</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Results</h3>
              <p className="text-gray-600">Fast turnaround time for all test results</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">24/7 Support</h3>
              <p className="text-gray-600">Round-the-clock customer support for all queries</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Labs;
