import {
  EXAM_EQUIVALENCY,
  GPA_SCALES,
  RIASEC_QUESTIONS,
} from '../data/eduguideData';
import {
  ExamEqRow,
  EyeshState,
  GpaCourse,
  GpaScale,
  GpaScaleRow,
  GpaSummary,
  Lang,
  RiasecKey,
  University,
} from '../types';

export function computeEyeshState(coreRaw: string, secRaw: string): EyeshState {
  const core = parseInt(coreRaw, 10);
  const sec = parseInt(secRaw, 10);
  const valid =
    Number.isInteger(core) &&
    Number.isInteger(sec) &&
    core >= 200 &&
    core <= 800 &&
    sec >= 200 &&
    sec <= 800;

  return {
    valid,
    core: Number.isNaN(core) ? 0 : core,
    sec: Number.isNaN(sec) ? 0 : sec,
    weighted: valid ? Math.round(core * 0.7 + sec * 0.3) : null,
  };
}

export function getUniCardCategory(u: University): 'intl' | 'joint' | 'private' | 'public' {
  if (u.category === 'intl') return 'intl';
  if (u.type_en === "Joint Int'l") return 'joint';
  if (u.type_en === 'Private') return 'private';
  return 'public';
}

export function computeRiasecScores(answers: (number | null)[]): Record<RiasecKey, number> {
  const scores: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  RIASEC_QUESTIONS.forEach((q, idx) => {
    const ans = answers[idx];
    if (typeof ans === 'number') {
      scores[q.type] += ans;
    }
  });
  return scores;
}

export function getScaleEntryByLetter(letter: string, scale: GpaScale): GpaScaleRow {
  return scale.rows.find((r) => r.letter === letter) || scale.rows[0];
}

export function getScaleEntryByPct(pct: number, scale: GpaScale): GpaScaleRow | null {
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) return null;
  for (let i = 0; i < scale.rows.length; i += 1) {
    if (pct >= scale.rows[i].minPct) return scale.rows[i];
  }
  return scale.rows[scale.rows.length - 1];
}

export function getScaleEntryByGpaValue(gpaVal: number, scale: GpaScale): GpaScaleRow | null {
  if (!Number.isFinite(gpaVal) || gpaVal < 0 || gpaVal > 4) return null;
  let closest = scale.rows[0];
  let minDiff = Math.abs(gpaVal - closest.points);
  for (let i = 1; i < scale.rows.length; i += 1) {
    const diff = Math.abs(gpaVal - scale.rows[i].points);
    if (diff < minDiff) {
      minDiff = diff;
      closest = scale.rows[i];
    }
  }
  return closest;
}

export function evalCourseRow(
  course: GpaCourse,
  scale: GpaScale,
  inputType: 'letter' | 'percent'
) {
  const cr = parseFloat(course.credits);
  const validCredits = Number.isFinite(cr) && cr > 0 && cr <= 30;
  if (inputType === 'percent') {
    const pct = parseFloat(course.percent);
    const entry = getScaleEntryByPct(pct, scale);
    if (!entry) {
      return { valid: false, credits: cr, points: null as number | null, letter: '—', pctApprox: null as number | null };
    }
    return {
      valid: validCredits,
      credits: cr,
      points: entry.points,
      letter: entry.letter,
      pctApprox: pct,
    };
  }
  const entry = scale.rows.find((r) => r.letter === course.letter) || null;
  if (!entry) {
    return { valid: false, credits: cr, points: null as number | null, letter: '—', pctApprox: null as number | null };
  }
  return {
    valid: validCredits,
    credits: cr,
    points: entry.points,
    letter: entry.letter,
    pctApprox: Math.round((entry.minPct + entry.maxPct) / 2),
  };
}

