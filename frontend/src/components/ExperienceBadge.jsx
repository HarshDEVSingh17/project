import { Award } from "lucide-react";

export default function ExperienceBadge() {
  return (
    <div className="inline-flex items-center gap-3 bg-white border border-teal-600 rounded-xl px-5 py-3 shadow-sm">
      <div className="bg-teal-600 text-white rounded-lg p-2">
        <Award className="w-6 h-6" />
      </div>

      <div className="leading-tight">
        <p className="text-xl font-bold text-gray-900">25+ Years</p>
        <p className="text-sm text-gray-600">of Diagnostic Excellence</p>
      </div>
    </div>
  );
}
