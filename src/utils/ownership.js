export const ALLOWED_COLLEGE_DOMAIN = '@abes.ac.in';

/**
 * Validates that an email belongs to the official @abes.ac.in college domain.
 */
export function isAllowedCollegeEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const clean = email.trim().toLowerCase();
  const atIndex = clean.indexOf('@');
  if (atIndex <= 0) return false;
  return clean.endsWith(ALLOWED_COLLEGE_DOMAIN) && clean.length > ALLOWED_COLLEGE_DOMAIN.length;
}

/**
 * Determines whether the currently logged-in user profile is the original reporter
 * of the given lost/found item.
 */
export function isItemReporter(item, currentProfile) {
  if (!item || !currentProfile) return false;

  const profileEmail = currentProfile.email?.trim().toLowerCase();
  const itemProfileEmail = item.finderProfile?.email?.trim().toLowerCase();
  const itemContactEmail = item.contactEmail?.trim().toLowerCase();

  if (profileEmail && (profileEmail === itemProfileEmail || profileEmail === itemContactEmail)) {
    return true;
  }

  if (currentProfile.id && item.finderProfile?.id && currentProfile.id === item.finderProfile.id) {
    return true;
  }

  if (!itemProfileEmail && !itemContactEmail && !item.finderProfile?.id) {
    const profileRoll = currentProfile.rollNumber?.trim().toUpperCase();
    const itemRoll = item.rollNumber?.trim().toUpperCase();
    if (profileRoll && itemRoll) {
      return profileRoll === itemRoll;
    }
  }

  return false;
}

/**
 * Determines whether the currently logged-in user submitted the given claim.
 */
export function isClaimOwner(claim, currentProfile) {
  if (!claim || !currentProfile) return false;

  const profileEmail = currentProfile.email?.trim().toLowerCase();
  const claimEmail = claim.claimantEmail?.trim().toLowerCase();
  if (profileEmail && claimEmail) {
    return profileEmail === claimEmail;
  }

  if (currentProfile.id && claim.claimantProfileId) {
    return currentProfile.id === claim.claimantProfileId;
  }

  const profileRoll = currentProfile.rollNumber?.trim().toUpperCase();
  const claimRoll = claim.claimantRollNo?.trim().toUpperCase();
  if (profileRoll && claimRoll) {
    return profileRoll === claimRoll;
  }

  return false;
}