export function computeGpaSummary(
  courses: GpaCourse[],
  scaleId: 'mn_uni' | 'intl',
  inputType: 'letter' | 'percent',
  prevGpa: string,
  prevCredits: string
): GpaSummary {
  const scale = GPA_SCALES[scaleId] || GPA_SCALES.mn_uni;
  let semesterCredits = 0;
  let semesterQualityPoints = 0;
  let weightedPctSum = 0;
  let validCourseCount = 0;

  courses.forEach((c) => {
    const res = evalCourseRow(c, scale, inputType);
    if (res.valid && res.points !== null && res.pctApprox !== null) {
      semesterCredits += res.credits;
      semesterQualityPoints += res.credits * res.points;
      weightedPctSum += res.credits * res.pctApprox;
      validCourseCount += 1;
    }
  });

  const semesterGpa = semesterCredits > 0 ? semesterQualityPoints / semesterCredits : null;
  const avgPctApprox = semesterCredits > 0 ? weightedPctSum / semesterCredits : null;

  const prevG = parseFloat(prevGpa);
  const prevC = parseFloat(prevCredits);
  const hasPrev =
    prevGpa.trim() !== '' &&
    prevCredits.trim() !== '' &&
    Number.isFinite(prevG) &&
    prevG >= 0 &&
    prevG <= 4 &&
    Number.isFinite(prevC) &&
    prevC > 0;

  let cumulativeCredits = semesterCredits;
  let cumulativeGpa = semesterGpa;
  if (hasPrev) {
    cumulativeCredits = semesterCredits + prevC;
    const totalPts = semesterQualityPoints + prevG * prevC;
    cumulativeGpa = cumulativeCredits > 0 ? totalPts / cumulativeCredits : null;
  }

  return {
    semesterCredits,
    semesterGpa,
    avgPctApprox,
    validCourseCount,
    hasPrev,
    cumulativeCredits,
    cumulativeGpa,
    effectiveGpa: hasPrev ? cumulativeGpa : semesterGpa,
  };
}

export function createSampleCourses(lang: Lang): GpaCourse[] {
  const isMn = lang === 'mn';
  return [
    { id: 'c1', name: isMn ? 'Математик' : 'Calculus / Mathematics', credits: '3', letter: 'A', percent: '96' },
    { id: 'c2', name: isMn ? 'Англи хэл' : 'Academic English', credits: '3', letter: 'A-', percent: '92' },
    { id: 'c3', name: isMn ? 'Програмчлал / МТ' : 'Computer Science', credits: '3', letter: 'B', percent: '87' },
    { id: 'c4', name: isMn ? 'Физик / Шинжлэх ухаан' : 'Physics / Science', credits: '3', letter: 'A', percent: '95' },
  ];
}

export function findIeltsRow(score: number): ExamEqRow | null {
  const rows = EXAM_EQUIVALENCY.ielts;
  if (!Number.isFinite(score) || score < 0 || score > 9) return null;
  const rounded = Math.round(score * 2) / 2;
  for (let i = 0; i < rows.length; i += 1) {
    if (rounded >= rows[i].min && rounded <= rows[i].max) return rows[i];
  }
  return rows[rows.length - 1];
}

export function findSatRow(score: number): ExamEqRow | null {
  const rows = EXAM_EQUIVALENCY.satSection;
  if (!Number.isFinite(score) || score < 200 || score > 800) return null;
  const rounded = Math.round(score);
  for (let i = 0; i < rows.length; i += 1) {
    if (rounded >= rows[i].min && rounded <= rows[i].max) return rows[i];
  }
  return rows[rows.length - 1];
}

export function interpolateSatScore(score: number, row: ExamEqRow | null): number {
  if (!row || !row.qualified) return 0;
  const spanIn = Math.max(1, row.max - row.min);
  const ratio = (score - row.min) / spanIn;
  return Math.round(row.eyeshMin + ratio * (row.eyeshMax - row.eyeshMin));
}

export function safeStorageGet(key: string, fallback: string): string {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

export function safeStorageSet(key: string, val: string): void {
  try {
    localStorage.setItem(key, val);
  } catch {
    // Ignore storage errors
  }
}
