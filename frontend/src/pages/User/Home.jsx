import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Search, Phone, MapPin, Clock, ChevronRight, Menu, X, Heart, Users, Award, Microscope, Shield, Star, Home, Zap, FileText, Calendar, User, LogOut, Loader2 } from 'lucide-react';
import { useGetTestsQuery, useGetPackagesQuery } from '../../store/apiSlice';
import toast from 'react-hot-toast';

// Static data that doesn't come from API
const STATIC_DATA = {
  services: [
    { id: 1, name: 'Home Sample Collection', icon: Home, desc: 'Free home visit across all major cities', highlight: 'Free Service' },
    { id: 2, name: 'Radiology Services', icon: Microscope, desc: 'X-Ray, CT, MRI & Ultrasound with latest equipment', highlight: 'Advanced Tech' },
    { id: 3, name: 'Pathology Lab', icon: Award, desc: 'NABL certified lab with 99.9% accuracy', highlight: 'NABL Certified' },
    { id: 4, name: 'Digital Reports', icon: FileText, desc: 'Get reports on WhatsApp within 24 hours', highlight: '24 Hour TAT' }
  ],
  whyChooseUs: [
    { icon: Shield, title: 'NABL & ISO Certified', desc: 'Government approved and internationally certified lab' },
    { icon: Users, title: '50,000+ Happy Patients', desc: 'Trusted by families across Mumbai' },
    { icon: Zap, title: 'Quick Results', desc: 'Reports within 24 hours, emergency in 6 hours' },
    { icon: Star, title: '4.8★ Rating', desc: 'Highly rated on Google and Practo' }
  ]
};

