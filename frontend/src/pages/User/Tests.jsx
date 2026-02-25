import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Search, Clock, Loader2, ChevronLeft, ChevronRight, X, Droplet, ShoppingCart } from 'lucide-react';
import {
  fetchTests,
  searchTests,
  fetchTestCategories,
  clearError,
} from '../../store/slices/testsSlice';
import { addToCart } from '../../store/slices/cartSlice';
import { useSearchParams, useNavigate } from 'react-router-dom';

const Tests = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // ── Redux state ──────────────────────────────────────────────────────────
  const { tests, isLoading, error, categories, pagination, filters } = useSelector(
    (state) => state.tests
  );

  // ── Local UI state ────────────────────────────────────────────────────────
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState('');

  // ── On mount: load categories + initial data (or URL search query) ────────
  useEffect(() => {
    dispatch(fetchTestCategories());

    const urlSearch = searchParams.get('search');
    if (urlSearch) {
      setSearchInput(urlSearch);
      dispatch(searchTests(urlSearch));
    } else {
      dispatch(fetchTests({ page: 1, limit: 10 }));
    }
  }, []); // runs once

  // ── Re-fetch when category changes ───────────────────────────────────────
  useEffect(() => {
    if (selectedCategory) {
      setSearchInput('');
      dispatch(fetchTests({ category: selectedCategory, page: 1, limit: 10 }));
    } else {
      // "All" selected — only refetch if not on initial mount
      if (!searchParams.get('search')) {
        dispatch(fetchTests({ page: 1, limit: 10 }));
      }
    }
  }, [selectedCategory]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (q) {
      dispatch(searchTests(q));
    } else {
      dispatch(fetchTests({ category: selectedCategory, page: 1, limit: 10 }));
    }
  };

  const handleClearSearch = () => {
    setSearchInput('');
    dispatch(fetchTests({ category: selectedCategory, page: 1, limit: 10 }));
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
  };

  const handlePageChange = (newPage) => {
    dispatch(fetchTests({ category: selectedCategory, page: newPage, limit: 10 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookNow = (test) => {
    navigate(`/book?testId=${test._id}`);
  };

  // ── Full-page loading (first load only) ───────────────────────────────────
  if (isLoading && tests.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading tests...</p>
        </div>
      </div>
    );
  }

  // ── Pagination helper: page numbers with "…" gaps ─────────────────────────
  const buildPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= pagination.totalPages; i++) {
      if (
        i === 1 ||
        i === pagination.totalPages ||
        Math.abs(i - pagination.currentPage) <= 1
      ) {
        pages.push(i);
      }
    }
    // Insert "…" where gaps exist
    const withGaps = [];
    for (let i = 0; i < pages.length; i++) {
      if (i > 0 && pages[i] - pages[i - 1] > 1) {
        withGaps.push('...');
      }
      withGaps.push(pages[i]);
    }
    return withGaps;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── Page Header ── */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Medical Tests</h1>
          <p className="text-gray-600">
            Browse our comprehensive range of diagnostic tests
            {pagination.totalItems > 0 && (
              <span className="ml-2 text-teal-600 font-medium">
                ({pagination.totalItems} tests available)
              </span>
            )}
          </p>
        </div>

        {/* ── Search Bar ── */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search for tests e.g. CBC, Thyroid, Blood Sugar..."
                className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="bg-teal-600 text-white px-8 py-3 rounded-lg hover:bg-teal-700 transition disabled:opacity-50 flex items-center justify-center gap-2 min-w-[110px]"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              Search
            </button>
          </form>
        </div>

        {/* ── Category Filter Pills ── */}
        {categories && categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => handleCategoryChange('')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition border ${
                selectedCategory === ''
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200'
              }`}
            >
              All Tests
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition border ${
                  selectedCategory === cat
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* ── Error Banner ── */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex justify-between items-center">
            <p className="text-red-600 text-sm">{error}</p>
            <button
              onClick={() => dispatch(clearError())}
              className="text-red-400 hover:text-red-600 ml-4 flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── Tests Grid ── */}
        {/* Skeleton while re-fetching (data already loaded once) */}
        {isLoading && tests.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
                <div className="flex justify-between mb-4">
                  <div className="h-5 bg-gray-200 rounded w-3/4" />
                  <div className="h-5 bg-gray-200 rounded w-16" />
                </div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2" />
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-6" />
                <div className="flex justify-between items-center">
                  <div className="h-7 bg-gray-200 rounded w-24" />
                  <div className="h-9 bg-gray-200 rounded w-24" />
                </div>
              </div>
            ))}
          </div>

        ) : tests && tests.length > 0 ? (
          // ✅ Actual test cards
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tests.map((test) => {
              // Extract data from Test model structure
              const testName = test.testName || test.name || 'Unnamed Test';
              const reportTime = test.reportedOn || test.reportTime || '24 Hours';
              const fastingRequired = test.fastingRequired || false;
              const testType = test.testType || test.category || 'Diagnostic Test';
              const method = test.method || '';
              const sampleQuantity = test.sampleQuantity || '';
              
              return (
                <div
                  key={test._id}
                  className="bg-white rounded-lg shadow-sm hover:shadow-md transition p-6 flex flex-col border border-gray-100"
                >
                  {/* Header with Test Name - Prominent */}
                  <div className="mb-4">
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <span className="text-xs text-teal-700 bg-teal-50 px-3 py-1 rounded-full font-medium">
                        {testType}
                      </span>
                      <span
                        className={`flex-shrink-0 text-xs font-semibold px-2 py-1 rounded-full ${
                          test.isActive !== false
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {test.isActive !== false ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 leading-tight mb-2 line-clamp-2">
                      {testName}
                    </h3>
                  </div>

                  {/* Description */}
                  {(test.description || test.sampleGuideline) && (
                    <p className="text-gray-500 text-sm mb-4 flex-1 line-clamp-2">
                      {test.description || test.sampleGuideline || 'No description available.'}
                    </p>
                  )}

                  {/* Key Information Cards */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {/* Report Time - Prominent */}
                    <div className="bg-teal-50 border border-teal-200 rounded-lg p-2.5">
                      <div className="flex items-center mb-1">
                        <Clock className="w-3.5 h-3.5 text-teal-600 mr-1 flex-shrink-0" />
                        <span className="text-xs font-semibold text-teal-900">Report</span>
                      </div>
                      <p className="text-sm font-bold text-teal-700 leading-tight">{reportTime}</p>
                    </div>

                    {/* Fasting Requirement - Prominent */}
                    <div className={`border rounded-lg p-2.5 ${fastingRequired ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'}`}>
                      <div className="flex items-center mb-1">
                        <Droplet className={`w-3.5 h-3.5 mr-1 flex-shrink-0 ${fastingRequired ? 'text-orange-600' : 'text-green-600'}`} />
                        <span className={`text-xs font-semibold ${fastingRequired ? 'text-orange-900' : 'text-green-900'}`}>Fasting</span>
                      </div>
                      <p className={`text-sm font-bold leading-tight ${fastingRequired ? 'text-orange-700' : 'text-green-700'}`}>
                        {fastingRequired ? 'Required' : 'Not Required'}
                      </p>
                      {fastingRequired && (
                        <p className="text-xs text-orange-600 mt-0.5">8-12 hrs</p>
                      )}
                    </div>
                  </div>

                  {/* Additional Test Details */}
                  {(method || sampleQuantity || test.NABL) && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5 mb-4">
                      <div className="text-xs font-semibold text-blue-900 mb-1">Test Details:</div>
                      <div className="text-xs text-blue-700 space-y-0.5">
                        {method && <div>Method: {method}</div>}
                        {sampleQuantity && <div>Sample: {sampleQuantity}</div>}
                        {test.NABL && <div className="text-green-700 font-medium">✓ NABL Certified</div>}
                      </div>
                    </div>
                  )}

                  {/* Price + Actions */}
                  <div className="pt-4 border-t border-gray-100 mt-auto">
                    <div className="mb-3">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-teal-600">₹{test.price?.toLocaleString('en-IN') || test.price}</span>
                        {test.originalPrice && test.originalPrice > test.price && (
                          <span className="text-sm text-gray-400 line-through">
                            ₹{test.originalPrice?.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">Inclusive of taxes</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => dispatch(addToCart(test))}
                        disabled={test.isActive === false}
                        className="flex-1 bg-white border-2 border-teal-600 text-teal-600 hover:bg-teal-50 px-3 py-2 rounded-lg transition text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        Add to Cart
                      </button>
                      <button
                        onClick={() => {
                          dispatch(addToCart(test));
                          navigate('/checkout');
                        }}
                        disabled={test.isActive === false}
                        className="flex-1 bg-teal-600 text-white px-3 py-2 rounded-lg hover:bg-teal-700 transition text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        ) : (
          // Empty state
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No tests found</h3>
            <p className="text-gray-400 mb-6">
              {searchInput
                ? `No results for "${searchInput}". Try a different keyword.`
                : 'No tests available in this category yet.'}
            </p>
            {searchInput && (
              <button
                onClick={handleClearSearch}
                className="bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700 transition text-sm font-medium"
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        {/* ── Pagination (hidden during search) ── */}
        {!searchInput && pagination.totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-10">
            {/* Prev */}
            <button
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="flex items-center gap-1 px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>

            {/* Page numbers */}
            {buildPageNumbers().map((item, idx) =>
              item === '...' ? (
                <span key={`dots-${idx}`} className="px-2 text-gray-400 select-none">…</span>
              ) : (
                <button
                  key={item}
                  onClick={() => handlePageChange(item)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition ${
                    pagination.currentPage === item
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {item}
                </button>
              )
            )}

            {/* Next */}
            <button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
              className="flex items-center gap-1 px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default Tests;