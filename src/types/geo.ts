export type Language = 'th' | 'en';
export type AnswerLanguage = 'th' | 'en' | 'both';
export type AppTheme = 'dark' | 'light';
export type StudyMode = 'explore' | 'locate' | 'recall';
export type MapScope = 'districts' | 'subdistricts';
export type DistrictFilter = 'all' | 'inner' | 'outer';
export type ProvinceCode = '10' | '11';

export interface LocalizedText {
  th: string;
  en: string;
}

export interface GeoPolygonGeometry {
  type: 'Polygon' | 'MultiPolygon';
  coordinates: number[][][] | number[][][][];
}

export interface DistrictItem {
  id: string;
  code: string;
  countryCode: string;
  adminLevel: number;
  parentId: string;
  typeLabel: LocalizedText;
  name: LocalizedText;
  aliases: string[];
  centroid: [number, number];
  areaSqKm: number;
  isInnerCore: boolean;
  subdistrictCount: number;
  geometry: GeoPolygonGeometry;
}

export interface SubdistrictItem {
  id: string;
  code: string;
  countryCode: string;
  adminLevel: number;
  districtCode: string;
  typeLabel: LocalizedText;
  name: LocalizedText;
  aliases: string[];
  postalCodes: string[];
  shapeId: string;
  sharedWith: string[];
}

export interface SubdistrictShape {
  shapeId: string;
  districtCode: string;
  codes: string[];
  isShared: boolean;
  centroid: [number, number];
  areaSqKm: number;
  geometry: GeoPolygonGeometry;
}

export interface ProvinceDataset {
  meta: {
    countryCode: string;
    provinceCode: string;
    name: LocalizedText;
    districtType: LocalizedText;
    subdistrictType: LocalizedText;
    version: string;
    districtCount: number;
    subdistrictCount: number;
    subdistrictShapeCount: number;
    attribution: string;
  };
  districts: DistrictItem[];
  subdistricts: SubdistrictItem[];
  subdistrictShapes: SubdistrictShape[];
  river: {
    name: LocalizedText;
    coordinates: [number, number][];
  };
}

export interface ModeProgressRecord {
  explored: string[];
  locateDone: string[];
  recallDone: string[];
}

export type SeparateProgressMap = Record<ProvinceCode, {
  districts: ModeProgressRecord;
  subdistricts: ModeProgressRecord;
}>;
