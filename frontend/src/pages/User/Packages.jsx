import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Search, Filter, Star, Clock, Home, ChevronRight, Loader2 } from 'lucide-react';
import { fetchPackages, fetchPopularPackages } from '../../store/slices/packagesSlice';

const Packages = () => {
  const dispatch = useDispatch();
  const { packages, popularPackages, isLoading, error } = useSelector((state) => state.packages);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showPopular, setShowPopular] = useState(true);

  useEffect(() => {
    dispatch(fetchPopularPackages());
    dispatch(fetchPackages());
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      dispatch(fetchPackages({ search: searchTerm }));
    } else {
      dispatch(fetchPackages({ category: selectedCategory }));
    }
  };

  const filteredPackages = showPopular ? popularPackages : packages;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading packages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Health Packages</h1>
          <p className="text-gray-600">Comprehensive health checkup packages for your wellness needs</p>
        </div>

        {/* Toggle Buttons */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setShowPopular(true)}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              showPopular
                ? 'bg-teal-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300'
            }`}
          >
            Popular Packages
          </button>
          <button
            onClick={() => setShowPopular(false)}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              !showPopular
                ? 'bg-teal-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300'
            }`}
          >
            All Packages
          </button>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search for packages..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <select
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="comprehensive">Comprehensive</option>
              <option value="preventive">Preventive</option>
              <option value="specialized">Specialized</option>
              <option value="wellness">Wellness</option>
            </select>
            <button
              type="submit"
              className="bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition"
            >
              Search
            </button>
          </form>
        </div>

        {/* Packages Grid */}
        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-600">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPackages?.map((pkg) => (
              <div
                key={pkg._id}
                className={`bg-white rounded-lg shadow-sm hover:shadow-md transition overflow-hidden ${
                  pkg.popular ? 'ring-2 ring-teal-600' : ''
                }`}
              >
                {pkg.popular && (
                  <div className="bg-teal-600 text-white text-center py-2 text-sm font-medium">
                    ⭐ Most Popular
                  </div>
                )}
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{pkg.name}</h3>
                  <p className="text-gray-600 mb-4">{pkg.description}</p>
                  
                  <div className="mb-4">
                    <span className="inline-block bg-gray-100 text-gray-700 text-sm px-3 py-1 rounded-full">
                      {pkg.category}
                    </span>
                    <span className="inline-block bg-blue-100 text-blue-700 text-sm px-3 py-1 rounded-full ml-2">
                      {pkg.suitableFor}
                    </span>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">Includes {pkg.testsIncluded?.length || 0} tests</p>
                    <div className="flex flex-wrap gap-1">
                      {pkg.testsIncluded?.slice(0, 3).map((test, index) => (
                        <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          {test.testName || test}
                        </span>
                      ))}
                      {pkg.testsIncluded?.length > 3 && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          +{pkg.testsIncluded.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div>
                      {pkg.originalPrice && (
                        <span className="text-gray-500 line-through text-sm mr-2">₹{pkg.originalPrice}</span>
                      )}
                      <span className="text-2xl font-bold text-teal-600">₹{pkg.price}</span>
                    </div>
                    {pkg.discount && (
                      <span className="bg-red-100 text-red-600 text-sm font-medium px-2 py-1 rounded">
                        {pkg.discount}% OFF
                      </span>
                    )}
                  </div>

                  <button className="w-full bg-teal-600 text-white py-3 rounded-lg hover:bg-teal-700 transition">
                    Book Package
                  </button>
                </div>
              </div>
            )) || (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500">No packages found</p>
              </div>
            )}
          </div>
        )}

        {/* Benefits Section */}
        <div className="mt-16 bg-white rounded-lg shadow-sm p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Why Choose Our Health Packages?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Best Value</h3>
              <p className="text-gray-600">Save up to 50% compared to individual tests</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Results</h3>
              <p className="text-gray-600">Get all reports within 24-48 hours</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Home className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Free Home Collection</h3>
              <p className="text-gray-600">Convenient sample collection at your doorstep</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Packages;
