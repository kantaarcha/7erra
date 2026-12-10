export function normalizeAnswer(raw: string): string {
  let s = raw.trim().toLowerCase();
  // Remove Thai prefixes
  s = s.replace(/^(จังหวัด|เขต|แขวง|อำเภอ|ตำบล|เมืองหลวง|เมืองเอก|จ\.|อ\.|ต\.)\s*/g, '');
  // Remove English prefixes
  s = s.replace(
    /^(province|state|prefecture|khet|khwaeng|amphoe|tambon|district|subdistrict)\s+/gi,
    '',
  );
  s = s.replace(/[\s\-_.,/()]+/g, ' ').trim();
  return s;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n];
}

export interface MatchCandidate {
  id: string;
  nameTh: string;
  nameEn: string;
  aliases: string[];
}

export function findMatchingCandidate<T extends MatchCandidate>(
  input: string,
  candidates: T[],
  strictSpelling = false,
): T | null {
  const norm = normalizeAnswer(input);
  if (!norm || norm.length < 2) return null;
  const compact = norm.replace(/\s+/g, '');

  for (const item of candidates) {
    const thNorm = normalizeAnswer(item.nameTh);
    const enNorm = normalizeAnswer(item.nameEn);
    if (
      norm === thNorm ||
      norm === enNorm ||
      compact === enNorm.replace(/\s+/g, '')
    ) {
      return item;
    }
    if (!strictSpelling) {
      for (const alias of item.aliases) {
        const aNorm = normalizeAnswer(alias);
        if (norm === aNorm || compact === aNorm.replace(/\s+/g, '')) {
          return item;
        }
      }
    }
  }

  if (!strictSpelling && compact.length >= 5) {
    let best: T | null = null;
    let bestDist = 2;
    for (const item of candidates) {
      const targets = [
        normalizeAnswer(item.nameTh).replace(/\s+/g, ''),
        normalizeAnswer(item.nameEn).replace(/\s+/g, ''),
      ];
      for (const target of targets) {
        if (
          Math.abs(target.length - compact.length) <= 1 &&
          target.length >= 5
        ) {
          const d = levenshtein(compact, target);
          if (d === 1 && d < bestDist) {
            bestDist = d;
            best = item;
          }
        }
      }
    }
    if (best) return best;
  }

  return null;
}
