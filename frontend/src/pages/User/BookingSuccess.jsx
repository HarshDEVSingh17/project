import React from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle, Calendar, Clock, MapPin, ArrowRight } from 'lucide-react';

const BookingSuccess = () => {
  const { id } = useParams();
  const location = useLocation();
  const booking = location.state?.booking;

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Booking details not found.</p>
          <Link to="/" className="text-teal-600 hover:text-teal-700 font-medium">
            Go to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="mb-6">
            <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
            <p className="text-gray-600">Your booking has been successfully created</p>
          </div>

          <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 mb-6">
            <p className="text-sm font-semibold text-teal-900 mb-1">Booking ID</p>
            <p className="text-2xl font-bold text-teal-700">{booking.bookingId || 'N/A'}</p>
          </div>

          <div className="text-left space-y-4 mb-8">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-teal-600 mt-1 flex-shrink-0" />
              <div>
                <p className="font-semibold text-gray-900">Collection Date</p>
                <p className="text-gray-600">
                  {new Date(booking.preferredDate).toLocaleDateString('en-IN', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-teal-600 mt-1 flex-shrink-0" />
              <div>
                <p className="font-semibold text-gray-900">Time Slot</p>
                <p className="text-gray-600 capitalize">
                  {booking.preferredTimeSlot === 'morning' && 'Morning (8 AM - 12 PM)'}
                  {booking.preferredTimeSlot === 'afternoon' && 'Afternoon (12 PM - 4 PM)'}
                  {booking.preferredTimeSlot === 'evening' && 'Evening (4 PM - 8 PM)'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-teal-600 mt-1 flex-shrink-0" />
              <div>
                <p className="font-semibold text-gray-900">Collection Address</p>
                <p className="text-gray-600">
                  {booking.address?.street}, {booking.address?.city}, {booking.address?.state} - {booking.address?.pincode}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/bookings"
              className="bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition font-semibold flex items-center justify-center gap-2"
            >
              View My Bookings
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/tests"
              className="bg-white text-teal-600 border-2 border-teal-600 px-6 py-3 rounded-lg hover:bg-teal-50 transition font-semibold"
            >
              Book More Tests
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingSuccess;
