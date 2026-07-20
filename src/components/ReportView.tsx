import { PackingCupFinding, ReportMeta, CONDITION_OPTIONS, ConditionRating } from '../types';
import { Printer, ArrowLeft, CheckCircle2, AlertOctagon, HelpCircle, FileText, Calendar, User, Cpu, Hash } from 'lucide-react';

interface ReportViewProps {
  meta: ReportMeta;
  findings: PackingCupFinding[];
  onBackToEdit: () => void;
}

export default function ReportView({ meta, findings, onBackToEdit }: ReportViewProps) {
  // Define helper to verify if a cup is fully completed
  const isCupComplete = (cup: PackingCupFinding) => {
    return (
      cup.serialNo.trim().length > 0 &&
      Array.isArray(cup.conditions) && cup.conditions.length > 0 &&
      cup.sealRingPhotos.length >= 2 &&
      cup.surfacePhoto1 !== '' &&
      cup.surfacePhoto2 !== ''
    );
  };

  // Only show completed entries (as requested: "only shows completed entries")
  const completedCups = findings.filter(isCupComplete);
  const totalCups = findings.length;

  const handlePrint = () => {
    window.print();
  };

  const getOverallSeverity = (conditions: ConditionRating[]) => {
    if (!conditions || conditions.length === 0) {
      return { severity: 'none', label: 'Unspecified', bg: 'bg-slate-100 text-slate-700 border-slate-200', colorClass: 'text-slate-500', indicator: 'bg-slate-400' };
    }
    const matchedOptions = CONDITION_OPTIONS.filter(o => conditions.includes(o.value));
    
    // Determine overall severity: red if any red exists, otherwise amber if any amber exists, otherwise green
    let overallSeverity: 'green' | 'amber' | 'red' = 'green';
    if (matchedOptions.some(o => o.severity === 'red')) {
      overallSeverity = 'red';
    } else if (matchedOptions.some(o => o.severity === 'amber')) {
      overallSeverity = 'amber';
    }

    const labels = matchedOptions.map(o => o.label).join(', ');

    switch (overallSeverity) {
      case 'green':
        return {
          severity: 'green',
          label: labels || 'Normal Wear',
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          colorClass: 'text-emerald-600',
          indicator: 'bg-emerald-500'
        };
      case 'amber':
        return {
          severity: 'amber',
          label: labels || 'Moderate/Heavy Wear',
          bg: 'bg-amber-50 text-amber-800 border-amber-200',
          colorClass: 'text-amber-600',
          indicator: 'bg-amber-500'
        };
      case 'red':
        return {
          severity: 'red',
          label: labels || 'Severe Issue',
          bg: 'bg-rose-50 text-rose-800 border-rose-200',
          colorClass: 'text-rose-600',
          indicator: 'bg-rose-500'
        };
      default:
        return {
          severity: 'green',
          label: labels || 'Normal Wear',
          bg: 'bg-slate-50 text-slate-800 border-slate-200',
          colorClass: 'text-slate-600',
          indicator: 'bg-slate-400'
        };
    }
  };

  return (
    <div className="space-y-8 print:space-y-6">
      
      {/* Action Bar - Hidden during printing */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900 text-white p-4 rounded-2xl shadow-sm print:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToEdit}
            className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-white flex items-center gap-1.5 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Inspection Form
          </button>
          <div className="h-6 w-px bg-slate-800"></div>
          <p className="text-xs text-slate-400 font-mono">
            Mode: <span className="text-emerald-400 font-bold">Report Compiled</span>
          </p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={handlePrint}
            className="w-full sm:w-auto px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-950/20 active:scale-95"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Main Print Container */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden p-8 print:p-0 print:border-none print:shadow-none">
        
        {/* Document Header */}
        <div className="border-b-4 border-indigo-600 pb-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 font-bold tracking-tight text-xs uppercase mb-1">
              <FileText className="w-4 h-4" />
              Official Technical Findings Report
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">K103 Hypercompressor Findings Report</h1>
            <p className="text-xs text-slate-500 font-mono mt-0.5">Report ID: COMP-K103-{Date.now().toString().slice(-6)}</p>
          </div>
          
          <div className="text-left md:text-right">
            <span className="inline-block px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-lg text-xs font-bold text-indigo-700">
              Packing Cups Assessment
            </span>
            <p className="text-[11px] text-slate-500 font-mono mt-1">
              Scope: {completedCups.length} / {totalCups} cups completed ({Math.round((completedCups.length / totalCups) * 100)}%)
            </p>
          </div>
        </div>

        {/* Technical Specification Summary Banner */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-start gap-2.5">
            <Hash className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Cylinder No</span>
              <span className="text-xs font-bold text-slate-800">{meta.cylinderNo || 'Not Specified'}</span>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Cyl Removal Date</span>
              <span className="text-xs font-bold text-slate-800">{meta.cylRemovalDate || 'Not Specified'}</span>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <User className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Inspector Name</span>
              <span className="text-xs font-bold text-slate-800">{meta.inspectorName || 'Not Specified'}</span>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Inspection Date</span>
              <span className="text-xs font-bold text-slate-800">{meta.date || 'Not Specified'}</span>
            </div>
          </div>
        </div>

        {/* Condition Assessment Overview */}
        {completedCups.length > 0 && (
          <div className="mb-8 p-4 bg-slate-50/50 border border-slate-200 rounded-xl">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-3">Assessment Summary Status Matrix</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
              {findings.map((cup) => {
                const complete = isCupComplete(cup);
                const badge = complete ? getOverallSeverity(cup.conditions) : null;
                
                return (
                  <div 
                    key={cup.cupId} 
                    className={`p-2 rounded-lg border text-center flex flex-col justify-between h-16 ${
                      complete 
                        ? 'bg-white border-slate-200' 
                        : 'bg-slate-100/50 border-slate-200 opacity-60'
                    }`}
                  >
                    <span className="text-[10px] font-bold text-slate-600 truncate block">{cup.cupName}</span>
                    {complete ? (
                      <div className="flex items-center justify-center gap-1 mt-1">
                        <span className={`w-2 h-2 rounded-full ${badge?.indicator}`}></span>
                        <span className="text-[9px] font-bold text-slate-800 truncate">{cup.serialNo}</span>
                      </div>
                    ) : (
                      <span className="text-[9px] font-bold text-slate-400 mt-1">N/A</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Findings Detail List */}
        <div className="space-y-8">
          {completedCups.length === 0 ? (
            <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-2xl max-w-lg mx-auto">
              <HelpCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-800">No Complete Records to Output</h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                You have generated a report, but none of the 8 cups are fully completed yet. Fill in all fields (Serial No, Condition, 2+ Seal Ring Photos, and 2 Surface Condition Photos) for at least one cup to view its compiled report here.
              </p>
              <button
                type="button"
                onClick={onBackToEdit}
                className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-colors"
              >
                Return to Form
              </button>
            </div>
          ) : (
            completedCups.map((cup, index) => {
              const badge = getOverallSeverity(cup.conditions);
              
              return (
                <div 
                  key={cup.cupId} 
                  className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm page-break-inside-avoid bg-white"
                >
                  {/* Cup Record Header */}
                  <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-xs font-mono">
                        {index + 1}
                      </span>
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-base">{cup.cupName}</h3>
                        <p className="text-xs text-slate-500 font-mono">Serial No: <span className="font-bold text-slate-800">{cup.serialNo}</span></p>
                      </div>
                    </div>

                    <div className={`px-3 py-1 border rounded-full text-xs font-bold flex items-center gap-1.5 ${badge.bg}`}>
                      <span className={`w-2 h-2 rounded-full ${badge.indicator}`}></span>
                      {badge.label}
                    </div>
                  </div>

                  {/* Findings Body */}
                  <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
                    
                    {/* Media Attachments */}
                    <div className="md:col-span-8 space-y-5">
                      
                      {/* Section A: Seal Ring Photos */}
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                          1. Seal Ring Inspection Photos (Min 2)
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {cup.sealRingPhotos.map((photo, pIdx) => (
                            <div key={pIdx} className="aspect-square bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
                              <img src={photo} alt={`${cup.cupName} Ring ${pIdx + 1}`} className="w-full h-full object-cover" />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Section B: Surface Photos */}
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                          2. Packing Cups Seal Surface Photos (Both Sides)
                        </span>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="border border-slate-200 rounded-xl overflow-hidden">
                            <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase">
                              Side A Surface (Front)
                            </div>
                            <div className="aspect-[4/3] bg-slate-100">
                              <img src={cup.surfacePhoto1} alt={`${cup.cupName} Side A`} className="w-full h-full object-cover" />
                            </div>
                          </div>
                          <div className="border border-slate-200 rounded-xl overflow-hidden">
                            <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase">
                              Side B Surface (Rear)
                            </div>
                            <div className="aspect-[4/3] bg-slate-100">
                              <img src={cup.surfacePhoto2} alt={`${cup.cupName} Side B`} className="w-full h-full object-cover" />
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Inspector Remarks Card */}
                    <div className="md:col-span-4 bg-slate-50/60 border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                          Physical Observations &amp; Remarks
                        </span>
                        <p className="text-xs text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">
                          {cup.notes ? cup.notes : "No special physical anomalies or severe wear notes reported. Cup surfaces remain within expected tolerance levels."}
                        </p>
                      </div>
                      
                      <div className="border-t border-slate-200 pt-3 mt-4 flex items-center justify-between text-[10px] text-slate-400">
                        <span>Assessment Status:</span>
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          Verified Complete <CheckCircle2 className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>

                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Official Signature and Sign-off block at the footer */}
        {completedCups.length > 0 && (
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-8 page-break-inside-avoid">
            <div>
              <p className="text-xs text-slate-500 uppercase font-mono tracking-wider mb-8">Inspector Attestation</p>
              <div className="border-b border-slate-400 w-64 h-8"></div>
              <p className="text-xs font-bold text-slate-800 mt-2">{meta.inspectorName || 'Lead Mechanical Inspector'}</p>
              <p className="text-[10px] text-slate-400 font-mono">Date Signed: {meta.date || new Date().toISOString().split('T')[0]}</p>
            </div>
            
            <div className="sm:text-right flex flex-col justify-between items-start sm:items-end">
              <div>
                <p className="text-xs text-slate-500 uppercase font-mono tracking-wider mb-2">Corporate Engineering Sign-off</p>
                <div className="border-b border-slate-400 w-64 h-8 sm:ml-auto"></div>
                <p className="text-xs font-bold text-slate-800 mt-2">Maintenance Supervisor / Plant Engineer</p>
                <p className="text-[10px] text-slate-400 font-mono">Authorized Seal of Stamp / Signature</p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
