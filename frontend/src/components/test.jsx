import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, Clock, Droplet, X, ChevronDown, ArrowLeft, Info, Star, Home as HomeIcon, Phone, Check, AlertCircle, TrendingUp, Shield, Loader2 } from 'lucide-react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useGetTestsQuery } from '../store/apiSlice';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';

const TestCard = ({ name, price, originalPrice, reportTime, fastingRequired, category, onBook, onAddToCart, description, includes, preparation, discount, popular, homeCollection }) => (
  <div className={`bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border-2 ${popular ? 'border-teal-500' : 'border-gray-100'} group flex flex-col h-full`}>
    {/* Card Header with Badge */}
    <div className="relative">
      <div className="bg-gradient-to-r from-teal-500 to-blue-500 p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1 flex flex-wrap gap-2">
            <span className="text-xs bg-white/20 backdrop-blur-sm text-white px-2 py-1 rounded-full font-medium">
              {category}
            </span>
            {popular && (
              <span className="text-xs bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full font-bold">
                ⭐ Popular
              </span>
            )}
          </div>
          {discount && (
            <div className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
              {discount}% OFF
            </div>
          )}
        </div>
        {/* Test Name - Prominent */}
        <h3 className="text-lg font-bold text-white leading-tight line-clamp-2 group-hover:text-teal-50 transition-colors">
          {name}
        </h3>
      </div>
    </div>

    {/* Card Body */}
    <div className="p-5 flex-1 flex flex-col">
      {description && (
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{description}</p>
      )}

      {/* Key Information Cards */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {/* Report Time - Prominent */}
        <div className="bg-teal-50 border border-teal-200 rounded-lg p-3">
          <div className="flex items-center mb-1">
            <Clock className="w-4 h-4 text-teal-600 mr-1.5 flex-shrink-0" />
            <span className="text-xs font-semibold text-teal-900">Report Time</span>
          </div>
          <p className="text-sm font-bold text-teal-700">{reportTime}</p>
        </div>

        {/* Fasting Requirement - Prominent */}
        <div className={`border rounded-lg p-3 ${fastingRequired ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'}`}>
          <div className="flex items-center mb-1">
            <Droplet className={`w-4 h-4 mr-1.5 flex-shrink-0 ${fastingRequired ? 'text-orange-600' : 'text-green-600'}`} />
            <span className={`text-xs font-semibold ${fastingRequired ? 'text-orange-900' : 'text-green-900'}`}>Fasting</span>
          </div>
          <p className={`text-sm font-bold ${fastingRequired ? 'text-orange-700' : 'text-green-700'}`}>
            {fastingRequired ? 'Required' : 'Not Required'}
          </p>
          {fastingRequired && (
            <p className="text-xs text-orange-600 mt-0.5">8-12 hours</p>
          )}
        </div>
      </div>

      {/* Additional Details */}
      <div className="space-y-2 mb-4 flex-1">
        {homeCollection && (
          <div className="flex items-center text-sm text-gray-700 bg-green-50 px-3 py-2 rounded-lg">
            <HomeIcon className="w-4 h-4 mr-2 text-green-600 flex-shrink-0" />
            <span className="text-green-700 font-medium">Free Home Collection Available</span>
          </div>
        )}

        {includes && (
          <div className="flex items-start text-sm text-gray-700 bg-blue-50 px-3 py-2 rounded-lg">
            <Check className="w-4 h-4 mr-2 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold text-blue-900">Includes: </span>
              <span className="text-blue-700">{includes}</span>
            </div>
          </div>
        )}
      </div>

      {/* Preparation Alert */}
      {/* {preparation && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4">
          <div className="flex items-start">
            <AlertCircle className="w-4 h-4 text-orange-600 mr-2 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-orange-800 mb-1">Sample Preparation:</p>
              <p className="text-xs text-orange-700 line-clamp-2">{preparation}</p>
            </div>
          </div>
        </div>
      )} */}

      {/* Price Section */}
      <div className="pt-4 border-t border-gray-200 mt-auto">
        <div className="mb-3">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900">₹{price?.toLocaleString('en-IN')}</span>
            {originalPrice && originalPrice > price && (
              <span className="text-sm text-gray-500 line-through">₹{originalPrice?.toLocaleString('en-IN')}</span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-1">Inclusive of all taxes</p>
        </div>
        <div className="flex gap-2">
          {onAddToCart && (
            <button 
              onClick={onAddToCart}
              className="flex-1 bg-white border-2 border-teal-600 text-teal-600 hover:bg-teal-50 px-4 py-2.5 rounded-lg font-semibold transition-all shadow-sm hover:shadow-md"
            >
              Add to Cart
            </button>
          )}
          {onBook && (
            <button 
              onClick={onBook}
              className={`${onAddToCart ? 'flex-1' : 'w-full'} bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 rounded-lg font-semibold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 whitespace-nowrap`}
            >
              Book Now
            </button>
          )}
        </div>
      </div>
    </div>
  </div>
);

export default function TestPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [fastingFilter, setFastingFilter] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Fetch tests from API using RTK Query
  const { data: testsData, isLoading, error } = useGetTestsQuery({
    search: searchQuery || undefined,
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    minPrice: priceRange === 'under-500' ? 0 : priceRange === '500-1000' ? 500 : priceRange === 'above-1000' ? 1000 : undefined,
    maxPrice: priceRange === 'under-500' ? 500 : priceRange === '500-1000' ? 1000 : undefined,
    featured: sortBy === 'popular' ? true : undefined,
    limit: 100
  });

  // Get categories from API data
  const categories = ['all', ...new Set(testsData?.data?.map(test => test.category) || [])];

  // Get tests from API or empty array
  const allTests = testsData?.data || [];

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading diagnostic tests...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load tests. Please try again later.</p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Filter and sort tests
  const filteredTests = useMemo(() => {
    let result = allTests;

    // Helper function to get fasting requirement from test
    const getFastingRequired = (test) => {
      if (test.fastingRequired !== undefined) return test.fastingRequired;
      const specs = test.specifications || {};
      return specs.fastingRequired === 'Yes' || specs.fastingRequired === true;
    };

    // Helper function to get report time from test
    const getReportTime = (test) => {
      const specs = test.specifications || {};
      return specs.reportTime || test.reportTime || '24 Hours';
    };

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(test => {
        const name = (test.fullName || test.name || '').toLowerCase();
        const description = (test.description || '').toLowerCase();
        const category = (test.category || '').toLowerCase();
        const sku = (test.sku || '').toLowerCase();
        return name.includes(query) || 
               description.includes(query) || 
               category.includes(query) ||
               sku.includes(query);
      });
    }

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter(test => test.category === selectedCategory);
    }

    // Fasting filter
    if (fastingFilter === 'fasting') {
      result = result.filter(test => getFastingRequired(test));
    } else if (fastingFilter === 'no-fasting') {
      result = result.filter(test => !getFastingRequired(test));
    }

    // Price range filter
    if (priceRange === 'under-500') {
      result = result.filter(test => test.price < 500);
    } else if (priceRange === '500-1000') {
      result = result.filter(test => test.price >= 500 && test.price <= 1000);
    } else if (priceRange === 'above-1000') {
      result = result.filter(test => test.price > 1000);
    }

    // Sort
    if (sortBy === 'price-low') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'time') {
      result = [...result].sort((a, b) => {
        const timeA = parseInt(getReportTime(a)) || 24;
        const timeB = parseInt(getReportTime(b)) || 24;
        return timeA - timeB;
      });
    } else if (sortBy === 'popular') {
      result = [...result].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return result;
  }, [allTests, searchQuery, selectedCategory, sortBy, fastingFilter, priceRange]);

  const activeFiltersCount = 
    (selectedCategory !== 'all' ? 1 : 0) + 
    (sortBy !== 'popular' ? 1 : 0) + 
    (fastingFilter !== 'all' ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0);

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setSortBy('popular');
    setFastingFilter('all');
    setPriceRange('all');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Back Button */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/" className="text-gray-600 hover:text-teal-600 transition">
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                  Diagnostic Tests
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  NABL Certified • Free Home Collection • 24 Hour Reports
                </p>
              </div>
            </div>
            <a href="tel:+911234567890" className="hidden md:flex items-center text-teal-600 font-semibold hover:text-teal-700">
              <Phone className="w-4 h-4 mr-2" />
              +91 123 456 7890
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Info Banner */}
        <div className="bg-gradient-to-r from-teal-500 to-blue-500 rounded-xl p-6 mb-8 text-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-3">
              <div className="bg-white/20 p-3 rounded-lg">
                <HomeIcon className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold">Free Home Collection</p>
                <p className="text-sm opacity-90">Mumbai & Navi Mumbai</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-white/20 p-3 rounded-lg">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold">NABL Certified Lab</p>
                <p className="text-sm opacity-90">99.9% Accurate Results</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-white/20 p-3 rounded-lg">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold">Quick Reports</p>
                <p className="text-sm opacity-90">On WhatsApp & Email</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar and Filter Button */}
        <div className="mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by test name, category, or health condition (e.g., diabetes, thyroid)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent shadow-sm"
            />
          </div>
          
          <div className="relative">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 bg-white border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-sm font-medium"
            >
              <Filter className="w-5 h-5 text-teal-600" />
              <span className="text-gray-700">Filters</span>
              {activeFiltersCount > 0 && (
                <span className="bg-teal-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
              <ChevronDown className={`w-4 h-4 text-gray-600 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Filter Dropdown */}
            {isFilterOpen && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setIsFilterOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-20 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-900 text-lg">Filter Tests</h3>
                    <button
                      onClick={() => setIsFilterOpen(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-5">
                    
                    {/* Category Filter */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Test Category</label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white font-medium"
                      >
                        {categories.map(cat => (
                          <option key={cat} value={cat}>
                            {cat === 'all' ? 'All Categories' : cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Price Range Filter */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Price Range</label>
                      <select
                        value={priceRange}
                        onChange={(e) => setPriceRange(e.target.value)}
                        className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white font-medium"
                      >
                        <option value="all">All Prices</option>
                        <option value="under-500">Under ₹500</option>
                        <option value="500-1000">₹500 - ₹1000</option>
                        <option value="above-1000">Above ₹1000</option>
                      </select>
                    </div>

                    {/* Sort By */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Sort By</label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white font-medium"
                      >
                        <option value="popular">Most Popular</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="time">Fastest Report</option>
                      </select>
                    </div>

                    {/* Fasting Filter */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Fasting Requirement</label>
                      <select
                        value={fastingFilter}
                        onChange={(e) => setFastingFilter(e.target.value)}
                        className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white font-medium"
                      >
                        <option value="all">All Tests</option>
                        <option value="fasting">Fasting Required</option>
                        <option value="no-fasting">No Fasting Needed</option>
                      </select>
                    </div>

                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-6 pt-4 border-t">
                    <button
                      onClick={clearAllFilters}
                      className="flex-1 px-4 py-2.5 border-2 border-gray-200 rounded-lg hover:bg-gray-50 font-semibold text-gray-700 transition-colors"
                    >
                      Clear All
                    </button>
                    <button
                      onClick={() => setIsFilterOpen(false)}
                      className="flex-1 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold transition-colors"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Active Filters Pills */}
        {activeFiltersCount > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            {selectedCategory !== 'all' && (
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-teal-100 text-teal-700 rounded-full text-sm font-medium">
                Category: {selectedCategory}
                <button onClick={() => setSelectedCategory('all')} className="hover:text-teal-900">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {priceRange !== 'all' && (
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-teal-100 text-teal-700 rounded-full text-sm font-medium">
                Price: {priceRange === 'under-500' ? 'Under ₹500' : priceRange === '500-1000' ? '₹500-₹1000' : 'Above ₹1000'}
                <button onClick={() => setPriceRange('all')} className="hover:text-teal-900">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {sortBy !== 'popular' && (
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-teal-100 text-teal-700 rounded-full text-sm font-medium">
                Sort: {sortBy === 'price-low' ? 'Low to High' : sortBy === 'price-high' ? 'High to Low' : 'Fastest Report'}
                <button onClick={() => setSortBy('popular')} className="hover:text-teal-900">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {fastingFilter !== 'all' && (
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-teal-100 text-teal-700 rounded-full text-sm font-medium">
                {fastingFilter === 'fasting' ? 'Fasting Required' : 'No Fasting'}
                <button onClick={() => setFastingFilter('all')} className="hover:text-teal-900">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            <button
              onClick={clearAllFilters}
              className="text-sm text-teal-600 hover:text-teal-700 font-semibold"
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Results Count */}
        <div className="mb-6 flex items-center justify-between bg-white p-4 rounded-lg shadow-sm border border-gray-100">
          <div>
            <p className="text-gray-600">
              Showing <span className="font-bold text-teal-600">{filteredTests.length}</span> tests
              {searchQuery && <span className="ml-1">for "{searchQuery}"</span>}
            </p>
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-teal-600 hover:text-teal-700 text-sm font-semibold flex items-center"
            >
              <X className="w-4 h-4 mr-1" />
              Clear search
            </button>
          )}
        </div>

        {/* Test Cards Grid */}
        {filteredTests.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTests.map(test => {
              // Extract nested fields from specifications
              const specifications = test.specifications || {};
              const reportTime = specifications.reportTime || test.reportTime || '24 Hours';
              const fastingRequired = specifications.fastingRequired === 'Yes' || specifications.fastingRequired === true || test.fastingRequired || false;
              const method = specifications.method || '';
              const sampleQuantity = specifications.sampleQuantity || '';
              
              // Build includes string from specifications
              const includesParts = [];
              if (method) includesParts.push(`Method: ${method}`);
              if (sampleQuantity) includesParts.push(`Sample: ${sampleQuantity}`);
              if (specifications.nabl) includesParts.push('NABL Certified');
              
              return (
                <TestCard
                  key={test._id}
                  name={test.fullName || test.name || 'Unnamed Test'}
                  price={test.price}
                  originalPrice={test.originalPrice}
                  discount={test.originalPrice && test.originalPrice > test.price ? Math.round(((test.originalPrice - test.price) / test.originalPrice) * 100) : null}
                  reportTime={reportTime}
                  fastingRequired={fastingRequired}
                  category={test.category || 'Diagnostic Test'}
                  description={test.description}
                  includes={includesParts.length > 0 ? includesParts.join(' • ') : null}
                  preparation={test.preparation || specifications.sampleGuideline || ''}
                  popular={test.featured || false}
                  homeCollection={test.homeCollection !== false}
                  onAddToCart={() => {
                    dispatch(addToCart(test));
                  }}
                  onBook={() => {
                    // Navigate to checkout with single test
                    dispatch(addToCart(test));
                    navigate('/checkout');
                  }}
                />
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm">
            <div className="text-gray-300 mb-4">
              <Search className="w-20 h-20 mx-auto" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No tests found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your search or filters to find what you need</p>
            <button
              onClick={clearAllFilters}
              className="bg-teal-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-teal-700 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Help Section */}
        <div className="mt-12 bg-gradient-to-r from-teal-50 to-blue-50 rounded-xl p-8 border border-teal-100">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Need Help Choosing a Test?</h3>
            <p className="text-gray-600">Our healthcare experts are here to guide you</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="tel:+911234567890"
              className="flex items-center justify-center gap-2 bg-teal-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-teal-700 transition-all shadow-md hover:shadow-lg"
            >
              <Phone className="w-5 h-5" />
              Call: +91 123 456 7890
            </a>
            <button className="flex items-center justify-center gap-2 bg-white text-teal-600 border-2 border-teal-600 px-8 py-4 rounded-lg font-semibold hover:bg-teal-50 transition-colors">
              <Info className="w-5 h-5" />
              Chat with Expert
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}