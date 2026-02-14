import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ArrowLeft, Save, Plus, X, Loader2 } from 'lucide-react';
import { fetchPackageById, createPackage, updatePackage, fetchTests } from '../../store/slices/packagesSlice';
import toast from 'react-hot-toast';

const PackageForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentPackage, isLoading, tests } = useSelector((state) => state.packages);
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    category: '',
    suitableFor: '',
    testsIncluded: [],
    popular: false,
    isActive: true
  });

  const [newTest, setNewTest] = useState({
    testId: '',
    testName: '',
    included: true
  });

  useEffect(() => {
    dispatch(fetchTests({ limit: 100 }));
    if (isEditing && id) {
      dispatch(fetchPackageById(id));
    }
  }, [dispatch, isEditing, id]);

  useEffect(() => {
    if (currentPackage && isEditing) {
      setFormData({
        name: currentPackage.name || '',
        description: currentPackage.description || '',
        price: currentPackage.price || '',
        originalPrice: currentPackage.originalPrice || '',
        category: currentPackage.category || '',
        suitableFor: currentPackage.suitableFor || '',
        testsIncluded: currentPackage.testsIncluded || [],
        popular: currentPackage.popular || false,
        isActive: currentPackage.isActive !== false
      });
    }
  }, [currentPackage, isEditing]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddTest = () => {
    if (newTest.testId && newTest.testName) {
      setFormData(prev => ({
        ...prev,
        testsIncluded: [...prev.testsIncluded, { ...newTest }]
      }));
      setNewTest({ testId: '', testName: '', included: true });
    }
  };

  const handleRemoveTest = (index) => {
    setFormData(prev => ({
      ...prev,
      testsIncluded: prev.testsIncluded.filter((_, i) => i !== index)
    }));
  };

  const handleTestSelect = (testId) => {
    const selectedTest = tests.find(test => test._id === testId);
    if (selectedTest) {
      setNewTest({
        testId: selectedTest._id,
        testName: selectedTest.name,
        included: true
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const packageData = {
        ...formData,
        price: parseFloat(formData.price),
        originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined
      };

      if (isEditing) {
        await dispatch(updatePackage({ id, packageData })).unwrap();
        toast.success('Package updated successfully');
      } else {
        await dispatch(createPackage(packageData)).unwrap();
        toast.success('Package created successfully');
      }
      
      navigate('/admin/packages');
    } catch (error) {
      toast.error(isEditing ? 'Failed to update package' : 'Failed to create package');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/admin/packages')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Packages
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? 'Edit Package' : 'Create New Package'}
          </h1>
        </div>

        {/* Form */}
        <div className="bg-white rounded-lg shadow-sm p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Package Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Package Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Select Category</option>
                  <option value="comprehensive">Comprehensive</option>
                  <option value="preventive">Preventive</option>
                  <option value="specialized">Specialized</option>
                  <option value="wellness">Wellness</option>
                </select>
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* Original Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Original Price (₹)
                </label>
                <input
                  type="number"
                  name="originalPrice"
                  value={formData.originalPrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="For showing discount"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* Suitable For */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Suitable For *
                </label>
                <select
                  name="suitableFor"
                  value={formData.suitableFor}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Select Target Group</option>
                  <option value="all">All</option>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="senior">Senior Citizens</option>
                  <option value="children">Children</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            {/* Tests Included */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tests Included
              </label>
              <div className="space-y-4">
                {/* Add Test */}
                <div className="flex gap-2">
                  <select
                    value={newTest.testId}
                    onChange={(e) => handleTestSelect(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">Select a test</option>
                    {tests?.map(test => (
                      <option key={test._id} value={test._id}>
                        {test.name} - ₹{test.price}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddTest}
                    disabled={!newTest.testId}
                    className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Tests List */}
                {formData.testsIncluded.length > 0 && (
                  <div className="space-y-2">
                    {formData.testsIncluded.map((test, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                        <div>
                          <span className="font-medium">{test.testName}</span>
                          <span className="text-sm text-gray-600 ml-2">
                            {test.included ? 'Included' : 'Optional'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveTest(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Package Options */}
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="popular"
                  checked={formData.popular}
                  onChange={handleChange}
                  className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Mark as Popular Package</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Package is active and available for booking</span>
              </label>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    {isEditing ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    {isEditing ? 'Update Package' : 'Create Package'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PackageForm;
