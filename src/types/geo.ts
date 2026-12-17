export type CountryCode =
  | 'WORLD'
  | 'TH'
  | 'LA'
  | 'MM'
  | 'KH'
  | 'MY'
  | 'ID'
  | 'VN'
  | 'PH'
  | 'CN'
  | 'JP'
  | 'TW'
  | 'IN'
  | 'KR'
  | 'SA'
  | 'GB'
  | 'FR'
  | 'DE'
  | 'IT'
  | 'ES'
  | 'PL'
  | 'RU'
  | 'EG'
  | 'DZ'
  | 'NG'
  | 'SN'
  | 'ET'
  | 'TZ'
  | 'ZM'
  | 'ZA'
  | 'US'
  | 'CA'
  | 'MX'
  | 'BR'
  | 'AR'
  | 'CL'
  | 'AU';
export type Language = 'th' | 'en';
export type AnswerLanguage = 'th' | 'en' | 'both';
export type AppTheme = 'dark' | 'light';
export type StudyMode = 'explore' | 'locate' | 'recall';
export type MapScope = 'provinces' | 'districts' | 'subdistricts' | 'capitals';
export type RegionFilter = 'all' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';
export type WorldProjection = 'globe' | 'flat';
export type WorldZoneFilter =
  | 'all'
  | 'Asia'
  | 'Europe'
  | 'North America'
  | 'South America'
  | 'Africa'
  | 'Oceania';

export interface LocalizedText {
  th: string;
  en: string;
}

export interface GeoPolygonGeometry {
  type: 'Polygon' | 'MultiPolygon';
  coordinates: number[][][] | number[][][][];
}

export interface WorldCountryCapital {
  th: string;
  en: string;
  lonLat: [number, number];
  aliases: string[];
}

export interface WorldCountryItem {
  id: string;
  code: string;
  playableCode: Exclude<CountryCode, 'WORLD'> | null;
  name: LocalizedText;
  continent: LocalizedText;
  centroid: [number, number];
  bbox: [number, number, number, number];
  areaSqKm: number;
  capital?: WorldCountryCapital;
  geometry: GeoPolygonGeometry;
}

export interface WorldDataset {
  meta: {
    version: string;
    totalCount: number;
    playableCount: number;
    comingSoonCount: number;
    attribution: string;
  };
  countries: WorldCountryItem[];
  extraTerritories?: WorldCountryItem[];
}

export interface RegionInfo {
  code: string;
  name: LocalizedText;
  provinceCodes: string[];
}

export interface CityItem {
  id: string;
  countryCode: CountryCode;
  parentCode: string;
  regionCode?: string;
  name: LocalizedText;
  lonLat: [number, number];
  isCapital?: boolean;
  aliases?: string[];
}

export interface ProvinceItem {
  id: string;
  code: string;
  countryCode: string;
  adminLevel: number;
  regionCode: string;
  regionName: LocalizedText;
  typeLabel: LocalizedText;
  districtType: LocalizedText;
  subdistrictType: LocalizedText;
  name: LocalizedText;
  motto?: string | LocalizedText;
  isSpecialAdmin?: boolean;
  aliases: string[];
  centroid: [number, number];
  areaSqKm: number;
  districtCount: number;
  subdistrictCount: number;
  geometry: GeoPolygonGeometry;
}

export interface ThailandProvincesDataset {
  meta: {
    countryCode: string;
    name: LocalizedText;
    version: string;
    provinceCount: number;
    regionCount: number;
    attribution: string;
  };
  regions: RegionInfo[];
  provinces: ProvinceItem[];
  cities: CityItem[];
}

export interface LaosDataset {
  meta: {
    countryCode: string;
    name: LocalizedText;
    version: string;
    provinceCount: number;
    districtCount: number;
    attribution: string;
  };
  regions: RegionInfo[];
  provinces: ProvinceItem[];
  districts: DistrictItem[];
  cities: CityItem[];
}

export interface CountryAdm1Dataset {
  meta: {
    countryCode: CountryCode;
    name: LocalizedText;
    version: string;
    provinceCount: number;
    regionCount: number;
    attribution: string;
  };
  regions: RegionInfo[];
  provinces: ProvinceItem[];
  cities: CityItem[];
}

export interface DistrictItem {
  id: string;
  code: string;
  countryCode: string;
  adminLevel: number;
  parentId: string;
  regionCode?: string;
  provinceName?: LocalizedText;
  typeLabel: LocalizedText;
  name: LocalizedText;
  aliases: string[];
  centroid: [number, number];
  areaSqKm: number;
  subdistrictCount: number;
  geometry: GeoPolygonGeometry;
}

export interface AllDistrictsDataset {
  meta: {
    countryCode: string;
    name: LocalizedText;
    provinceCount: number;
    districtCount: number;
  };
  districts: DistrictItem[];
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
}

export interface SubdistrictShape {
  shapeId: string;
  districtCode: string;
  codes: string[];
  centroid: [number, number];
  areaSqKm: number;
  geometry: GeoPolygonGeometry;
}

export interface AllSubdistrictItem extends SubdistrictItem {
  provinceCode: string;
  regionCode: string;
  provinceName: LocalizedText;
  districtName: LocalizedText;
}

export interface AllSubdistrictShape extends SubdistrictShape {
  provinceCode: string;
  regionCode: string;
}

export interface AllSubdistrictsDataset {
  meta: {
    countryCode: string;
    name: LocalizedText;
    provinceCount: number;
    subdistrictCount: number;
    shapeCount: number;
  };
  subdistricts: AllSubdistrictItem[];
  shapes: AllSubdistrictShape[];
}

export interface ProvinceDataset {
  meta: {
    countryCode: string;
    provinceCode: string;
    regionCode: string;
    regionName: LocalizedText;
    name: LocalizedText;
    motto?: string | LocalizedText;
    isSpecialAdmin?: boolean;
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
}

export interface ModeProgressRecord {
  locateDone: string[];
  recallDone: string[];
}

export type ScopeProgressKey = string;
export type SeparateProgressMap = Record<ScopeProgressKey, ModeProgressRecord>;
