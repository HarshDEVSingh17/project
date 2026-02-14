import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { 
  useGetTestsQuery,
  useGetPackagesQuery,
  useGetOffersQuery
} from '../../store/apiSlice';
import { 
  Search, 
  Filter, 
  ShoppingCart, 
  Star, 
  Clock, 
  CheckCircle,
  Heart,
  Loader2
} from 'lucide-react';

const Products = () => {
  const { user } = useSelector((state) => state.auth);
  
  const [activeTab, setActiveTab] = useState('tests');
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 });
  
  // Use RTK Query hooks
  const { data: testsData, isLoading: testsLoading } = useGetTestsQuery();
  const { data: packagesData, isLoading: packagesLoading } = useGetPackagesQuery();
  const { data: offersData, isLoading: offersLoading } = useGetOffersQuery();
  
  const isLoading = testsLoading || packagesLoading || offersLoading;

  const filteredProducts = (products) => {
    if (!products) return [];
    
    return products.filter(product => {
      const matchesSearch = product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPrice = product.price >= priceRange.min && product.price <= priceRange.max;
      return matchesSearch && matchesPrice;
    });
  };

  const ProductCard = ({ product, type }) => (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
      <div className="relative">
        <img 
          src={product.images?.[0] || '/api/placeholder/300/200'} 
          alt={product.name}
          className="w-full h-48 object-cover"
        />
        {product.featured && (
          <span className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
            Featured
          </span>
        )}
        <button className="absolute top-2 left-2 p-2 bg-white rounded-full shadow-md hover:bg-gray-100">
          <Heart className="h-4 w-4 text-gray-600" />
        </button>
      </div>
      
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className={`text-xs font-semibold px-2 py-1 rounded ${
            type === 'test' ? 'bg-blue-100 text-blue-800' :
            type === 'package' ? 'bg-green-100 text-green-800' :
            'bg-purple-100 text-purple-800'
          }`}>
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </span>
          <div className="flex items-center">
            <Star className="h-4 w-4 text-yellow-400 fill-current" />
            <span className="text-sm text-gray-600 ml-1">4.5</span>
          </div>
        </div>
        
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{product.name}</h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
        
        <div className="flex items-center text-sm text-gray-500 mb-3">
          <Clock className="h-4 w-4 mr-1" />
          <span>Reports in 24-48 hours</span>
        </div>
        
        <div className="flex items-center justify-between mb-4">
          <div>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-gray-400 line-through text-sm">
                ₹{product.originalPrice}
              </span>
            )}
            <span className="text-xl font-bold text-gray-900">₹{product.price}</span>
          </div>
          <div className="flex items-center text-green-600 text-sm">
            <CheckCircle className="h-4 w-4 mr-1" />
            <span>NABL Certified</span>
          </div>
        </div>
        
        <div className="flex space-x-2">
          <Link
            to={`/products/${product._id}`}
            className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-200 text-center"
          >
            View Details
          </Link>
          <button className="flex-1 bg-teal-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-teal-700 flex items-center justify-center">
            <ShoppingCart className="h-4 w-4 mr-1" />
            Book Now
          </button>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'tests', label: 'Diagnostic Tests', count: testsData?.data?.length || 0 },
    { id: 'packages', label: 'Health Packages', count: packagesData?.data?.length || 0 },
    { id: 'offers', label: 'Special Offers', count: offersData?.data?.length || 0 },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Diagnostic Tests & Packages</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Comprehensive diagnostic services with accurate results and expert consultation
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search tests or packages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Min Price:</label>
            <input
              type="number"
              value={priceRange.min}
              onChange={(e) => setPriceRange(prev => ({ ...prev, min: parseInt(e.target.value) || 0 }))}
              className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            />
            <label className="text-sm font-medium text-gray-700">Max:</label>
            <input
              type="number"
              value={priceRange.max}
              onChange={(e) => setPriceRange(prev => ({ ...prev, max: parseInt(e.target.value) || 10000 }))}
              className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
          
          <button className="flex items-center justify-center bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200">
            <Filter className="h-4 w-4 mr-2" />
            More Filters
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-teal-500 text-teal-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
              <span className="ml-2 bg-gray-100 text-gray-600 py-1 px-2 rounded-full text-xs">
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeTab === 'tests' && filteredProducts(testsData?.data).map(product => (
          <ProductCard key={product._id} product={product} type="test" />
        ))}
        {activeTab === 'packages' && filteredProducts(packagesData?.data).map(product => (
          <ProductCard key={product._id} product={product} type="package" />
        ))}
        {activeTab === 'offers' && filteredProducts(offersData?.data).map(product => (
          <ProductCard key={product._id} product={product} type="offer" />
        ))}
      </div>

      {/* No Results */}
      {((activeTab === 'tests' && filteredProducts(testsData?.data).length === 0) ||
        (activeTab === 'packages' && filteredProducts(packagesData?.data).length === 0) ||
        (activeTab === 'offers' && filteredProducts(offersData?.data).length === 0)) && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Search className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
          <p className="text-gray-600">Try adjusting your search or filter criteria</p>
        </div>
      )}
    </div>
  );
};

export default Products;
