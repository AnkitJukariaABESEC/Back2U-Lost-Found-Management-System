import { useState } from 'react';
import { 
  X, 
  MapPin, 
  Calendar, 
  User, 
  GraduationCap, 
  Hash, 
  Phone, 
  Mail, 
  Building2, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Check, 
  XCircle,
  IdCard,
  EyeOff,
  KeyRound,
  HelpCircle,
  AlertCircle,
  Gift,
  Trash2
} from 'lucide-react';
import { CATEGORIES } from '../lib/constants.js';
import { isItemReporter, isClaimOwner } from '../utils/ownership.js';

export const ItemDetailsModal = ({
  item,
  claims,
  currentProfile,
  isOpen,
  onClose,
  onClaimItem,
  onIssueHandoverPin,
  onApproveClaim,
  onRejectClaim,
  onMarkReturned,
  onDeleteLostItem,
  onViewProfile,
}) => {
  const [pinInputs, setPinInputs] = useState({});
  const [pinErrors, setPinErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!isOpen || !item) return null;

  const isFound = item.reportType === 'FOUND';
  const isReporter = isItemReporter(item, currentProfile);
  const shouldBlur = Boolean(item.blurPhoto && !isReporter);

  const categoryMeta = CATEGORIES.find((c) => c.id === item.category) || {
    label: item.category,
    color: 'text-slate-700',
    bgLight: 'bg-slate-50 border-slate-200',
  };

  const itemClaims = claims.filter((c) => c.itemId === item.id);
  const myActiveClaim = itemClaims.find(
    (c) => c.status !== 'REJECTED' && isClaimOwner(c, currentProfile)
  );

  const handleVerifyPinSubmit = (claim) => {
    const entered = (pinInputs[claim.id] || '').trim();
    if (!entered || entered !== String(claim.handoverPin)) {
      setPinErrors((prev) => ({
        ...prev,
        [claim.id]: 'Incorrect 4-digit Handover PIN. Ask the claimant for the PIN displayed on their screen.',
      }));
      return;
    }
    setPinErrors((prev) => ({ ...prev, [claim.id]: '' }));
    onApproveClaim(claim.id);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
              item.reportType === 'FOUND' ? 'bg-indigo-600 text-white' : 'bg-amber-600 text-white'
            }`}>
              {item.reportType === 'FOUND' ? 'Found Belonging' : 'Lost Item Query'}
            </span>
            <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${categoryMeta.bgLight} ${categoryMeta.color}`}>
              {categoryMeta.label}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Main Showcase Image */}
          {item.imageUrl && (
            <div className="relative w-full h-64 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-xs">
              <img
                src={item.imageUrl}
                alt={item.title}
                className={`w-full h-full object-cover ${shouldBlur ? 'blur-lg scale-110' : ''}`}
              />
              {shouldBlur && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/35 text-white p-4 text-center">
                  <EyeOff className="w-8 h-8 mb-1.5 text-white/90" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Photo Blurred for Security
                  </span>
                  <span className="text-[11px] text-white/85 mt-0.5 max-w-xs">
                    High-resolution details are hidden to prevent fake claims. Only the real owner can pass the secret verification question.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Title & Description */}
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {item.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {item.description}
            </p>
          </div>

          {/* Reward Offered Banner (LOST items with reward) */}
          {!isFound && item.reward && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0">
                <Gift className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h4 className="font-bold text-amber-950">Finder Reward Offered: {item.reward}</h4>
                <p className="text-xs text-amber-800 mt-0.5">
                  The owner has offered this thank-you reward if you find and help return this item.
                </p>
              </div>
            </div>
          )}

          {/* Reporter's Private Security Question & Expected Answer Note */}
          {isReporter && item.securityQuestion && (
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-1">
              <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-emerald-700" />
                <span>Your Secret Verification Question (Private Summary)</span>
              </div>
              <p className="text-emerald-950 font-medium">Q: {item.securityQuestion}</p>
              {item.securityExpectedAnswer && (
                <p className="text-emerald-800">
                  <strong>Your Expected Answer Note:</strong> {item.securityExpectedAnswer}
                </p>
              )}
            </div>
          )}

          {/* Location & Date grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm">
            <div className="flex items-center gap-2 text-slate-700">
              <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
              <div>
                <span className="text-[11px] text-slate-400 block">
                  {isFound ? 'Found Location' : 'Last Seen Location'}
                </span>
                <span className="font-semibold text-slate-900">{item.location}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
              <div>
                <span className="text-[11px] text-slate-400 block">Date Reported</span>
                <span className="font-semibold text-slate-900">{item.date}</span>
              </div>
            </div>
          </div>

          {/* Official Security Desk Location */}
          {item.officeHandoverLocation && (
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs sm:text-sm text-blue-900 flex items-start gap-3">
              <Building2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold">Deposited at Campus Office</h4>
                <p className="mt-0.5 text-blue-700">
                  This item was securely submitted to: <strong>{item.officeHandoverLocation}</strong>.
                  You can collect it directly during official campus hours with your Student ID card.
                </p>
              </div>
            </div>
          )}

          {/* Reporter Details (Finder / Seeker) */}
          <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900 mb-3 flex items-center justify-between">
              <span>{item.reportType === 'FOUND' ? 'Finder Information' : 'Poster Information'}</span>
              <span className="text-[11px] font-normal text-indigo-700">Verified Campus Member</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-slate-800">
                <User className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Name: <strong>{item.finderOrSeekerName}</strong></span>
              </div>

              <div className="flex items-center gap-2 text-slate-800 font-mono">
                <Hash className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Roll No: <strong>{item.rollNumber}</strong></span>
              </div>

              <div className="col-span-1 sm:col-span-2 flex items-center gap-2 text-slate-800">
                <GraduationCap className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Class / Department: <strong>{item.classDepartment}</strong></span>
              </div>

              {item.contactPhone && (
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Phone: <a href={`tel:${item.contactPhone}`} className="text-indigo-600 hover:underline">{item.contactPhone}</a></span>
                </div>
              )}

              {item.contactEmail && (
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Email: <a href={`mailto:${item.contactEmail}`} className="text-indigo-600 hover:underline">{item.contactEmail}</a></span>
                </div>
              )}
            </div>

            {/* View Full Campus ID Button */}
            <button
              type="button"
              onClick={() => onViewProfile(item.finderProfile || item, item.title)}
              className="mt-3.5 w-full py-2.5 px-3 rounded-xl bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 font-semibold text-xs flex items-center justify-center gap-2 shadow-2xs transition-colors cursor-pointer"
            >
              <IdCard className="w-4 h-4 text-indigo-600" />
              <span>
                {isFound
                  ? "View Finder's Verified Campus Profile & Direct Contact"
                  : "View Owner's Verified Campus Profile & Direct Contact"}
              </span>
            </button>
          </div>

          {/* Active Claims & Verification Section */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                {isFound ? 'Claims & Handshake Log' : 'Finder Leads & Handover Log'} ({itemClaims.length})
              </span>
              <span className="text-[11px] text-slate-500">Confidential Verification</span>
            </h4>

            {itemClaims.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                {isFound
                  ? 'No active claims have been filed for this item yet.'
                  : 'No one has reported finding this lost item yet.'}
              </p>
            ) : (
              <div className="space-y-3">
                {itemClaims.map((claim) => {
                  const isClaimantOwner = isClaimOwner(claim, currentProfile);
                  const canViewProof = isReporter || isClaimantOwner;

                  return (
                    <div
                      key={claim.id}
                      className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-xs space-y-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-semibold text-slate-900">
                          {claim.claimantName} ({claim.claimantRollNo})
                          {claim.claimantEmail && (
                            <span className="block text-[11px] font-normal text-slate-500">
                              {claim.claimantEmail}
                            </span>
                          )}
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          claim.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : claim.status === 'PIN_ISSUED'
                            ? 'bg-indigo-100 text-indigo-800'
                            : claim.status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {claim.status === 'PIN_ISSUED' ? 'PIN ISSUED' : claim.status}
                        </span>
                      </div>

                      <div className="text-slate-600">
                        <strong>Class:</strong> {claim.claimantClass} | <strong>Contact:</strong> {claim.claimantContact}
                      </div>

                      {/* Confidential Answer & Proof Details */}
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 space-y-1.5">
                        {canViewProof ? (
                          <>
                            {claim.securityAnswer && (
                              <div>
                                <strong className="text-indigo-900">Answer to Security Question:</strong>{' '}
                                <span className="font-semibold text-indigo-950">{claim.securityAnswer}</span>
                              </div>
                            )}
                            <div>
                              <strong>Submitted Proof:</strong> {claim.proofDetails}
                            </div>
                            {claim.proofImageUrl && (
                              <div className="pt-1">
                                <span className="block text-[11px] font-semibold text-slate-500 mb-1">
                                  Attached Proof Photo:
                                </span>
                                <img
                                  src={claim.proofImageUrl}
                                  alt="Claimant proof"
                                  className="w-36 h-36 rounded-xl object-cover border border-slate-200"
                                />
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-slate-500 italic">
                            Confidential proof & verification answer — visible only to the item reporter.
                          </div>
                        )}
                      </div>

                      {/* Claimant's Handover PIN Banner (ONLY visible to approved claimant) */}
                      {isClaimantOwner && claim.status === 'PIN_ISSUED' && claim.handoverPin && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                          <div className="text-emerald-900">
                            <div className="font-bold flex items-center gap-1.5">
                              <KeyRound className="w-4 h-4 text-emerald-700" />
                              <span>Your Claim Was Approved!</span>
                            </div>
                            <p className="text-[11px] text-emerald-700 mt-0.5">
                              Share this 4-digit PIN with {item.finderOrSeekerName} only when collecting your item in person.
                            </p>
                          </div>
                          <div className="px-3.5 py-2 rounded-xl bg-white border-2 border-emerald-400 text-emerald-900 font-mono text-lg font-black tracking-widest shrink-0">
                            {claim.handoverPin}
                          </div>
                        </div>
                      )}

                      {/* Verification Actions for Reporter (Step 1: Approve & Generate PIN, or Reject) */}
                      {isReporter && claim.status === 'PENDING' && (
                        <div className="pt-1 flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => onIssueHandoverPin(claim.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-xs cursor-pointer"
                            title="Approves the claim and sends a 4-digit Handover PIN to the claimant for safe meetup verification"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve Claim &amp; Generate Handover PIN</span>
                          </button>
                          <button
                            onClick={() => onRejectClaim(claim.id)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition-colors cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject Claim</span>
                          </button>
                        </div>
                      )}

                      {/* Handover PIN Verification for Reporter (Step 2: Enter claimant's 4-digit PIN to complete return) */}
                      {isReporter && claim.status === 'PIN_ISSUED' && (
                        <div className="p-3 rounded-xl bg-indigo-50/80 border border-indigo-200 space-y-2">
                          <div className="font-bold text-indigo-950 flex items-center gap-1.5">
                            <KeyRound className="w-4 h-4 text-indigo-600" />
                            <span>Meetup Handover Verification</span>
                          </div>
                          <p className="text-[11px] text-indigo-700">
                            Ask {claim.claimantName} for the 4-digit Handover PIN shown on their Back2U screen to confirm physical handover and close this listing.
                          </p>
                          {pinErrors[claim.id] && (
                            <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px] flex items-center gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>{pinErrors[claim.id]}</span>
                            </div>
                          )}
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={4}
                              value={pinInputs[claim.id] || ''}
                              onChange={(e) =>
                                setPinInputs((prev) => ({
                                  ...prev,
                                  [claim.id]: e.target.value.replace(/\D/g, ''),
                                }))
                              }
                              placeholder="4-digit PIN"
                              className="w-32 px-3 py-2 rounded-lg border border-indigo-300 bg-white font-mono text-sm font-bold tracking-widest text-center focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                            />
                            <button
                              type="button"
                              onClick={() => handleVerifyPinSubmit(claim)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Verify PIN &amp; Complete Return</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {item.status === 'RETURNED' ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Case Resolved
              </span>
            ) : isReporter ? (
              <>
                <button
                  onClick={() => onMarkReturned(item.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 border border-slate-200 transition-colors cursor-pointer"
                  title="Mark as returned directly (e.g. via Security Desk)"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Mark as Returned</span>
                </button>

                {!isFound && onDeleteLostItem && (
                  confirmDelete ? (
                    <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">
                      <span className="text-xs font-bold text-rose-800">Delete lost report?</span>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDelete(false);
                          onDeleteLostItem(item.id);
                        }}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer"
                      >
                        Yes, Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-2 py-1 rounded-lg text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:text-white hover:bg-rose-600 border border-rose-200 bg-rose-50/70 transition-colors cursor-pointer"
                      title="Voluntarily delete your lost item report"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Report</span>
                    </button>
                  )
                )}
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setConfirmDelete(false);
                onClose();
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Close
            </button>
            {!isReporter && !myActiveClaim && item.status !== 'RETURNED' && (
              <button
                onClick={() => {
                  onClose();
                  onClaimItem(item);
                }}
                className={`inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white shadow-md transition-all active:scale-95 cursor-pointer ${
                  isFound
                    ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'
                    : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200'
                }`}
              >
                {isFound ? <Clock className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                <span>{isFound ? 'Claim This Item' : 'I Found This Item'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
