/**
 * Determines whether the currently logged-in user profile is the original reporter
 * of the given lost/found item.
 */
export function isItemReporter(item, currentProfile) {
  if (!item || !currentProfile) return false;

  const profileEmail = currentProfile.email?.trim().toLowerCase();
  const itemProfileEmail = item.finderProfile?.email?.trim().toLowerCase();
  const itemContactEmail = item.contactEmail?.trim().toLowerCase();

  if (profileEmail && (itemProfileEmail || itemContactEmail)) {
    return profileEmail === itemProfileEmail || profileEmail === itemContactEmail;
  }

  if (currentProfile.id && item.finderProfile?.id) {
    return currentProfile.id === item.finderProfile.id;
  }

  const profileRoll = currentProfile.rollNumber?.trim().toUpperCase();
  const itemRoll = item.rollNumber?.trim().toUpperCase();
  if (profileRoll && itemRoll) {
    return profileRoll === itemRoll;
  }

  return false;
}
