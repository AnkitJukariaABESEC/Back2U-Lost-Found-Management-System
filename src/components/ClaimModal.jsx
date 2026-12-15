import { useState, useEffect } from 'react';
import { X, ShieldCheck, AlertCircle, CheckCircle2, Lock, Upload, HelpCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { compressImage } from '../utils/imageCompressor.js';
import { isClaimOwner } from '../utils/ownership.js';

export const ClaimModal = ({
  item,
  claims = [],
  currentProfile,
  isOpen,
  onClose,
  onSubmitClaim,
}) => {
  const [claimantName, setClaimantName] = useState('');
  const [claimantRollNo, setClaimantRollNo] = useState('');
  const [claimantClass, setClaimantClass] = useState('');
  const [claimantContact, setClaimantContact] = useState('');
  const [claimantEmail, setClaimantEmail] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [proofDetails, setProofDetails] = useState('');
  const [proofImageUrl, setProofImageUrl] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Sync verified identity fields from currentProfile when modal opens
  useEffect(() => {
    if (isOpen && currentProfile) {
      setClaimantName(currentProfile.name || '');
      setClaimantRollNo(currentProfile.rollNumber || '');
      if (currentProfile.role === 'TEACHER') {
        setClaimantClass(`${currentProfile.semesterOrDesignation || 'Faculty'} (Faculty)`);
      } else {
        setClaimantClass(
          `${currentProfile.branch || 'Campus Student'}${
            currentProfile.section ? ` (Sec: ${currentProfile.section})` : ''
          }`
        );
      }
      setClaimantContact(currentProfile.mobile || '');
      setClaimantEmail(currentProfile.email || '');
      setError('');
    }
  }, [isOpen, currentProfile]);

  if (!isOpen || !item) return null;

  const isLostReport = item.reportType === 'LOST';
  const alreadyClaimed = claims.some(
    (c) => c.itemId === item.id && c.status !== 'REJECTED' && isClaimOwner(c, currentProfile)
  );

  const handleProofPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressed = await compressImage(file, 700, 700, 0.7);
        setProofImageUrl(compressed);
      } catch {
        const reader = new FileReader();
        reader.onloadend = () => setProofImageUrl(reader.result);
        reader.readAsDataURL(file);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (alreadyClaimed) {
      setError('You have already submitted an active claim for this item.');
      return;
    }
    if (!claimantName.trim() || !claimantRollNo.trim() || !claimantClass.trim() || !proofDetails.trim()) {
      setError('Please fill in your verified details and proof of ownership.');
      return;
    }
    if (item.securityQuestion && !securityAnswer.trim()) {
      setError("Please answer the finder's secret verification question.");
      return;
    }

    onSubmitClaim({
      itemId: item.id,
      claimantProfileId: currentProfile?.id,
      claimantEmail: (claimantEmail || currentProfile?.email || '').trim().toLowerCase(),
      claimantName: claimantName.trim(),
      claimantRollNo: claimantRollNo.trim().toUpperCase(),
      claimantClass: claimantClass.trim(),
      claimantContact: claimantContact.trim() || 'Not specified',
      securityQuestion: item.securityQuestion || undefined,
      securityAnswer: securityAnswer.trim() || undefined,
      proofDetails: proofDetails.trim(),
      proofImageUrl: proofImageUrl || undefined,
    });

    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }

    setSubmitted(true);
  };

  const handleCloseAndReset = () => {
    setSubmitted(false);
    setSecurityAnswer('');
    setProofDetails('');
    setProofImageUrl('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-indigo-600 to-violet-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/10">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                {isLostReport ? 'Report Found Lost Item' : 'Claim Item Ownership'}
              </h2>
              <p className="text-xs text-indigo-100">
                {isLostReport
                  ? 'Notify the owner & coordinate safe return'
                  : 'Verified Identity & Handshake Process'}
              </p>
            </div>
          </div>
          <button
            onClick={handleCloseAndReset}
            className="p-2 rounded-xl text-indigo-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              {isLostReport ? 'Owner Notified Successfully!' : 'Claim Registered Successfully!'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              {isLostReport ? (
                <>
                  Your find report for <span className="font-semibold text-slate-900">"{item.title}"</span> has been sent to{' '}
                  <span className="font-medium text-indigo-600">{item.finderOrSeekerName}</span>. Once confirmed, they can issue a <strong>4-digit Handover PIN</strong> for safe return.
                </>
              ) : (
                <>
                  Your claim for <span className="font-semibold text-slate-900">"{item.title}"</span> has been logged. 
                  Once <span className="font-medium text-indigo-600">{item.finderOrSeekerName}</span> approves your proof, you will receive a <strong>4-digit Handover PIN</strong> to complete pickup safely.
                </>
              )}
            </p>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-left space-y-1">
              <div><strong>Item:</strong> {item.title}</div>
              <div><strong>{isLostReport ? 'Last Seen:' : 'Location Found:'}</strong> {item.location}</div>
              {item.officeHandoverLocation && (
                <div><strong>Collection Point:</strong> {item.officeHandoverLocation}</div>
              )}
            </div>
            <button
              onClick={handleCloseAndReset}
              className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-xs cursor-pointer"
            >
              Back to Campus Feed
            </button>
          </div>
        ) : alreadyClaimed ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Claim Already Submitted</h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
              You already have an active claim on <strong>"{item.title}"</strong>. Open the item details to check approval status or view your Handover PIN once approved.
            </p>
            <button
              onClick={handleCloseAndReset}
              className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-indigo-600 hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            {/* Item Mini Card */}
            <div className="p-3 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex items-center gap-3">
              {item.imageUrl && (
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-indigo-200 shrink-0 relative">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className={`w-full h-full object-cover ${item.blurPhoto ? 'blur-sm scale-110' : ''}`}
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-slate-900 truncate">{item.title}</h4>
                <p className="text-[11px] text-slate-500 truncate">Location: {item.location}</p>
                <p className="text-[11px] text-indigo-700 font-medium truncate">
                  {isLostReport ? 'Owner' : 'Reporter'}: {item.finderOrSeekerName} ({item.rollNumber})
                </p>
                {isLostReport && item.reward && (
                  <p className="text-[11px] text-amber-700 font-bold truncate mt-0.5">
                    Reward Offered: {item.reward}
                  </p>
                )}
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Verified Identity Lock Banner */}
            {currentProfile && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  Identity locked to your verified <strong>{currentProfile.email}</strong> Campus ID.
                </span>
              </div>
            )}

            {/* Claimant Info */}
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="claimant-name" className="block text-xs font-bold text-slate-700 mb-1">
                    Verified Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="claimant-name"
                    type="text"
                    required
                    readOnly={Boolean(currentProfile?.name)}
                    value={claimantName}
                    onChange={(e) => setClaimantName(e.target.value)}
                    placeholder="e.g. Sahil Khan"
                    className={`w-full px-3 py-2 rounded-xl border text-sm focus:outline-hidden ${
                      currentProfile?.name
                        ? 'border-slate-200 bg-slate-50 text-slate-700 cursor-not-allowed'
                        : 'border-slate-200 focus:ring-2 focus:ring-indigo-500'
                    }`}
                  />
                </div>

                <div>
                  <label htmlFor="claimant-roll" className="block text-xs font-bold text-slate-700 mb-1">
                    Verified Roll No <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="claimant-roll"
                    type="text"
                    required
                    readOnly={Boolean(currentProfile?.rollNumber)}
                    value={claimantRollNo}
                    onChange={(e) => setClaimantRollNo(e.target.value)}
                    placeholder="e.g. 23IT2041"
                    className={`w-full px-3 py-2 rounded-xl border text-sm font-mono uppercase focus:outline-hidden ${
                      currentProfile?.rollNumber
                        ? 'border-slate-200 bg-slate-50 text-slate-700 cursor-not-allowed'
                        : 'border-slate-200 focus:ring-2 focus:ring-indigo-500'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="claimant-class" className="block text-xs font-bold text-slate-700 mb-1">
                    Class / Dept <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="claimant-class"
                    type="text"
                    required
                    value={claimantClass}
                    onChange={(e) => setClaimantClass(e.target.value)}
                    placeholder="e.g. B.Tech IT 2nd Year"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label htmlFor="claimant-contact" className="block text-xs font-bold text-slate-700 mb-1">
                    Contact Phone / WhatsApp
                  </label>
                  <input
                    id="claimant-contact"
                    type="tel"
                    value={claimantContact}
                    onChange={(e) => setClaimantContact(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Secret Security Question from Finder (if set) */}
              {item.securityQuestion && (
                <div className="p-3.5 rounded-2xl bg-indigo-50/80 border border-indigo-200 space-y-2">
                  <div className="flex items-start gap-2">
                    <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <span className="font-bold text-indigo-950 uppercase tracking-wider text-[10px] block">
                        Finder's Secret Security Question
                      </span>
                      <span className="font-semibold text-indigo-900 text-sm">
                        {item.securityQuestion}
                      </span>
                    </div>
                  </div>
                  <input
                    id="claimant-security-answer"
                    type="text"
                    required
                    value={securityAnswer}
                    onChange={(e) => setSecurityAnswer(e.target.value)}
                    placeholder="Type your answer to prove ownership..."
                    className="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
              )}

              {/* Proof / Found Lead Details */}
              <div>
                <label htmlFor="claimant-proof" className="block text-xs font-bold text-slate-700 mb-1">
                  {isLostReport ? 'Where Did You Find It & Handover Details' : 'Confidential Proof of Ownership'}{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="claimant-proof"
                  required
                  rows={2}
                  value={proofDetails}
                  onChange={(e) => setProofDetails(e.target.value)}
                  placeholder={
                    isLostReport
                      ? 'Describe where you found it and where/when the owner can collect it (or if deposited at Security Desk)...'
                      : 'Describe unique details (e.g., contents inside wallet, serial number, case color, exact spot lost)...'
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  {isLostReport
                    ? 'Visible only to the owner and campus security.'
                    : 'Visible only to the finder and campus security for verification.'}
                </p>
              </div>

              {/* Optional Ownership Proof Photo Upload */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Upload Proof Photo <span className="text-[11px] font-normal text-slate-400">(Optional — e.g. receipt, box serial, or old photo)</span>
                </label>
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors">
                    <Upload className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{proofImageUrl ? 'Change Proof Photo' : 'Attach Proof Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProofPhotoUpload}
                      className="hidden"
                    />
                  </label>
                  {proofImageUrl && (
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-200">
                      <img src={proofImageUrl} alt="Proof" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setProofImageUrl('')}
                        className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-slate-900/70 text-white cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCloseAndReset}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 shadow-md shadow-indigo-200 transition-all cursor-pointer"
              >
                {isLostReport ? 'Notify Owner' : 'Confirm Claim'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
