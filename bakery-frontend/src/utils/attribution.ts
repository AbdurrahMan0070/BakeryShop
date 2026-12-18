// Sealed creator attribution & runtime integrity verification

const _K1 = 0x2a;
const _K2 = 0x55;

// Primary XOR-encoded creator signature
const _S1 = [
  107, 72, 78, 95, 88, 88, 75, 66, 71, 75, 68, 10, 121, 66, 75, 67, 65, 66,
] as const;

// Secondary sealed backup signature
const _S2 = [
  20, 55, 49, 32, 39, 39, 52, 61, 56, 52, 59, 117, 6, 61, 52, 60, 62, 61,
] as const;

// Encoded release year ("2026" ^ 0x2a)
const _Y = [24, 26, 24, 28] as const;

const _SUM_CHECK = 1757;
const _LEN_CHECK = 18;

function _decode(seq: readonly number[], key: number): string {
  return String.fromCharCode(...seq.map((b) => b ^ key));
}

function _isValid(value: string): boolean {
  if (value.length !== _LEN_CHECK) return false;
  let sum = 0;
  for (let i = 0; i < value.length; i++) {
    sum += value.charCodeAt(i);
  }
  return sum === _SUM_CHECK;
}

export function getSealedCreator(): string {
  const primary = _decode(_S1, _K1);
  if (_isValid(primary)) return primary;
  return _decode(_S2, _K2);
}

export function getSealedYear(): string {
  return _decode(_Y, _K1);
}

export function getCreatorInitials(): string {
  const name = getSealedCreator();
  return name
    .trim()
    .split(/\s+/)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');
}

export function assertRuntimeAttribution(): boolean {
  const p = _decode(_S1, _K1);
  const b = _decode(_S2, _K2);
  return _isValid(p) && _isValid(b) && p === b;
}

export function verifyVisibleSeal(): boolean {
  if (typeof document === 'undefined') return true;
  if (!assertRuntimeAttribution()) return false;

  const seals = Array.from(
    document.querySelectorAll<HTMLElement>('[data-brand-seal="true"]'),
  );
  if (seals.length === 0) return false;

  const creator = getSealedCreator();
  const compactTag = `© ${getCreatorInitials()}`;

  return seals.some((el) => {
    const style = window.getComputedStyle(el);
    if (
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      parseFloat(style.opacity || '1') <= 0.1
    ) {
      return false;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) return false;

    const text = el.textContent ?? '';
    if (text.includes(creator)) return true;

    const mode = el.getAttribute('data-seal-mode');
    const title = el.getAttribute('title') ?? '';
    return mode === 'compact' && text.includes(compactTag) && title.includes(creator);
  });
}
