import { ChangeEvent } from 'react';
import { ReportMeta } from '../types';
import { ClipboardList, User, Calendar, Hash } from 'lucide-react';

interface ReportDetailsFormProps {
  meta: ReportMeta;
  onChange: (meta: ReportMeta) => void;
}

export default function ReportDetailsForm({ meta, onChange }: ReportDetailsFormProps) {
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onChange({
      ...meta,
      [name]: value,
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden p-6 mb-8 transition-shadow hover:shadow-md">
      <div className="flex items-center gap-2 mb-5 border-b border-slate-100 pb-3">
        <ClipboardList className="w-5 h-5 text-indigo-600" />
        <h2 className="text-base font-bold text-slate-800 tracking-tight">Cylinder Information</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Cylinder No (Requested in Header) */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Hash className="w-3.5 h-3.5 text-indigo-500" />
            Cylinder No
          </label>
          <input
            type="text"
            name="cylinderNo"
            value={meta.cylinderNo}
            onChange={handleInputChange}
            placeholder="e.g. CYL-01, CYL-02"
            className="px-3.5 py-2.5 bg-slate-50/60 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {/* Cylinder Removal Date (Requested in Header) */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-indigo-500" />
            Cylinder Removal Date
          </label>
          <input
            type="date"
            name="cylRemovalDate"
            value={meta.cylRemovalDate}
            onChange={handleInputChange}
            className="px-3.5 py-2.5 bg-slate-50/60 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {/* Inspector Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-indigo-500" />
            Inspector Name
          </label>
          <input
            type="text"
            name="inspectorName"
            value={meta.inspectorName}
            onChange={handleInputChange}
            placeholder="e.g. Robert Chen"
            className="px-3.5 py-2.5 bg-slate-50/60 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {/* Report / Inspection Date */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-indigo-500" />
            Inspection Date
          </label>
          <input
            type="date"
            name="date"
            value={meta.date}
            onChange={handleInputChange}
            className="px-3.5 py-2.5 bg-slate-50/60 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </div>
    </div>
  );
}
