export type MaterialId = 'bois' | 'pvc' | 'aluminium' | 'cuivre';

export type CylinderSizeId = 'petit' | 'moyen' | 'grand';

export interface MaterialMeta {
  id: MaterialId;
  label: string;
  density: number; // g/cm^3
  floatsInWater: boolean;
  colorHex: string;
  markerShape: 'circle' | 'square' | 'triangle' | 'diamond';
  description: string;
}

export interface SizeMeta {
  id: CylinderSizeId;
  label: string;
  shortCode: 'S' | 'M' | 'L';
  volumeCm3: number;
  diameterCm: number;
  heightCm: number;
}

export interface CylinderSpecimen {
  id: string;
  materialId: MaterialId;
  sizeId: CylinderSizeId;
  massG: number;
  volumeCm3: number;
  diameterCm: number;
  heightCm: number;
  densityGcm3: number;
  floatsInWater: boolean;
}
