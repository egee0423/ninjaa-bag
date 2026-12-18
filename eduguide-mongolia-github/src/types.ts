export type Lang = 'mn' | 'en';

export type MainTab =
  | 'start'
  | 'home'
  | 'quiz'
  | 'guides'
  | 'universities'
  | 'majors'
  | 'gpa'
  | 'equivalency';

export type RiasecKey = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export interface RiasecQuestion {
  type: RiasecKey;
  mn: string;
  en: string;
}

export interface RiasecProfile {
  short_mn: string;
  short_en: string;
  code_mn: string;
  code_en: string;
  majors_mn: string;
  majors_en: string;
  eyesh_mn: string;
  eyesh_en: string;
  unis: string;
}

export interface GuideStep {
  time: string;
  t: string;
  d: string;
}

export interface ScholarshipGuide {
  id: string;
  category: 'domestic' | 'intl';
  countryCode: string;
  tab_mn: string;
  tab_en: string;
  badge_mn: string;
  badge_en: string;
  title_mn: string;
  title_en: string;
  url: string;
  url_mn: string;
  url_en: string;
  summary: {
    who_mn: string;
    who_en: string;
    covers_mn: string;
    covers_en: string;
    when_mn: string;
    when_en: string;
    lang_mn: string;
    lang_en: string;
  };
  steps_mn: GuideStep[];
  steps_en: GuideStep[];
  docs_mn: string[];
  docs_en: string[];
  tip_mn: string;
  tip_en: string;
}

export interface University {
  id: string;
  short_mn: string;
  short_en: string;
  category: 'domestic' | 'intl';
  type_mn: string;
  type_en: string;
  name_mn: string;
  name_en: string;
  loc_mn: string;
  loc_en: string;
  threshold: number;
  tuition_mn: string;
  tuition_en: string;
  prog_mn: string;
  prog_en: string;
  url: string;
}

export interface MajorProgram {
  id: string;
  name_mn: string;
  name_en: string;
  core_mn: string;
  core_en: string;
  sec_mn: string;
  sec_en: string;
  sal: string;
  unis_mn: string;
  unis_en: string;
}

export interface GpaScaleRow {
  letter: string;
  minPct: number;
  maxPct: number;
  points: number;
}

export interface GpaScale {
  id: 'mn_uni' | 'intl';
  name_mn: string;
  name_en: string;
  rows: GpaScaleRow[];
}

export interface GpaCourse {
  id: string;
  name: string;
  credits: string;
  letter: string;
  percent: string;
}

export interface ExamEqRow {
  min: number;
  max: number;
  label: string;
  grade: string;
  pct: string;
  eyeshMin: number;
  eyeshMax: number;
  eyeshMid: number;
  qualified: boolean;
  note_mn: string;
  note_en: string;
}

export interface EyeshState {
  valid: boolean;
  core: number;
  sec: number;
  weighted: number | null;
}

export interface GpaSummary {
  semesterCredits: number;
  semesterGpa: number | null;
  avgPctApprox: number | null;
  validCourseCount: number;
  hasPrev: boolean;
  cumulativeCredits: number;
  cumulativeGpa: number | null;
  effectiveGpa: number | null;
}
