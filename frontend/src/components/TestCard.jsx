import { Clock, Droplet, FileText } from "lucide-react";

export default function TestCard({
  name,
  price,
  reportTime,
  fastingRequired,
  onBook
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 w-full max-w-sm shadow-sm hover:shadow-md transition">

      {/* Test Name */}
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {name}
      </h3>

      {/* Price */}
      <div className="text-2xl font-bold text-teal-600 mb-3">
        ₹{price}
      </div>

      {/* Info Section */}
      <div className="space-y-2 text-sm text-gray-600 mb-4">

        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-teal-600" />
          <span>Report in {reportTime}</span>
        </div>

        <div className="flex items-center gap-2">
          <Droplet className="w-4 h-4 text-teal-600" />
          <span>Fasting: {fastingRequired ? "Required" : "Not Required"}</span>
        </div>

      </div>

      {/* Action */}
      <button
        onClick={onBook}
        className="w-full bg-teal-600 text-white py-2.5 rounded-lg font-semibold hover:bg-teal-700 transition"
      >
        Book Test
      </button>
    </div>
  );
}
