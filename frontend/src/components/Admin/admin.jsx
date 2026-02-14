import React, { useState } from 'react';
import { Calendar, Users, FileText, Activity, Upload, Clock, CheckCircle, XCircle, AlertCircle, Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import { useGetAllProductsQuery, useCreateProductMutation, useUpdateProductMutation, useDeleteProductMutation } from '../../store/apiSlice';

/**
 * ADMIN PANEL DOCUMENTATION
 * =========================
 * 
 * PURPOSE:
 * Medical lab booking management system with complete admin controls
 * 
 * CORE FEATURES:
 * 1. Admin Authentication
 * 2. Dashboard with Analytics
 * 3. Booking Management (CRUD + Status Updates)
 * 4. Slot Management
 * 5. Report Upload & User Notification
 * 6. Audit Logging
 * 
 * TECH STACK FOR REAL-WORLD:
 * - Frontend: React.js
 * - Backend: Node.js + Express
 * - Database: MongoDB / PostgreSQL
 * - File Storage: AWS S3 / Cloudinary
 * - Notifications: Twilio (SMS) + SendGrid (Email)
 * - Authentication: JWT tokens
 */

const AdminPanel = () => {
  // ============================================
  // RTK Query Hooks
  // ============================================
  const { data: productsData, isLoading: productsLoading, error: productsError, refetch: refetchProducts } = useGetAllProductsQuery();
  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();

  // ============================================
  // STATE MANAGEMENT
  // ============================================
  
  /**
   * Authentication State
   * In production: Use JWT tokens stored in httpOnly cookies
   */
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState('');
  
  /**
   * Navigation State
   * Controls which view is displayed
   */
  const [currentView, setCurrentView] = useState('dashboard');
  
  /**
   * Form States
   * For login and various operations
   */
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [reportFile, setReportFile] = useState(null);
  
  /**
   * Product Management State
   */
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'diagnostic',
    brand: '',
    stock: '',
    featured: false,
    tags: '',
    specifications: {}
  });
  const [editingProduct, setEditingProduct] = useState(null);

  // ============================================
  // MOCK DATA (Replace with API calls)
  // ============================================
  
  /**
   * Dashboard Statistics
   * API Endpoint: GET /api/admin/dashboard/stats
   * Response: { today, week, month, statusSummary, popularTests }
   */
  const [dashboardData] = useState({
    bookings: {
      today: 12,
      week: 78,
      month: 342
    },
    statusSummary: {
      pending: 15,
      inProcess: 8,
      completed: 45,
      cancelled: 3
    },
    popularTests: [
      { name: 'Complete Blood Count (CBC)', count: 89 },
      { name: 'Lipid Profile', count: 67 },
      { name: 'Thyroid Function Test', count: 54 }
    ],
    upcomingSlots: [
      { date: '2026-01-25', time: '09:00 AM', bookings: 5, capacity: 8 },
      { date: '2026-01-25', time: '11:00 AM', bookings: 8, capacity: 8 },
      { date: '2026-01-25', time: '02:00 PM', bookings: 3, capacity: 8 }
    ]
  });

  /**
   * Bookings List
   * API Endpoint: GET /api/admin/bookings?page=1&limit=20&status=all
   * Response: { bookings: [], total, page, limit }
   */
  const [bookings, setBookings] = useState([
    {
      id: 'BK001',
      userName: 'Rajesh Kumar',
      userMobile: '+91-9876543210',
      userEmail: 'rajesh@example.com',
      tests: ['Complete Blood Count', 'Lipid Profile'],
      slotDate: '2026-01-25',
      slotTime: '09:00 AM',
      collectionType: 'Home',
      status: 'Pending',
      address: '123, MG Road, Mumbai',
      createdAt: '2026-01-24 10:30 AM'
    },
    {
      id: 'BK002',
      userName: 'Priya Sharma',
      userMobile: '+91-9123456789',
      userEmail: 'priya@example.com',
      tests: ['Thyroid Function Test'],
      slotDate: '2026-01-25',
      slotTime: '11:00 AM',
      collectionType: 'Lab',
      status: 'In Process',
      address: 'Lab Visit',
      createdAt: '2026-01-23 03:45 PM'
    },
    {
      id: 'BK003',
      userName: 'Amit Patel',
      userMobile: '+91-9988776655',
      userEmail: 'amit@example.com',
      tests: ['Diabetes Screening'],
      slotDate: '2026-01-24',
      slotTime: '02:00 PM',
      collectionType: 'Home',
      status: 'Completed',
      address: '456, Park Street, Pune',
      createdAt: '2026-01-22 11:20 AM',
      reportUrl: '/reports/BK003_report.pdf'
    }
  ]);

  /**
   * Audit Logs
   * API Endpoint: GET /api/admin/audit-logs?page=1&limit=50
   * Logs all admin actions for compliance
   */
  const [auditLogs, setAuditLogs] = useState([
    {
      id: 'LOG001',
      action: 'Status Updated',
      bookingId: 'BK002',
      oldStatus: 'Pending',
      newStatus: 'In Process',
      admin: 'admin@lab.com',
      timestamp: '2026-01-24 09:15 AM'
    },
    {
      id: 'LOG002',
      action: 'Report Uploaded',
      bookingId: 'BK003',
      fileName: 'BK003_report.pdf',
      admin: 'admin@lab.com',
      timestamp: '2026-01-24 11:30 AM'
    }
  ]);

  // ============================================
  // AUTHENTICATION FUNCTIONS
  // ============================================
  
  /**
   * handleLogin
   * 
   * REAL-WORLD IMPLEMENTATION:
   * 1. Send POST request to /api/admin/login
   * 2. Backend validates credentials (bcrypt password comparison)
   * 3. On success: Generate JWT token
   * 4. Store token in httpOnly cookie
   * 5. Return user data
   * 
   * Security:
   * - Use HTTPS only
   * - Implement rate limiting (max 5 attempts per 15 min)
   * - Add CAPTCHA after 3 failed attempts
   * - Log all login attempts
   */
  const handleLogin = (e) => {
    e.preventDefault();
    
    // Mock validation (Replace with API call)
    if (credentials.username === 'admin' && credentials.password === 'admin123') {
      setIsAuthenticated(true);
      setLoginError('');
      
      // In production:
      // const response = await fetch('/api/admin/login', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(credentials)
      // });
      // const data = await response.json();
      // if (data.success) {
      //   setIsAuthenticated(true);
      //   // Token automatically stored in httpOnly cookie
      // }
    } else {
      setLoginError('Invalid credentials. Please try again.');
    }
  };

  /**
   * handleLogout
   * 
   * REAL-WORLD IMPLEMENTATION:
   * 1. Send POST to /api/admin/logout
   * 2. Backend clears JWT cookie
   * 3. Clear local state
   */
  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentView('dashboard');
    // await fetch('/api/admin/logout', { method: 'POST' });
  };

  // ============================================
  // BOOKING MANAGEMENT FUNCTIONS
  // ============================================
  
  /**
   * updateBookingStatus
   * 
   * Status Flow:
   * Pending → In Process → Completed
   * Any status → Cancelled
   * 
   * REAL-WORLD IMPLEMENTATION:
   * API: PUT /api/admin/bookings/:bookingId/status
   * Body: { status, notes }
   * 
   * Business Logic:
   * 1. Validate status transition
   * 2. Update database
   * 3. Create audit log entry
   * 4. Send notification to user (SMS/Email)
   * 5. Update slot availability if cancelled
   */
  const updateBookingStatus = (bookingId, newStatus) => {
    const updatedBookings = bookings.map(booking => {
      if (booking.id === bookingId) {
        const oldStatus = booking.status;
        
        // Create audit log
        const newLog = {
          id: `LOG${Date.now()}`,
          action: 'Status Updated',
          bookingId,
          oldStatus,
          newStatus,
          admin: 'admin@lab.com',
          timestamp: new Date().toLocaleString('en-IN')
        };
        setAuditLogs(prev => [newLog, ...prev]);
        
        // In production: Send API request
        // await fetch(`/api/admin/bookings/${bookingId}/status`, {
        //   method: 'PUT',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify({ status: newStatus })
        // });
        
        return { ...booking, status: newStatus };
      }
      return booking;
    });
    
    setBookings(updatedBookings);
    alert(`Booking ${bookingId} status updated to: ${newStatus}`);
  };

  /**
   * handleReportUpload
   * 
   * REAL-WORLD IMPLEMENTATION:
   * 1. File validation (PDF/Image, max 10MB)
   * 2. Upload to AWS S3 or cloud storage
   * 3. Store file URL in database
   * 4. Update booking status to 'Completed'
   * 5. Trigger notification system
   * 
   * API: POST /api/admin/bookings/:bookingId/report
   * Content-Type: multipart/form-data
   * 
   * File Naming Convention: {bookingId}_{timestamp}.{extension}
   * Storage Path: /reports/{year}/{month}/{bookingId}_report.pdf
   */
  const handleReportUpload = (bookingId) => {
    if (!reportFile) {
      alert('Please select a file to upload');
      return;
    }

    // File validation
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(reportFile.type)) {
      alert('Only PDF and image files are allowed');
      return;
    }

    if (reportFile.size > maxSize) {
      alert('File size must be less than 10MB');
      return;
    }

    // In production: Upload to cloud storage
    // const formData = new FormData();
    // formData.append('report', reportFile);
    // const response = await fetch(`/api/admin/bookings/${bookingId}/report`, {
    //   method: 'POST',
    //   body: formData
    // });
    // const data = await response.json();

    // Mock implementation
    const updatedBookings = bookings.map(booking => {
      if (booking.id === bookingId) {
        // Create audit log
        const newLog = {
          id: `LOG${Date.now()}`,
          action: 'Report Uploaded',
          bookingId,
          fileName: reportFile.name,
          admin: 'admin@lab.com',
          timestamp: new Date().toLocaleString('en-IN')
        };
        setAuditLogs(prev => [newLog, ...prev]);

        // Trigger notification (mock)
        sendNotification(booking);

        return {
          ...booking,
          status: 'Completed',
          reportUrl: `/reports/${bookingId}_${Date.now()}.pdf`
        };
      }
      return booking;
    });

    setBookings(updatedBookings);
    setReportFile(null);
    setSelectedBooking(null);
    alert(`Report uploaded successfully for ${bookingId}. User has been notified.`);
  };

  /**
   * sendNotification
   * 
   * REAL-WORLD IMPLEMENTATION:
   * 
   * SMS (via Twilio):
   * const accountSid = process.env.TWILIO_ACCOUNT_SID;
   * const authToken = process.env.TWILIO_AUTH_TOKEN;
   * const client = require('twilio')(accountSid, authToken);
   * 
   * await client.messages.create({
   *   body: `Your test report for ${testName} is ready. View at: ${reportUrl}`,
   *   from: '+1234567890',
   *   to: userMobile
   * });
   * 
   * Email (via SendGrid):
   * const sgMail = require('@sendgrid/mail');
   * sgMail.setApiKey(process.env.SENDGRID_API_KEY);
   * 
   * const msg = {
   *   to: userEmail,
   *   from: 'noreply@lab.com',
   *   subject: 'Your Test Report is Ready',
   *   html: emailTemplate
   * };
   * await sgMail.send(msg);
   */
  const sendNotification = (booking) => {
    const message = `Dear ${booking.userName}, Your test report for ${booking.tests.join(', ')} is now available. Check your dashboard to view.`;
    
    console.log('SMS sent to:', booking.userMobile);
    console.log('Message:', message);
    console.log('Email sent to:', booking.userEmail);
    
    // In production: Call notification service
    // await fetch('/api/notifications/send', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({
    //     bookingId: booking.id,
    //     mobile: booking.userMobile,
    //     email: booking.userEmail,
    //     message: message
    //   })
    // });
  };

  // ============================================
  // PRODUCT MANAGEMENT FUNCTIONS
  // ============================================

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        ...productForm,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock),
        tags: productForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        specifications: productForm.specifications
      };
      
      await createProduct(productData).unwrap();
      setProductForm({
        name: '',
        description: '',
        price: '',
        category: 'diagnostic',
        brand: '',
        stock: '',
        featured: false,
        tags: '',
        specifications: {}
      });
      refetchProducts();
      alert('Product created successfully!');
    } catch (error) {
      console.error('Failed to create product:', error);
      alert('Failed to create product. Please try again.');
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        ...productForm,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock),
        tags: productForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        specifications: productForm.specifications
      };
      
      await updateProduct({ id: editingProduct._id, ...productData }).unwrap();
      setEditingProduct(null);
      setProductForm({
        name: '',
        description: '',
        price: '',
        category: 'diagnostic',
        brand: '',
        stock: '',
        featured: false,
        tags: '',
        specifications: {}
      });
      refetchProducts();
      alert('Product updated successfully!');
    } catch (error) {
      console.error('Failed to update product:', error);
      alert('Failed to update product. Please try again.');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(productId).unwrap();
        refetchProducts();
        alert('Product deleted successfully!');
      } catch (error) {
        console.error('Failed to delete product:', error);
        alert('Failed to delete product. Please try again.');
      }
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      brand: product.brand || '',
      stock: product.stock?.toString() || '0',
      featured: product.featured || false,
      tags: product.tags ? product.tags.join(', ') : '',
      specifications: product.specifications || {}
    });
    setCurrentView('products');
  };

  const insertDummyData = async () => {
    if (!window.confirm('This will insert sample diagnostic tests, packages, and offers. Continue?')) {
      return;
    }

    const dummyData = [
      // Diagnostic Tests
      {
        name: 'Complete Blood Count (CBC)',
        description: 'Complete analysis of blood cells including RBC, WBC, platelets, and hemoglobin levels',
        price: 299,
        originalPrice: 499,
        category: 'diagnostic',
        brand: 'HealthCare Labs',
        stock: 100,
        featured: true,
        tags: ['blood test', 'complete health', 'routine checkup'],
        specifications: {
          includes: 'RBC, WBC, Hemoglobin, Platelet Count',
          preparation: 'No special preparation needed',
          reportTime: '6-12 Hours'
        }
      },
      {
        name: 'Lipid Profile (Complete)',
        description: 'Comprehensive cholesterol test to check heart disease risk and overall cardiovascular health',
        price: 499,
        originalPrice: 799,
        category: 'diagnostic',
        brand: 'HealthCare Labs',
        stock: 100,
        featured: true,
        tags: ['cholesterol', 'heart health', 'cardiac'],
        specifications: {
          includes: 'Total Cholesterol, HDL, LDL, Triglycerides, VLDL',
          preparation: 'Fasting for 10-12 hours required. Only water allowed',
          reportTime: '24 Hours'
        }
      },
      {
        name: 'Thyroid Profile (T3, T4, TSH)',
        description: 'Complete thyroid function test to detect thyroid disorders like hypothyroidism or hyperthyroidism',
        price: 599,
        originalPrice: 999,
        category: 'diagnostic',
        brand: 'HealthCare Labs',
        stock: 100,
        featured: true,
        tags: ['thyroid', 'hormone', 'metabolism'],
        specifications: {
          includes: 'T3, T4, TSH levels',
          preparation: 'No fasting required. Take medicines as prescribed',
          reportTime: '24 Hours'
        }
      },
      {
        name: 'HbA1c (Glycated Hemoglobin)',
        description: 'Measures average blood sugar levels over past 2-3 months. Essential for diabetes management',
        price: 399,
        originalPrice: 649,
        category: 'diagnostic',
        brand: 'HealthCare Labs',
        stock: 100,
        featured: false,
        tags: ['diabetes', 'blood sugar', 'glucose'],
        specifications: {
          includes: 'HbA1c percentage',
          preparation: 'No fasting needed. Can be done anytime',
          reportTime: '24-48 Hours'
        }
      },
      {
        name: 'Liver Function Test (LFT)',
        description: 'Comprehensive liver health assessment to detect liver diseases, fatty liver, or hepatitis',
        price: 549,
        originalPrice: 899,
        category: 'diagnostic',
        brand: 'HealthCare Labs',
        stock: 100,
        featured: false,
        tags: ['liver', 'organ function', 'hepatitis'],
        specifications: {
          includes: 'SGOT, SGPT, Bilirubin, ALP, Protein levels',
          preparation: 'Fasting 10-12 hours required. Avoid alcohol 24 hours before test',
          reportTime: '24 Hours'
        }
      },
      {
        name: 'Kidney Function Test (KFT)',
        description: 'Complete kidney function analysis to detect kidney disease or infections',
        price: 549,
        originalPrice: 849,
        category: 'diagnostic',
        brand: 'HealthCare Labs',
        stock: 100,
        featured: false,
        tags: ['kidney', 'renal', 'organ function'],
        specifications: {
          includes: 'Creatinine, Urea, BUN, Uric Acid',
          preparation: 'No fasting required. Maintain normal water intake',
          reportTime: '24 Hours'
        }
      },
      {
        name: 'Vitamin D (25-OH) Total',
        description: 'Vitamin D deficiency is common in India. Check your levels for bone health and immunity',
        price: 899,
        originalPrice: 1499,
        category: 'diagnostic',
        brand: 'HealthCare Labs',
        stock: 100,
        featured: true,
        tags: ['vitamin', 'bone health', 'immunity'],
        specifications: {
          includes: 'Vitamin D2 and D3 levels',
          preparation: 'No special preparation needed',
          reportTime: '48 Hours'
        }
      },
      {
        name: 'Vitamin B12',
        description: 'Essential for nerve function, energy, and blood cell formation. Common deficiency in vegetarians',
        price: 699,
        originalPrice: 1099,
        category: 'diagnostic',
        brand: 'HealthCare Labs',
        stock: 100,
        featured: false,
        tags: ['vitamin', 'nerve', 'energy'],
        specifications: {
          includes: 'Serum B12 levels',
          preparation: 'Avoid B12 supplements 24 hours before test',
          reportTime: '48 Hours'
        }
      },
      {
        name: 'Fasting Blood Sugar (FBS)',
        description: 'Basic diabetes screening test to check blood glucose levels',
        price: 149,
        originalPrice: 249,
        category: 'diagnostic',
        brand: 'HealthCare Labs',
        stock: 100,
        featured: true,
        tags: ['diabetes', 'blood sugar', 'screening'],
        specifications: {
          includes: 'Fasting glucose level',
          preparation: 'Fast for 8-10 hours. Only water allowed',
          reportTime: '6-12 Hours'
        }
      },
      {
        name: 'Iron Studies Complete',
        description: 'Complete iron profile to detect anemia, iron deficiency, or iron overload',
        price: 799,
        originalPrice: 1299,
        category: 'diagnostic',
        brand: 'HealthCare Labs',
        stock: 100,
        featured: false,
        tags: ['iron', 'anemia', 'blood'],
        specifications: {
          includes: 'Serum Iron, TIBC, Ferritin, Transferrin Saturation',
          preparation: 'Fasting 8-12 hours required. Avoid iron supplements for 24 hours',
          reportTime: '24 Hours'
        }
      },

      // Health Packages
      {
        name: 'Basic Health Checkup',
        description: 'Essential health screening package for overall wellness assessment',
        price: 899,
        originalPrice: 1499,
        category: 'package',
        brand: 'HealthCare Packages',
        stock: 50,
        featured: false,
        tags: ['health checkup', 'basic', 'wellness'],
        specifications: {
          includes: 'CBC, Blood Sugar, Liver Function, Kidney Function, Lipid Profile',
          preparation: 'Fasting required for some tests',
          reportTime: '24-48 Hours'
        }
      },
      {
        name: 'Comprehensive Wellness Package',
        description: 'Complete health assessment with advanced diagnostic tests for thorough evaluation',
        price: 2499,
        originalPrice: 3999,
        category: 'package',
        brand: 'HealthCare Packages',
        stock: 50,
        featured: true,
        tags: ['comprehensive', 'complete health', 'advanced'],
        specifications: {
          includes: 'CBC, Blood Sugar, LFT, KFT, Lipid Profile, Thyroid Profile, Vitamin D, Vitamin B12',
          preparation: 'Fasting required for some tests',
          reportTime: '48-72 Hours'
        }
      },
      {
        name: 'Senior Citizen Package',
        description: 'Specialized health package designed for elderly patients with age-appropriate tests',
        price: 1799,
        originalPrice: 2999,
        category: 'package',
        brand: 'HealthCare Packages',
        stock: 50,
        featured: false,
        tags: ['senior', 'elderly', 'age 60+'],
        specifications: {
          includes: 'CBC, Blood Sugar, LFT, KFT, Lipid Profile, Thyroid, Vitamin D, PSA (for men)',
          preparation: 'Fasting required for some tests',
          reportTime: '48-72 Hours'
        }
      },
      {
        name: 'Women Care Package',
        description: 'Comprehensive health screening package specifically designed for women\'s health needs',
        price: 1599,
        originalPrice: 2599,
        category: 'package',
        brand: 'HealthCare Packages',
        stock: 50,
        featured: false,
        tags: ['women', 'female', 'womens health'],
        specifications: {
          includes: 'CBC, Blood Sugar, LFT, KFT, Lipid Profile, Thyroid, Vitamin D, Vitamin B12, Iron Studies',
          preparation: 'Fasting required for some tests',
          reportTime: '48-72 Hours'
        }
      },

      // Special Offers
      {
        name: 'Full Body Checkup',
        description: 'Complete diagnostic evaluation including all major organ functions and vital health parameters',
        price: 1299,
        originalPrice: 2499,
        category: 'offer',
        brand: 'HealthCare Offers',
        stock: 30,
        featured: true,
        tags: ['full body', 'complete', 'special offer'],
        specifications: {
          includes: '72 comprehensive tests covering all major health parameters',
          preparation: 'Fasting required for some tests',
          reportTime: '48-72 Hours'
        }
      },
      {
        name: 'Diabetes Care Package',
        description: 'Specialized package for diabetes monitoring and management with essential tests',
        price: 599,
        originalPrice: 1200,
        category: 'offer',
        brand: 'HealthCare Offers',
        stock: 30,
        featured: true,
        tags: ['diabetes', 'blood sugar', 'diabetic care'],
        specifications: {
          includes: '12 tests for comprehensive diabetes management',
          preparation: 'Fasting required for some tests',
          reportTime: '24-48 Hours'
        }
      },
      {
        name: 'Heart Health Package',
        description: 'Cardiovascular health assessment with tests specifically for heart disease risk evaluation',
        price: 1899,
        originalPrice: 3500,
        category: 'offer',
        brand: 'HealthCare Offers',
        stock: 30,
        featured: true,
        tags: ['heart', 'cardiac', 'cardiovascular'],
        specifications: {
          includes: '35 tests focused on heart health and risk assessment',
          preparation: 'Fasting required for some tests',
          reportTime: '48-72 Hours'
        }
      }
    ];

    try {
      for (const product of dummyData) {
        await createProduct(product).unwrap();
      }
      refetchProducts();
      alert(`Successfully inserted ${dummyData.length} dummy products!`);
    } catch (error) {
      console.error('Failed to insert dummy data:', error);
      alert('Failed to insert some dummy data. Please check console for details.');
    }
  };

  // ============================================
  // RENDER FUNCTIONS
  // ============================================

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'In Process': 'bg-blue-100 text-blue-800',
      'Completed': 'bg-green-100 text-green-800',
      'Cancelled': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'Pending': <Clock className="w-4 h-4" />,
      'In Process': <Activity className="w-4 h-4" />,
      'Completed': <CheckCircle className="w-4 h-4" />,
      'Cancelled': <XCircle className="w-4 h-4" />
    };
    return icons[status] || <AlertCircle className="w-4 h-4" />;
  };

  // ============================================
  // LOGIN VIEW
  // ============================================
  
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="bg-indigo-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Lab Admin Panel</h1>
            <p className="text-gray-600 mt-2">Sign in to manage bookings</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>
              <input
                type="text"
                value={credentials.username}
                onChange={(e) => setCredentials({...credentials, username: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter username"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={credentials.password}
                onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter password"
                required
              />
            </div>

            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600 text-center">Demo Credentials:</p>
            <p className="text-xs text-gray-800 text-center font-medium">
              Username: admin | Password: admin123
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // DASHBOARD VIEW
  // ============================================
  
  if (currentView === 'dashboard') {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Navigation */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setCurrentView('dashboard')}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium"
            >
              Dashboard
            </button>
            <button
              onClick={() => setCurrentView('bookings')}
              className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
            >
              Bookings
            </button>
            <button
              onClick={() => setCurrentView('products')}
              className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
            >
              Products
            </button>
            <button
              onClick={() => setCurrentView('slots')}
              className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
            >
              Slot Management
            </button>
            <button
              onClick={() => setCurrentView('audit')}
              className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
            >
              Audit Logs
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-600 font-medium">Total Bookings</h3>
                <Calendar className="w-8 h-8 text-indigo-600" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Today:</span>
                  <span className="text-2xl font-bold text-gray-800">{dashboardData.bookings.today}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">This Week:</span>
                  <span className="font-semibold">{dashboardData.bookings.week}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">This Month:</span>
                  <span className="font-semibold">{dashboardData.bookings.month}</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-600 font-medium">Status Summary</h3>
                <Activity className="w-8 h-8 text-blue-600" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Pending:</span>
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-semibold">
                    {dashboardData.statusSummary.pending}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">In Process:</span>
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                    {dashboardData.statusSummary.inProcess}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Completed:</span>
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                    {dashboardData.statusSummary.completed}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-600 font-medium">Popular Tests</h3>
                <FileText className="w-8 h-8 text-green-600" />
              </div>
              <div className="space-y-2">
                {dashboardData.popularTests.map((test, index) => (
                  <div key={index} className="flex justify-between items-center text-sm">
                    <span className="text-gray-700 truncate">{test.name}</span>
                    <span className="font-semibold text-gray-800">{test.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Upcoming Slots */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Upcoming Sample Collection Slots</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Time</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Bookings</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Capacity</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {dashboardData.upcomingSlots.map((slot, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">{slot.date}</td>
                      <td className="px-4 py-3 text-sm font-medium">{slot.time}</td>
                      <td className="px-4 py-3 text-sm">{slot.bookings}</td>
                      <td className="px-4 py-3 text-sm">{slot.capacity}</td>
                      <td className="px-4 py-3">
                        {slot.bookings >= slot.capacity ? (
                          <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                            Full
                          </span>
                        ) : slot.bookings > slot.capacity * 0.7 ? (
                          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-semibold">
                            Filling Fast
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                            Available
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // BOOKINGS VIEW
  // ============================================
  
  if (currentView === 'bookings') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">Booking Management</h1>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setCurrentView('dashboard')}
              className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
            >
              Dashboard
            </button>
            <button
              onClick={() => setCurrentView('bookings')}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium"
            >
              Bookings
            </button>
            <button
              onClick={() => setCurrentView('slots')}
              className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
            >
              Slot Management
            </button>
            <button
              onClick={() => setCurrentView('audit')}
              className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
            >
              Audit Logs
            </button>
          </div>

          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">All Bookings</h2>
              <p className="text-sm text-gray-600 mt-1">Manage and update booking statuses</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Booking ID</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">User Details</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Tests</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Slot</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Type</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="font-medium text-gray-900">{booking.id}</div>
                        <div className="text-xs text-gray-500">{booking.createdAt}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium text-gray-900">{booking.userName}</div>
                        <div className="text-sm text-gray-600">{booking.userMobile}</div>
                        <div className="text-sm text-gray-600">{booking.userEmail}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-900 space-y-1">
                          {booking.tests.map((test, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
                              {test}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium text-gray-900">{booking.slotDate}</div>
                        <div className="text-sm text-gray-600">{booking.slotTime}</div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          booking.collectionType === 'Home' 
                            ? 'bg-purple-100 text-purple-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {booking.collectionType}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-2 w-fit ${getStatusColor(booking.status)}`}>
                          {getStatusIcon(booking.status)}
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-2">
                          <select
                            value={booking.status}
                            onChange={(e) => updateBookingStatus(booking.id, e.target.value)}
                            className="px-3 py-1 border border-gray-300 rounded text-sm"
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Process">In Process</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                          
                          {booking.status !== 'Completed' && (
                            <button
                              onClick={() => setSelectedBooking(booking)}
                              className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 flex items-center justify-center gap-1"
                            >
                              <Upload className="w-3 h-3" />
                              Upload Report
                            </button>
                          )}
                          
                          {booking.reportUrl && (
                            <a
                              href={booking.reportUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1 bg-indigo-600 text-white rounded text-xs hover:bg-indigo-700 text-center"
                            >
                              View Report
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Report Upload Modal */}
          {selectedBooking && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Upload Report</h3>
                
                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600">Booking ID:</div>
                  <div className="font-medium text-gray-900">{selectedBooking.id}</div>
                  <div className="text-sm text-gray-600 mt-2">Patient:</div>
                  <div className="font-medium text-gray-900">{selectedBooking.userName}</div>
                  <div className="text-sm text-gray-600 mt-2">Tests:</div>
                  <div className="font-medium text-gray-900">{selectedBooking.tests.join(', ')}</div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Report File (PDF or Image)
                  </label>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) => setReportFile(e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  {reportFile && (
                    <div className="mt-2 text-sm text-green-600">
                      Selected: {reportFile.name} ({(reportFile.size / 1024 / 1024).toFixed(2)} MB)
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleReportUpload(selectedBooking.id)}
                    className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700"
                  >
                    Upload & Notify User
                  </button>
                  <button
                    onClick={() => {
                      setSelectedBooking(null);
                      setReportFile(null);
                    }}
                    className="px-6 bg-gray-200 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================
  // SLOT MANAGEMENT VIEW
  // ============================================
  
  if (currentView === 'slots') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">Slot Management</h1>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setCurrentView('dashboard')}
              className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
            >
              Dashboard
            </button>
            <button
              onClick={() => setCurrentView('bookings')}
              className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
            >
              Bookings
            </button>
            <button
              onClick={() => setCurrentView('slots')}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium"
            >
              Slot Management
            </button>
            <button
              onClick={() => setCurrentView('audit')}
              className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
            >
              Audit Logs
            </button>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Slot-wise Bookings Overview</h2>
            <p className="text-sm text-gray-600 mb-6">
              Monitor slot capacity and identify overbooked or available slots
            </p>

            <div className="grid gap-4">
              {dashboardData.upcomingSlots.map((slot, index) => {
                const utilizationPercent = (slot.bookings / slot.capacity) * 100;
                const isOverbooked = slot.bookings > slot.capacity;
                const isAlmostFull = utilizationPercent >= 80;

                return (
                  <div key={index} className={`border-2 rounded-lg p-4 ${
                    isOverbooked ? 'border-red-300 bg-red-50' :
                    isAlmostFull ? 'border-yellow-300 bg-yellow-50' :
                    'border-green-300 bg-green-50'
                  }`}>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="font-bold text-lg text-gray-800">
                          {slot.date} at {slot.time}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {slot.bookings} / {slot.capacity} bookings
                        </div>
                      </div>
                      <div className={`px-4 py-2 rounded-full font-semibold ${
                        isOverbooked ? 'bg-red-200 text-red-800' :
                        isAlmostFull ? 'bg-yellow-200 text-yellow-800' :
                        'bg-green-200 text-green-800'
                      }`}>
                        {utilizationPercent.toFixed(0)}% Full
                      </div>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
                      <div
                        className={`h-3 rounded-full transition-all ${
                          isOverbooked ? 'bg-red-600' :
                          isAlmostFull ? 'bg-yellow-600' :
                          'bg-green-600'
                        }`}
                        style={{ width: `${Math.min(utilizationPercent, 100)}%` }}
                      ></div>
                    </div>

                    {isOverbooked && (
                      <div className="bg-red-100 border border-red-300 rounded px-3 py-2 text-sm text-red-800">
                        ⚠️ OVERBOOKED: Consider adding more capacity or rescheduling
                      </div>
                    )}
                    
                    {isAlmostFull && !isOverbooked && (
                      <div className="bg-yellow-100 border border-yellow-300 rounded px-3 py-2 text-sm text-yellow-800">
                        ⚡ Almost Full: Limited slots remaining
                      </div>
                    )}
                    
                    {!isAlmostFull && (
                      <div className="bg-green-100 border border-green-300 rounded px-3 py-2 text-sm text-green-800">
                        ✓ Available: {slot.capacity - slot.bookings} slots remaining
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">Slot Management Tips:</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Overbooked slots may require additional technicians or lab capacity</li>
                <li>• Consider opening new slots for dates with high demand</li>
                <li>• Monitor patterns to optimize future slot allocation</li>
                <li>• Contact users to reschedule if necessary</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // AUDIT LOGS VIEW
  // ============================================
  
  if (currentView === 'audit') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">Audit Logs</h1>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setCurrentView('dashboard')}
              className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
            >
              Dashboard
            </button>
            <button
              onClick={() => setCurrentView('bookings')}
              className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
            >
              Bookings
            </button>
            <button
              onClick={() => setCurrentView('slots')}
              className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
            >
              Slot Management
            </button>
            <button
              onClick={() => setCurrentView('audit')}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium"
            >
              Audit Logs
            </button>
          </div>

          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">System Audit Trail</h2>
              <p className="text-sm text-gray-600 mt-1">
                Complete history of all admin actions for compliance and tracking
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Timestamp</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Action</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Booking ID</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Details</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm text-gray-900">
                        {log.timestamp}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          log.action === 'Status Updated' ? 'bg-blue-100 text-blue-800' :
                          log.action === 'Report Uploaded' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm font-medium text-gray-900">
                        {log.bookingId}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600">
                        {log.action === 'Status Updated' && (
                          <div>
                            <span className="text-red-600">{log.oldStatus}</span>
                            {' → '}
                            <span className="text-green-600">{log.newStatus}</span>
                          </div>
                        )}
                        {log.action === 'Report Uploaded' && (
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            {log.fileName}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600">
                        {log.admin}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-gray-50 border-t">
              <p className="text-xs text-gray-600">
                📝 All actions are logged for compliance and security purposes. Logs are retained for 2 years.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // PRODUCTS MANAGEMENT VIEW
  // ============================================
  
  if (currentView === 'products') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Products Management</h1>
                <p className="text-sm text-gray-600 mt-1">
                  Manage diagnostic tests, packages, and offers
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setProductForm({
                    name: '',
                    description: '',
                    price: '',
                    category: 'diagnostic',
                    brand: '',
                    stock: '',
                    featured: false,
                    tags: '',
                    specifications: {}
                  });
                }}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700"
              >
                <Plus className="w-4 h-4" />
                Add Product
              </button>
              <button
                onClick={insertDummyData}
                disabled={isCreating}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Inserting...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Insert Dummy Data
                  </>
                )}
              </button>
            </div>

            {/* Navigation */}
            <div className="flex gap-4 mb-8 mt-6">
              <button
                onClick={() => setCurrentView('dashboard')}
                className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
              >
                Dashboard
              </button>
              <button
                onClick={() => setCurrentView('bookings')}
                className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
              >
                Bookings
              </button>
              <button
                onClick={() => setCurrentView('products')}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium"
              >
                Products
              </button>
              <button
                onClick={() => setCurrentView('slots')}
                className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
              >
                Slot Management
              </button>
              <button
                onClick={() => setCurrentView('audit')}
                className="px-6 py-2 bg-white text-gray-700 rounded-lg font-medium border hover:bg-gray-50"
              >
                Audit Logs
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {(editingProduct !== null || productForm.name) && (
            <div className="bg-white rounded-lg shadow mb-8">
              <div className="p-6 border-b">
                <h2 className="text-xl font-bold text-gray-800">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
              </div>
              
              <form onSubmit={editingProduct ? handleUpdateProduct : handleCreateProduct} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
                    <input
                      type="number"
                      required
                      step="0.01"
                      value={productForm.price}
                      onChange={(e) => setProductForm({...productForm, price: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                      value={productForm.category}
                      onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="diagnostic">Diagnostic Test</option>
                      <option value="package">Health Package</option>
                      <option value="offer">Special Offer</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
                    <input
                      type="text"
                      value={productForm.brand}
                      onChange={(e) => setProductForm({...productForm, brand: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Stock</label>
                    <input
                      type="number"
                      value={productForm.stock}
                      onChange={(e) => setProductForm({...productForm, stock: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tags (comma-separated)</label>
                    <input
                      type="text"
                      value={productForm.tags}
                      onChange={(e) => setProductForm({...productForm, tags: e.target.value})}
                      placeholder="e.g., blood test, health checkup"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                      required
                      rows={3}
                      value={productForm.description}
                      onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={productForm.featured}
                        onChange={(e) => setProductForm({...productForm, featured: e.target.checked})}
                        className="mr-2"
                      />
                      <span className="text-sm font-medium text-gray-700">Featured Product</span>
                    </label>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <button
                    type="submit"
                    disabled={isCreating || isUpdating}
                    className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {isCreating || isUpdating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
                        {editingProduct ? 'Updating...' : 'Creating...'}
                      </>
                    ) : (
                      editingProduct ? 'Update Product' : 'Create Product'
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setProductForm({
                        name: '',
                        description: '',
                        price: '',
                        category: 'diagnostic',
                        brand: '',
                        stock: '',
                        featured: false,
                        tags: '',
                        specifications: {}
                      });
                    }}
                    className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg font-medium hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Products List */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">All Products</h2>
              <p className="text-sm text-gray-600 mt-1">
                Total: {productsData?.data?.length || 0} products
              </p>
            </div>

            {productsLoading ? (
              <div className="p-8 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-4" />
                <p className="text-gray-600">Loading products...</p>
              </div>
            ) : productsError ? (
              <div className="p-8 text-center">
                <p className="text-red-600 mb-4">Failed to load products</p>
                <button
                  onClick={refetchProducts}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
                >
                  Retry
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Category</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Price</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Stock</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Featured</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {productsData?.data?.map((product) => (
                      <tr key={product._id} className="hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <div>
                            <div className="font-medium text-gray-900">{product.name}</div>
                            <div className="text-sm text-gray-500 line-clamp-1">{product.description}</div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            product.category === 'diagnostic' ? 'bg-blue-100 text-blue-800' :
                            product.category === 'package' ? 'bg-green-100 text-green-800' :
                            'bg-orange-100 text-orange-800'
                          }`}>
                            {product.category}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm font-medium text-gray-900">
                          ₹{product.price}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-900">
                          {product.stock || 'Unlimited'}
                        </td>
                        <td className="px-4 py-4">
                          {product.featured && (
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                              Featured
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEditProduct(product)}
                              className="text-indigo-600 hover:text-indigo-800"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product._id)}
                              disabled={isDeleting}
                              className="text-red-600 hover:text-red-800 disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default AdminPanel;
