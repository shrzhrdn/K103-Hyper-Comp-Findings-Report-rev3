import { useState, useEffect } from 'react';
import { PackingCupFinding, ReportMeta } from './types';
import ReportDetailsForm from './components/ReportDetailsForm';
import CupFindingsForm from './components/CupFindingsForm';
import ReportView from './components/ReportView';
import { 
  FileText, 
  Settings, 
  Trash2, 
  CheckCircle2, 
  Eye, 
  Wrench, 
  Cpu, 
  Info, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

const STATIC_CUPS = [
  { id: 'oil-dist', name: 'Oil Distribution Cup' },
  { id: 'cup-1', name: 'Cup 1' },
  { id: 'cup-2', name: 'Cup 2' },
  { id: 'cup-3', name: 'Cup 3' },
  { id: 'cup-4', name: 'Cup 4' },
  { id: 'cup-5', name: 'Cup 5' },
  { id: 'cup-6', name: 'Cup 6' },
  { id: 'cup-7', name: 'Cup 7' },
];

const LOCAL_STORAGE_FINDINGS_KEY = 'hpc_findings_v1';
const LOCAL_STORAGE_META_KEY = 'hpc_meta_v1';

export default function App() {
  // Report Meta State
  const [meta, setMeta] = useState<ReportMeta>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_META_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure equipmentId is removed if it exists in parsed object
        const { equipmentId, ...cleanedMeta } = parsed;
        return cleanedMeta as ReportMeta;
      } catch (e) {
        console.error('Error parsing saved meta', e);
      }
    }
    return {
      inspectorName: '',
      date: new Date().toISOString().split('T')[0],
      cylinderNo: '',
      cylRemovalDate: '',
    };
  });

  // Findings State (List of 8 Cups)
  const [findings, setFindings] = useState<PackingCupFinding[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_FINDINGS_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as any[];
        if (parsed.length === STATIC_CUPS.length) {
          return parsed.map(c => {
            // Handle migration of single condition to conditions array
            let conditions: any[] = [];
            if (Array.isArray(c.conditions)) {
              conditions = c.conditions;
            } else if (c.condition && c.condition !== 'none') {
              conditions = [c.condition];
            }
            // Filter out 'scoring' (since Scratch is removed)
            conditions = conditions.filter(cond => cond !== 'scoring');
            
            return {
              cupId: c.cupId,
              cupName: c.cupName,
              serialNo: c.serialNo || '',
              conditions,
              sealRingPhotos: c.sealRingPhotos || [],
              surfacePhoto1: c.surfacePhoto1 || '',
              surfacePhoto2: c.surfacePhoto2 || '',
              notes: c.notes || '',
            } as PackingCupFinding;
          });
        }
      } catch (e) {
        console.error('Error parsing saved findings', e);
      }
    }
    // Initialize default findings structure for the 8 cups
    return STATIC_CUPS.map(c => ({
      cupId: c.id,
      cupName: c.name,
      serialNo: '',
      conditions: [],
      sealRingPhotos: [],
      surfacePhoto1: '',
      surfacePhoto2: '',
      notes: '',
    }));
  });

  // UI Navigation / Tab State
  const [activeTabId, setActiveTabId] = useState<string>('oil-dist');
  const [viewMode, setViewMode] = useState<'edit' | 'report'>('edit');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_META_KEY, JSON.stringify(meta));
  }, [meta]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_FINDINGS_KEY, JSON.stringify(findings));
  }, [findings]);

  // Check if a specific cup is fully complete
  const isCupComplete = (cup: PackingCupFinding) => {
    return (
      cup.serialNo.trim().length > 0 &&
      Array.isArray(cup.conditions) && cup.conditions.length > 0 &&
      cup.sealRingPhotos.length >= 2 &&
      cup.surfacePhoto1 !== '' &&
      cup.surfacePhoto2 !== ''
    );
  };

  const getCompletedCount = () => {
    return findings.filter(isCupComplete).length;
  };

  const completedCount = getCompletedCount();
  const totalCupsCount = findings.length;
  const progressPercent = Math.round((completedCount / totalCupsCount) * 100);

  const activeFinding = findings.find(f => f.cupId === activeTabId) || findings[0];
  const activeIndex = findings.findIndex(f => f.cupId === activeFinding.cupId);
  const nextCup = activeIndex !== -1 && activeIndex < findings.length - 1 ? findings[activeIndex + 1] : null;
  const isCurrentCupComplete = isCupComplete(activeFinding);

  const handleFindingChange = (updated: PackingCupFinding) => {
    setFindings(prev => prev.map(f => f.cupId === updated.cupId ? updated : f));
  };

  const resetAllData = () => {
    const defaultFindings = STATIC_CUPS.map(c => ({
      cupId: c.id,
      cupName: c.name,
      serialNo: '',
      conditions: [],
      sealRingPhotos: [],
      surfacePhoto1: '',
      surfacePhoto2: '',
      notes: '',
    }));
    setFindings(defaultFindings);
    setMeta({
      inspectorName: '',
      date: new Date().toISOString().split('T')[0],
      cylinderNo: '',
      cylRemovalDate: '',
    });
    setActiveTabId('oil-dist');
    setViewMode('edit');
    setShowClearConfirm(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-indigo-100 pb-16 flex flex-col">
      
      {/* Upper Brand Bar (Hidden during printing) */}
      <header className="bg-slate-900 text-white px-6 py-4 flex flex-col sm:flex-row justify-between items-center shrink-0 shadow-lg gap-4 print:hidden">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-indigo-500 rounded-lg shadow-inner">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              K103 Hypercompressor Findings Report
            </h1>
            <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
              Technical Inspection Module
            </p>
          </div>
        </div>

        {/* Global Progress Bar and Action Button */}
        <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
          <div className="text-right hidden md:block">
            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Inspection Progress</div>
            <div className="flex items-center gap-3 mt-1">
              <div className="w-40 h-2 bg-slate-700 rounded-full overflow-hidden border border-slate-800">
                <div 
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500 ease-out" 
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-bold">{completedCount} / 8 Cups ({progressPercent}%)</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (viewMode === 'edit') {
                  setViewMode('report');
                } else {
                  setViewMode('edit');
                }
              }}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-semibold text-sm transition-all hover:scale-102 active:scale-98 shadow-md"
            >
              {viewMode === 'edit' ? 'Generate Report' : 'Edit Inspection'}
            </button>
            
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="p-2 hover:bg-slate-800 text-slate-400 hover:text-rose-400 rounded transition-all"
              title="Reset Form Data"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Sub-Header Metadata Banner */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex flex-wrap gap-x-12 gap-y-3 shrink-0 shadow-sm print:hidden">
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase font-bold">Cylinder No.</span>
          <span className="text-sm font-semibold text-slate-800">{meta.cylinderNo || '---'}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase font-bold">Cyl Removal Date</span>
          <span className="text-sm font-semibold text-slate-800">{meta.cylRemovalDate || '---'}</span>
        </div>
        <div className="flex flex-col md:border-l md:border-slate-200 md:pl-12">
          <span className="text-[10px] text-slate-500 uppercase font-bold">Lead Inspector</span>
          <span className="text-sm font-semibold text-slate-800">{meta.inspectorName || '---'}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase font-bold">Inspection Date</span>
          <span className="text-sm font-semibold text-slate-800">{meta.date || '---'}</span>
        </div>
      </div>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col min-h-0">
        
        {/* Global Confirmation Dialog for Form Clearing */}
        {showClearConfirm && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <h3 className="text-lg font-bold text-slate-800">Clear Current Inspection?</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                This will delete all captured serial numbers, condition selections, and compressed photos for all 8 cups. This action cannot be undone.
              </p>
              <div className="mt-5 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={resetAllData}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold transition-colors"
                >
                  Clear All Data
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Mode Switcher */}
        {viewMode === 'edit' ? (
          <div className="space-y-6">
            
            {/* Upper Guidelines Banner */}
            <div className="bg-gradient-to-r from-indigo-50 to-emerald-50 border border-indigo-100 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-white rounded-xl border border-indigo-100 shadow-sm shrink-0">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Hypercompressor Packing Cup Inspection</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Examine each of the 8 packing cups. Enter their serial numbers, assign physical wear conditions, and attach high-res diagnostic photos for physical compliance.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Status:</span>
                <span className="text-xs font-mono font-extrabold bg-white border border-indigo-100 rounded-lg px-2 py-1 text-indigo-700 shadow-sm">
                  {completedCount} of 8 Cups Done
                </span>
              </div>
            </div>

            {/* Cylinder & Inspector Details Input Form */}
            <ReportDetailsForm meta={meta} onChange={setMeta} />

            {/* Split Sidebar Arrangement for edit screen */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column Sidebar: Navigation & Progress */}
              <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col divide-y divide-slate-100 shrink-0">
                <div className="p-4 bg-slate-50/70 border-b border-slate-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Cups Navigator</span>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm font-extrabold text-slate-700">{completedCount} of 8 Cups Done</span>
                    <span className="text-xs text-slate-400 font-mono">({progressPercent}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-2">
                    <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${progressPercent}%` }}></div>
                  </div>
                </div>
                
                <nav className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[280px] lg:max-h-none">
                  {findings.map((cup) => {
                    const complete = isCupComplete(cup);
                    const active = cup.cupId === activeTabId;
                    
                    return (
                      <button
                        key={cup.cupId}
                        type="button"
                        onClick={() => setActiveTabId(cup.cupId)}
                        className={`w-full text-left px-4 py-3.5 flex items-center justify-between transition-all relative ${
                          active 
                            ? 'bg-indigo-50/70 text-indigo-700 font-bold border-r-4 border-indigo-600' 
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <div className="flex flex-col min-w-0 pr-2">
                          <span className={`text-xs font-semibold truncate ${active ? 'text-indigo-900 font-bold' : 'text-slate-700'}`}>
                            {cup.cupName}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">
                            {cup.serialNo ? `S/N: ${cup.serialNo}` : 'No serial number'}
                          </span>
                        </div>
                        {complete ? (
                          <svg className="w-4 h-4 text-emerald-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
                          </svg>
                        ) : cup.serialNo ? (
                          <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-extrabold shrink-0">
                            IN PROGRESS
                          </span>
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-slate-200 shrink-0"></div>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </aside>

              {/* Right Column Content Area: active selected packing cup form */}
              <div className="lg:col-span-9 space-y-6">
                <CupFindingsForm 
                  finding={activeFinding} 
                  onChange={handleFindingChange} 
                />

                {/* Bottom Actions Row */}
                <div className="flex flex-col sm:flex-row justify-between items-center bg-slate-100 border border-slate-200 p-4 rounded-xl gap-4">
                  <div className="text-xs text-slate-500 font-medium text-center sm:text-left">
                    Please ensure all required items (Serial, Condition, 2+ Ring Photos, 2 Surface Photos) are logged.
                  </div>
                  <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
                    {nextCup && (
                      <button
                        type="button"
                        onClick={() => setActiveTabId(nextCup.cupId)}
                        className={`px-5 py-2.5 rounded font-bold text-sm tracking-wide shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 w-full sm:w-auto ${
                          isCurrentCupComplete
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white ring-2 ring-emerald-100'
                            : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                        }`}
                      >
                        Next Cup ({nextCup.cupName})
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setViewMode('report')}
                      className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold text-sm tracking-wide shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 w-full sm:w-auto"
                    >
                      Compile Inspection Report
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

            </div>

          </div>
        ) : (
          /* Printable Compiled Report Screen */
          <ReportView 
            meta={meta} 
            findings={findings} 
            onBackToEdit={() => setViewMode('edit')} 
          />
        )}

      </main>

      {/* Floating Info Desk - Hidden during printing */}
      <footer className="mt-auto border-t border-slate-200 pt-8 max-w-7xl w-full mx-auto px-4 sm:px-6 text-center text-slate-400 text-[11px] font-mono flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-slate-300" />
          <span>K103 Hypercompressor Findings Engine • Professional Polish Theme</span>
        </div>
        <div>
          <span>Local storage holds data securely on this device • All image size downscaled for optimal performance</span>
        </div>
      </footer>
    </div>
  );
}
