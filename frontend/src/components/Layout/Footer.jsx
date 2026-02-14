import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Facebook, 
  Twitter, 
  Instagram,
  Stethoscope,
  Clock,
  Shield,
  Award
} from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center mb-4">
              <Stethoscope className="h-8 w-8 text-teal-400 mr-2" />
              <span className="text-xl font-bold">Diagnostic Center</span>
            </div>
            <p className="text-gray-300 mb-4">
              Your trusted partner for accurate diagnostic testing and healthcare services. 
              We provide comprehensive medical testing with state-of-the-art equipment and experienced professionals.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-teal-400">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-teal-400">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-teal-400">
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/products" className="text-gray-300 hover:text-teal-400">
                  Tests & Packages
                </Link>
              </li>
              <li>
                <Link to="/bookings" className="text-gray-300 hover:text-teal-400">
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link to="/reports" className="text-gray-300 hover:text-teal-400">
                  View Reports
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-gray-300 hover:text-teal-400">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-300 hover:text-teal-400">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Info</h3>
            <div className="space-y-3">
              <div className="flex items-center">
                <Phone className="h-5 w-5 text-teal-400 mr-3" />
                <span className="text-gray-300">+91 98765 43210</span>
              </div>
              <div className="flex items-center">
                <Mail className="h-5 w-5 text-teal-400 mr-3" />
                <span className="text-gray-300">info@diagnosticcenter.com</span>
              </div>
              <div className="flex items-start">
                <MapPin className="h-5 w-5 text-teal-400 mr-3 mt-1" />
                <span className="text-gray-300">
                  123 Medical Street,<br />
                  City Area, State - 123456
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 pt-8 border-t border-gray-800">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-teal-400 mr-3" />
            <div>
              <h4 className="font-semibold">24/7 Service</h4>
              <p className="text-gray-400 text-sm">Round-the-clock diagnostic services</p>
            </div>
          </div>
          <div className="flex items-center">
            <Shield className="h-8 w-8 text-teal-400 mr-3" />
            <div>
              <h4 className="font-semibold">Accurate Results</h4>
              <p className="text-gray-400 text-sm">Precision testing with quality assurance</p>
            </div>
          </div>
          <div className="flex items-center">
            <Award className="h-8 w-8 text-teal-400 mr-3" />
            <div>
              <h4 className="font-semibold">Certified Lab</h4>
              <p className="text-gray-400 text-sm">NABL accredited laboratory</p>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-8 border-t border-gray-800 text-center">
          <p className="text-gray-400">
            © 2024 Diagnostic Center. All rights reserved. | 
            <Link to="/privacy" className="hover:text-teal-400 ml-1">Privacy Policy</Link> | 
            <Link to="/terms" className="hover:text-teal-400 ml-1">Terms of Service</Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
