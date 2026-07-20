import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { PackingCupFinding, CONDITION_OPTIONS, ConditionRating } from '../types';
import { Camera, Upload, Trash2, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';
import { compressImage } from '../utils/image';
import CameraModal from './CameraModal';

interface CupFindingsFormProps {
  finding: PackingCupFinding;
  onChange: (finding: PackingCupFinding) => void;
}

export default function CupFindingsForm({ finding, onChange }: CupFindingsFormProps) {
  const [activeCameraTarget, setActiveCameraTarget] = useState<'ring' | 'surface1' | 'surface2' | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const ringFileInputRef = useRef<HTMLInputElement>(null);
  const surface1InputRef = useRef<HTMLInputElement>(null);
  const surface2InputRef = useRef<HTMLInputElement>(null);

  const handleTextChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    onChange({
      ...finding,
      [name]: value,
    });
  };

  // Helper to compress and update state
  const processAndAddRingPhoto = async (file: File) => {
    try {
      const base64 = await compressImage(file);
      onChange({
        ...finding,
        sealRingPhotos: [...finding.sealRingPhotos, base64],
      });
    } catch (err) {
      console.error('Error compressing image:', err);
      alert('Could not read or compress the selected image. Please try another.');
    }
  };

  const processAndSetSurfacePhoto = async (file: File, side: 1 | 2) => {
    try {
      const base64 = await compressImage(file);
      if (side === 1) {
        onChange({ ...finding, surfacePhoto1: base64 });
      } else {
        onChange({ ...finding, surfacePhoto2: base64 });
      }
    } catch (err) {
      console.error('Error compressing image:', err);
      alert('Could not read or compress the selected image. Please try another.');
    }
  };

  // Drag & Drop
  const preventDefault = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleRingDrop = (e: DragEvent) => {
    preventDefault(e);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      Array.from(e.dataTransfer.files).forEach(item => {
        const file = item as File;
        if (file.type.startsWith('image/')) {
          processAndAddRingPhoto(file);
        }
      });
    }
  };

  const handleSurfaceDrop = (e: DragEvent, side: 1 | 2) => {
    preventDefault(e);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0] as File;
      if (file.type.startsWith('image/')) {
        processAndSetSurfacePhoto(file, side);
      }
    }
  };

  const removeRingPhoto = (index: number) => {
    const updated = [...finding.sealRingPhotos];
    updated.splice(index, 1);
    onChange({
      ...finding,
      sealRingPhotos: updated,
    });
  };

  const removeSurfacePhoto = (side: 1 | 2) => {
    if (side === 1) {
      onChange({ ...finding, surfacePhoto1: '' });
    } else {
      onChange({ ...finding, surfacePhoto2: '' });
    }
  };

  // Camera capture callback
  const handleCameraCapture = (base64Data: string) => {
    if (activeCameraTarget === 'ring') {
      onChange({
        ...finding,
        sealRingPhotos: [...finding.sealRingPhotos, base64Data],
      });
    } else if (activeCameraTarget === 'surface1') {
      onChange({ ...finding, surfacePhoto1: base64Data });
    } else if (activeCameraTarget === 'surface2') {
      onChange({ ...finding, surfacePhoto2: base64Data });
    }
    setActiveCameraTarget(null);
  };

  // Checklist verification
  const isSerialDone = finding.serialNo.trim().length > 0;
  const isConditionDone = Array.isArray(finding.conditions) && finding.conditions.length > 0;
  const ringPhotoCount = finding.sealRingPhotos.length;
  const isRingPhotosDone = ringPhotoCount >= 2;
  const isSurface1Done = finding.surfacePhoto1 !== '';
  const isSurface2Done = finding.surfacePhoto2 !== '';
  const isSurfaceDone = isSurface1Done && isSurface2Done;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
      
      {/* Left Column: Form Controls */}
      <div className="flex-1 p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
              Cup Specification
            </span>
            <h3 className="text-xl font-bold text-slate-800 mt-1">{finding.cupName}</h3>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <span className="w-2 h-2 rounded-full bg-slate-300"></span>
            Status: {isSerialDone && isConditionDone && isRingPhotosDone && isSurfaceDone ? (
              <span className="text-emerald-600 font-bold flex items-center gap-1">Complete <CheckCircle2 className="w-3.5 h-3.5" /></span>
            ) : (
              <span className="text-amber-600 font-semibold">In Progress</span>
            )}
          </div>
        </div>

        {/* Serial No Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Packing Cup Serial Number <span className="text-red-500">*</span>
          </label>
          <input
            id={`serial-${finding.cupId}`}
            type="text"
            name="serialNo"
            value={finding.serialNo}
            onChange={handleTextChange}
            placeholder="Enter unique engraved serial number"
            className="w-full px-3.5 py-2.5 bg-slate-50/60 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {/* Condition Multi-Select Grid */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Packing Seal Ring Condition <span className="text-red-500">*</span>
            <span className="text-[11px] font-normal text-slate-400 lowercase ml-1">(can select more than one)</span>
          </label>
          <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto pr-1">
            {CONDITION_OPTIONS.map((opt) => {
              const isSelected = Array.isArray(finding.conditions) && finding.conditions.includes(opt.value);
              const severityColors = {
                green: 'border-emerald-200 bg-emerald-50/20 text-emerald-900 focus-within:ring-emerald-200 hover:bg-emerald-50/50',
                amber: 'border-amber-200 bg-amber-50/20 text-amber-900 focus-within:ring-amber-200 hover:bg-amber-50/50',
                red: 'border-rose-200 bg-rose-50/20 text-rose-900 focus-within:ring-rose-200 hover:bg-rose-50/50',
              };
              
              const toggleCondition = () => {
                let updatedConditions = Array.isArray(finding.conditions) ? [...finding.conditions] : [];
                if (updatedConditions.includes(opt.value)) {
                  updatedConditions = updatedConditions.filter(val => val !== opt.value);
                } else {
                  updatedConditions.push(opt.value);
                }
                onChange({
                  ...finding,
                  conditions: updatedConditions,
                });
              };

              return (
                <button
                  type="button"
                  key={opt.value}
                  onClick={toggleCondition}
                  className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${
                    isSelected 
                      ? `${severityColors[opt.severity]} border-indigo-500 ring-2 ring-indigo-100 font-medium` 
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => {}} // handled by button onClick
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer pointer-events-none"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{opt.label}</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-black uppercase tracking-wider ${
                        opt.severity === 'green' ? 'bg-emerald-100 text-emerald-800' :
                        opt.severity === 'amber' ? 'bg-amber-100 text-amber-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {opt.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {opt.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Text Notes */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Additional Observations / Remarks (Optional)
          </label>
          <textarea
            id={`notes-${finding.cupId}`}
            name="notes"
            value={finding.notes}
            onChange={handleTextChange}
            rows={3}
            placeholder="Specify any localized pitting, scoring, copper plating residue, or unusual thermal discoloration..."
            className="w-full px-3.5 py-2.5 bg-slate-50/60 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all focus:ring-2 focus:ring-indigo-100 resize-none"
          />
        </div>
      </div>

      {/* Right Column: Dynamic Media Upload Blocks */}
      <div className="flex-1 p-6 space-y-6 bg-slate-50/30">
        
        {/* Requirement 1: Seal Ring Photos (Min 2) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
              Seal Ring Physical Photos <span className="text-red-500">*</span>
              <span className="text-[11px] font-normal text-slate-400 lowercase ml-1">(minimum 2 required)</span>
            </label>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isRingPhotosDone ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
              {ringPhotoCount} added
            </span>
          </div>

          {/* Grid of uploaded ring photos + slot to add */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {finding.sealRingPhotos.map((photo, index) => (
              <div key={index} className="group relative aspect-square bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
                <img src={photo} alt={`Seal Ring ${index + 1}`} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setImagePreview(photo)}
                    className="p-1.5 bg-slate-900/80 hover:bg-slate-900 rounded-full text-white transition-colors"
                    title="View Image"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeRingPhoto(index)}
                    className="p-1.5 bg-rose-600 hover:bg-rose-700 rounded-full text-white transition-colors"
                    title="Remove Image"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {/* Dropzone button to add a ring photo */}
            <div
              onDragOver={preventDefault}
              onDragEnter={preventDefault}
              onDrop={handleRingDrop}
              onClick={() => ringFileInputRef.current?.click()}
              className="aspect-square border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/10 rounded-xl flex flex-col items-center justify-center p-3 text-center cursor-pointer transition-all text-slate-400 hover:text-indigo-500"
            >
              <Upload className="w-5 h-5 mb-1 text-slate-300 group-hover:text-indigo-400" />
              <span className="text-[11px] font-bold">Add Photo</span>
              <span className="text-[9px] text-slate-400 mt-0.5 font-mono">Upload or Drag</span>
              
              <input
                ref={ringFileInputRef}
                type="file"
                accept="image/*"
                capture="environment" // Forces back camera on mobile!
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    processAndAddRingPhoto(e.target.files[0]);
                  }
                }}
                className="hidden"
              />
            </div>

            {/* Device camera snapshot trigger */}
            <button
              type="button"
              onClick={() => setActiveCameraTarget('ring')}
              className="aspect-square border border-slate-200 bg-white hover:bg-slate-50 rounded-xl flex flex-col items-center justify-center p-3 text-center transition-all text-slate-500 hover:text-emerald-600 hover:border-emerald-200"
            >
              <Camera className="w-5 h-5 mb-1 text-slate-400" />
              <span className="text-[11px] font-bold">Live Camera</span>
              <span className="text-[9px] text-slate-400 mt-0.5">Use Webcam</span>
            </button>
          </div>
        </div>

        {/* Requirement 2: Surface Condition Photos (2 distinct sides required) */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
            Packing Cups Seal Surface Photos <span className="text-red-500">*</span>
            <span className="text-[11px] font-normal text-slate-400 lowercase ml-1">(both sides required)</span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Side 1 Surface Photo */}
            <div className="border border-slate-200 rounded-xl bg-white p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Side A (Front / Front Facing)</span>
                {finding.surfacePhoto1 ? (
                  <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-bold">Loaded</span>
                ) : (
                  <span className="text-[10px] bg-rose-50 text-rose-500 px-2 py-0.5 rounded-full font-bold">Missing</span>
                )}
              </div>

              {finding.surfacePhoto1 ? (
                <div className="group relative aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                  <img src={finding.surfacePhoto1} alt="Side A Surface" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setImagePreview(finding.surfacePhoto1)}
                      className="p-1.5 bg-slate-900/80 hover:bg-slate-900 rounded-full text-white transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSurfacePhoto(1)}
                      className="p-1.5 bg-rose-600 hover:bg-rose-700 rounded-full text-white transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 aspect-[4/3]">
                  {/* Upload */}
                  <div
                    onDragOver={preventDefault}
                    onDragEnter={preventDefault}
                    onDrop={(e) => handleSurfaceDrop(e, 1)}
                    onClick={() => surface1InputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/10 rounded-lg flex flex-col items-center justify-center p-2 text-center cursor-pointer text-slate-400 hover:text-indigo-500"
                  >
                    <Upload className="w-4 h-4 mb-1 text-slate-300" />
                    <span className="text-[10px] font-bold">Upload</span>
                    <input
                      ref={surface1InputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          processAndSetSurfacePhoto(e.target.files[0], 1);
                        }
                      }}
                      className="hidden"
                    />
                  </div>
                  {/* Camera */}
                  <button
                    type="button"
                    onClick={() => setActiveCameraTarget('surface1')}
                    className="border border-slate-200 hover:border-emerald-200 hover:bg-emerald-50/10 rounded-lg flex flex-col items-center justify-center p-2 text-center text-slate-400 hover:text-emerald-600"
                  >
                    <Camera className="w-4 h-4 mb-1 text-slate-300" />
                    <span className="text-[10px] font-bold">Camera</span>
                  </button>
                </div>
              )}
            </div>

            {/* Side 2 Surface Photo */}
            <div className="border border-slate-200 rounded-xl bg-white p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Side B (Rear / Seat Side)</span>
                {finding.surfacePhoto2 ? (
                  <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-bold">Loaded</span>
                ) : (
                  <span className="text-[10px] bg-rose-50 text-rose-500 px-2 py-0.5 rounded-full font-bold">Missing</span>
                )}
              </div>

              {finding.surfacePhoto2 ? (
                <div className="group relative aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                  <img src={finding.surfacePhoto2} alt="Side B Surface" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setImagePreview(finding.surfacePhoto2)}
                      className="p-1.5 bg-slate-900/80 hover:bg-slate-900 rounded-full text-white transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSurfacePhoto(2)}
                      className="p-1.5 bg-rose-600 hover:bg-rose-700 rounded-full text-white transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 aspect-[4/3]">
                  {/* Upload */}
                  <div
                    onDragOver={preventDefault}
                    onDragEnter={preventDefault}
                    onDrop={(e) => handleSurfaceDrop(e, 2)}
                    onClick={() => surface2InputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/10 rounded-lg flex flex-col items-center justify-center p-2 text-center cursor-pointer text-slate-400 hover:text-indigo-500"
                  >
                    <Upload className="w-4 h-4 mb-1 text-slate-300" />
                    <span className="text-[10px] font-bold">Upload</span>
                    <input
                      ref={surface2InputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          processAndSetSurfacePhoto(e.target.files[0], 2);
                        }
                      }}
                      className="hidden"
                    />
                  </div>
                  {/* Camera */}
                  <button
                    type="button"
                    onClick={() => setActiveCameraTarget('surface2')}
                    className="border border-slate-200 hover:border-emerald-200 hover:bg-emerald-50/10 rounded-lg flex flex-col items-center justify-center p-2 text-center text-slate-400 hover:text-emerald-600"
                  >
                    <Camera className="w-4 h-4 mb-1 text-slate-300" />
                    <span className="text-[10px] font-bold">Camera</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Mini checklist to guide the user */}
        <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Completeness Checks</span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isSerialDone ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
              <span className={isSerialDone ? 'text-slate-600 font-medium' : 'text-slate-400'}>Serial Number</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isConditionDone ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
              <span className={isConditionDone ? 'text-slate-600 font-medium' : 'text-slate-400'}>Condition selected</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isRingPhotosDone ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
              <span className={isRingPhotosDone ? 'text-slate-600 font-medium' : 'text-slate-400'}>Ring photos (min 2)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isSurfaceDone ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
              <span className={isSurfaceDone ? 'text-slate-600 font-medium' : 'text-slate-400'}>Surface photos (both sides)</span>
            </div>
          </div>
        </div>

      </div>

      {/* Fullscreen Photo Preview Modal */}
      {imagePreview && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setImagePreview(null)}>
          <div className="relative max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="p-3 border-b border-slate-800 flex justify-between items-center text-slate-300">
              <span className="text-xs font-mono">Image Inspection Review</span>
              <button type="button" onClick={() => setImagePreview(null)} className="p-1 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-2 flex-1 flex items-center justify-center bg-black min-h-[300px]">
              <img src={imagePreview} alt="Inspection High Res Preview" className="max-w-full max-h-[75vh] object-contain rounded-lg" />
            </div>
          </div>
        </div>
      )}

      {/* In-App Device Camera Snap Modal */}
      {activeCameraTarget && (
        <CameraModal
          title={`Capture ${
            activeCameraTarget === 'ring' 
              ? 'Seal Ring Photo' 
              : activeCameraTarget === 'surface1' 
                ? 'Side A Surface Photo' 
                : 'Side B Surface Photo'
          }`}
          onCapture={handleCameraCapture}
          onClose={() => setActiveCameraTarget(null)}
        />
      )}

    </div>
  );
}

// Inline helper for closing preview modal
function X(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
    </svg>
  );
}
