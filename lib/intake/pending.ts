export const INTAKE_STORAGE_KEY = "beaver-intake-v1";
export const INTAKE_PENDING_KEY = "beaver-intake-pending";
export const SELECTED_PACKAGE_KEY = "beaver-selected-package";

export type SelectedPackage = "semester" | "annual";

export function isSelectedPackage(
  value: string | null | undefined
): value is SelectedPackage {
  return value === "semester" || value === "annual";
}

export function readSelectedPackage(): SelectedPackage | null {
  try {
    const saved = localStorage.getItem(SELECTED_PACKAGE_KEY);
    return isSelectedPackage(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function readPendingIntakeFlag(): boolean {
  try {
    return localStorage.getItem(INTAKE_PENDING_KEY) === "1";
  } catch {
    return false;
  }
}

/** Path to land on after email confirmation or login so intake can be saved, then forwarded. */
export function postConfirmPath(pkg?: SelectedPackage | null): string {
  return pkg
    ? `/homeschool/start-here?continue=1&package=${pkg}`
    : "/homeschool/start-here?continue=1";
}

/**
 * After intake answers are saved for a signed-in user, send them to package selection.
 * A chosen package goes straight to checkout (which already routes family_required,
 * intake_required, and already_paid). Otherwise they pick a package on /pricing.
 */
export function packageSelectionPath(pkg?: SelectedPackage | null): string {
  if (pkg) return `/homeschool/checkout?package=${pkg}`;
  return "/pricing";
}
