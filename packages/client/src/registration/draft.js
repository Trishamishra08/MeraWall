/** The text part of the form survives a closed app. Photos cannot be stored, so they are picked again. */
const key = (ownerId) => `merawall.owner.draft.${ownerId}`;

/** crypto.randomUUID needs HTTPS; this also works on a phone over the local network. */
function newRef() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

export function loadDraft(owner, preset = {}) {
  const blank = {
    clientRef: newRef(), ownerName: owner.name, whatsapp: owner.whatsapp, address: '', city: owner.city, district: '', state: '', pincode: '',
    wallType: '', adMedium: '', ownership: '', facing: '', lengthFt: '', heightFt: '', areaSqFt: '', rentAmount: '', rentPeriod: 'MONTHLY',
    lat: '', lng: '',
  };
  try {
    return { ...blank, ...JSON.parse(localStorage.getItem(key(owner.id))), ...preset };
  } catch {
    return { ...blank, ...preset };
  }
}

export const saveDraft = (ownerId, form) => localStorage.setItem(key(ownerId), JSON.stringify(form));
export const clearDraft = (ownerId) => localStorage.removeItem(key(ownerId));