const DiagnosticCenterHomepage = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  
  // Use RTK Query hooks
  const { data: testsData, isLoading: testsLoading, error: testsError } = useGetTestsQuery({ limit: 10 });
  const { data: packagesData, isLoading: packagesLoading, error: packagesError } = useGetPackagesQuery({ limit: 10 });

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/tests?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleLogout = () => {
    navigate('/login');
  };

  // Show loading state
  if (testsLoading || packagesLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading diagnostic services...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (testsError || packagesError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load data. Please try again later.</p>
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              {/* <span className="text-xl font-bold text-gray-900">HealthCare Diagnostics</span> */}
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              <Link to="/test" className="text-gray-700 hover:text-teal-600 transition">Tests</Link>
              <a href="#packages" className="text-gray-700 hover:text-teal-600 transition">Packages</a>
              <a href="#services" className="text-gray-700 hover:text-teal-600 transition">Services</a>
              <a href="#contact" className="text-gray-700 hover:text-teal-600 transition">Contact</a>
            </nav>

            <div className="hidden md:flex items-center space-x-4">
              <a href="tel:+911234567890" className="flex items-center text-teal-600 font-semibold">
                <Phone className="w-4 h-4 mr-2" />
                +91 123 456 7890
              </a>
              {isAuthenticated ? (
                <div className="flex items-center space-x-3">
                  {user?.role === 'admin' && (
                    <button
                      onClick={() => navigate("/admin")}
                      className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700"
                    >
                      Admin
                    </button>
                  )}
                  <div className="relative group">
                    <button className="flex items-center space-x-2 text-gray-700 hover:text-teal-600 font-medium">
                      <User className="w-5 h-5" />
                      <span className="text-sm">{user?.name}</span>
                    </button>
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        My Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => navigate("/login")}
                    className="text-teal-600 hover:text-teal-700 font-medium"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => navigate("/register")}
                    className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-teal-700"
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {menuOpen && (
            <nav className="md:hidden pb-4 space-y-2">
              <Link to="/test" className="block py-2 text-gray-700">Tests</Link>
              <a href="#packages" className="block py-2 text-gray-700">Packages</a>
              <a href="#services" className="block py-2 text-gray-700">Services</a>
              <a href="#contact" className="block py-2 text-gray-700">Contact</a>
            </nav>
          )}
        </div>
      </header>

      {/* Hero Section with Image */}
      <section className="bg-gradient-to-br from-teal-50 to-blue-50 py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div>
              <div className="inline-block bg-teal-100 text-teal-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
                ✓ NABL Certified | ISO 9001:2015
              </div>
              <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
                Your Health, Our Priority
              </h1>
              <p className="text-lg md:text-xl text-gray-600 mb-6">
                Trusted diagnostic services with accurate results, delivered to your doorstep across Mumbai
              </p>

              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex items-center space-x-2">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Home className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Free Home Collection</p>
                    <p className="text-sm text-gray-600">Mumbai & Navi Mumbai</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">24 Hour Reports</p>
                    <p className="text-sm text-gray-600">On WhatsApp & Email</p>
                  </div>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative mb-6">
                <input
                  type="text"
                  placeholder="Search for tests, packages, or health conditions..."
                  className="w-full px-6 py-4 pr-12 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={handleSearchKeyPress}
                />
                <button 
                  onClick={handleSearch}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-teal-600 text-white p-3 rounded-full hover:bg-teal-700 transition"
                >
                  <Search className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Right Image */}
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                {/* Replace with actual image */}
                <div className="bg-gradient-to-br from-teal-400 to-blue-500 aspect-[4/3] flex items-center justify-center">
                  <div className="text-center text-white p-8">
                    <Microscope className="w-24 h-24 mx-auto mb-4 opacity-80" />
                    <p className="text-xl font-semibold">Professional Lab Equipment</p>
                    <p className="text-sm opacity-90">State-of-the-art diagnostic technology</p>
                  </div>
                </div>
                {/* You can replace the above div with: */}
                {/* <img 
                  src="/images/lab-equipment.jpg" 
                  alt="Modern diagnostic lab" 
                  className="w-full h-full object-cover"
                /> */}
              </div>

              {/* Floating Badge */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-lg p-4 max-w-xs">
                <div className="flex items-center space-x-3">
                  <div className="bg-yellow-100 p-3 rounded-lg">
                    <Star className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">4.8★ Rated</p>
                    <p className="text-sm text-gray-600">2,500+ Reviews</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16">
            {[
              { icon: Users, label: 'Patients Served', value: '50,000+' },
              { icon: Microscope, label: 'Tests Available', value: '500+' },
              { icon: Award, label: 'NABL Certified', value: 'Yes' },
              { icon: Clock, label: 'Report Time', value: '24 Hours' }
            ].map((stat, idx) => (
              <div key={idx} className="bg-white p-6 rounded-lg shadow-sm text-center hover:shadow-md transition">
                <stat.icon className="w-8 h-8 mx-auto text-teal-600 mb-2" />
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-lg text-gray-600">Simple steps to get your health checkup done</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { 
                step: '1', 
                title: 'Book Online or Call', 
                desc: 'Choose your test and book through website, app, or call us',
                icon: Calendar
              },
              { 
                step: '2', 
                title: 'Free Home Collection', 
                desc: 'Our certified phlebotomist visits your home at your preferred time',
                icon: Home
              },
              { 
                step: '3', 
                title: 'Sample Testing', 
                desc: 'Samples tested in our NABL certified lab with advanced equipment',
                icon: Microscope
              },
              { 
                step: '4', 
                title: 'Get Digital Report', 
                desc: 'Receive verified reports on WhatsApp/Email within 24 hours',
                icon: FileText
              }
            ].map((item, idx) => (
              <div key={idx} className="relative text-center">
                <div className="relative inline-block mb-4">
                  <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto">
                    <item.icon className="w-10 h-10 text-teal-600" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-teal-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                    {item.step}
                  </div>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.desc}</p>
                {idx < 3 && (
                  <ChevronRight className="hidden md:block absolute top-10 -right-4 w-8 h-8 text-gray-300" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Special Offers */}
      <section className="py-12 bg-gradient-to-br from-orange-50 to-red-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Limited Time Offers</h2>
              <p className="text-gray-600 mt-2">Save up to 50% on popular health packages</p>
            </div>
            <a href="#all-offers" className="text-teal-600 font-semibold flex items-center hover:text-teal-700">
              View All <ChevronRight className="w-5 h-5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {packagesData?.data?.slice(0, 3).map((pkg) => (
              <div key={pkg._id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-xl transition">
                <div className="flex justify-between items-start mb-4">
                  {pkg.originalPrice && (
                    <div className="bg-red-100 text-red-600 text-sm font-bold px-3 py-1 rounded-full">
                      {Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100)}% OFF
                    </div>
                  )}
                  <div className="bg-green-100 text-green-700 text-xs font-semibold px-2 py-1 rounded">
                    Limited Time
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{pkg.name}</h3>
                <p className="text-gray-600 mb-4">✓ {pkg.description}</p>
                <p className="text-gray-600 mb-4 text-sm">✓ Free home sample collection</p>
                <div className="flex items-baseline space-x-2 mb-4">
                  <span className="text-3xl font-bold text-teal-600">₹{pkg.price}</span>
                  {pkg.originalPrice && (
                    <span className="text-gray-500 line-through text-lg">₹{pkg.originalPrice}</span>
                  )}
                </div>
                <button className="w-full bg-teal-600 text-white py-3 rounded-lg font-semibold hover:bg-teal-700 transition">
                  Book Now
                </button>
              </div>
            )) || (
              <div className="col-span-3 text-center text-gray-500 py-8">
                No special offers available at the moment
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Popular Packages */}
      <section id="packages" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Popular Health Packages</h2>
            <p className="text-lg text-gray-600">Comprehensive health checkups tailored for every need</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {packagesData?.data?.map((pkg) => (
              <div 
                key={pkg._id} 
                className={`bg-white rounded-lg p-6 border-2 hover:shadow-xl transition ${
                  pkg.popular ? 'border-teal-600 relative' : 'border-gray-200'
                }`}
              >
                {pkg.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <div className="bg-teal-600 text-white text-xs font-bold px-4 py-1 rounded-full shadow-md">
                      ⭐ MOST POPULAR
                    </div>
                  </div>
                )}
                <div className="text-center mt-2">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{pkg.name}</h3>
                  <p className="text-gray-600 mb-4">✓ {pkg.description}</p>
                  <p className="text-gray-600 mb-4 text-sm">✓ Free home collection</p>
                  <p className="text-3xl font-bold text-teal-600 mb-4">₹{pkg.price}</p>
                  <button className="w-full border-2 border-teal-600 text-teal-600 py-3 rounded-lg font-semibold hover:bg-teal-600 hover:text-white transition">
                    View Details
                  </button>
                </div>
              </div>
            )) || (
              <div className="col-span-4 text-center text-gray-500 py-8">
                No packages available at the moment
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Services Section with Images */}
      <section id="services" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Our Services</h2>
            <p className="text-lg text-gray-600">Complete diagnostic solutions under one roof</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STATIC_DATA.services.map((service) => (
              <div key={service.id} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition group">
                {/* Image placeholder - replace with actual images */}
                <div className="bg-gradient-to-br from-teal-400 to-blue-500 h-32 flex items-center justify-center relative overflow-hidden">
                  <service.icon className="w-16 h-16 text-white opacity-80 group-hover:scale-110 transition" />
                  <div className="absolute top-2 right-2 bg-white text-teal-600 text-xs font-bold px-2 py-1 rounded">
                    {service.highlight}
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{service.name}</h3>
                  <p className="text-gray-600 text-sm mb-4">{service.desc}</p>
                  <button className="text-teal-600 font-semibold text-sm flex items-center hover:text-teal-700">
                    Learn More <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why Choose Us</h2>
            <p className="text-lg text-gray-600">Your health deserves the best care and accuracy</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {STATIC_DATA.whyChooseUs.map((item, idx) => (
              <div key={idx} className="text-center">
                <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-8 h-8 text-teal-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 bg-gradient-to-br from-teal-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">What Our Patients Say</h2>
            <p className="text-lg text-gray-600">Trusted by thousands of families across Mumbai</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Priya Sharma',
                location: 'Andheri, Mumbai',
                rating: 5,
                text: 'Excellent service! The home collection was very convenient and reports came on time. Highly recommend for full body checkup.'
              },
              {
                name: 'Rajesh Patel',
                location: 'Navi Mumbai',
                rating: 5,
                text: 'Very professional staff and accurate results. The doctor consultation after reports was very helpful. Great experience overall.'
              },
              {
                name: 'Meera Iyer',
                location: 'Bandra, Mumbai',
                rating: 5,
                text: 'Best diagnostic center in Mumbai. NABL certified and very affordable prices. My entire family gets tests done here now.'
              }
            ].map((testimonial, idx) => (
              <div key={idx} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4 italic">"{testimonial.text}"</p>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center mr-3">
                    <Users className="w-6 h-6 text-teal-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{testimonial.name}</p>
                    <p className="text-sm text-gray-600">{testimonial.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-teal-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Book Your Health Checkup Today
          </h2>
          <p className="text-xl text-teal-100 mb-8">
            Free home sample collection • NABL certified lab • Reports in 24 hours
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-teal-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition">
              Book Online Now
            </button>
            <a href="tel:+911234567890" className="bg-teal-700 text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-teal-800 transition flex items-center justify-center">
              <Phone className="w-5 h-5 mr-2" />
              Call: +91 123 456 7890
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                {/* <span className="text-lg font-bold">HealthCare Diagnostics</span> */}
              </div>
              <p className="text-gray-400 text-sm">Your trusted partner in health and wellness with NABL certified diagnostic services.</p>
            </div>
            
            <div>
              <h3 className="text-lg font-bold mb-4">Contact Us</h3>
              <div className="space-y-3">
                <p className="flex items-center text-sm"><Phone className="w-4 h-4 mr-2" /> +91 123 456 7890</p>
                <p className="flex items-center text-sm"><MapPin className="w-4 h-4 mr-2" /> Mumbai, Maharashtra</p>
                <p className="flex items-center text-sm"><Clock className="w-4 h-4 mr-2" /> 24/7 Service Available</p>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#about" className="hover:text-teal-400">About Us</a></li>
                <li><Link to="/test" className="hover:text-teal-400">All Tests</Link></li>
                <li><a href="#packages" className="hover:text-teal-400">Health Packages</a></li>
                <li><a href="#contact" className="hover:text-teal-400">Book Appointment</a></li>
                <li><a href="#privacy" className="hover:text-teal-400">Privacy Policy</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-bold mb-4">Certifications</h3>
              <p className="text-gray-400 text-sm mb-2">✓ NABL Certified Laboratory</p>
              <p className="text-gray-400 text-sm mb-2">✓ ISO 9001:2015 Certified</p>
              <p className="text-gray-400 text-sm mb-4">✓ CAP Accredited</p>
              <div className="flex space-x-3 mt-4">
                <div className="w-10 h-10 bg-gray-800 rounded flex items-center justify-center hover:bg-gray-700 cursor-pointer">
                  <span className="text-xs">FB</span>
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded flex items-center justify-center hover:bg-gray-700 cursor-pointer">
                  <span className="text-xs">IG</span>
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded flex items-center justify-center hover:bg-gray-700 cursor-pointer">
                  <span className="text-xs">TW</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2026 HealthCare Diagnostics. All rights reserved. | Trusted by 50,000+ patients across Mumbai</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default DiagnosticCenterHomepage;