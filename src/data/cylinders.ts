import type {
  CylinderSizeId,
  CylinderSpecimen,
  MaterialId,
  MaterialMeta,
  SizeMeta,
} from '../types/lab';

export const MATERIALS: Record<MaterialId, MaterialMeta> = {
  bois: {
    id: 'bois',
    label: 'Bois',
    density: 0.65,
    floatsInWater: true,
    colorHex: '#B45309',
    markerShape: 'circle',
    description: 'Chêne sec (flotte sur l’eau)',
  },
  pvc: {
    id: 'pvc',
    label: 'PVC',
    density: 1.40,
    floatsInWater: false,
    colorHex: '#475569',
    markerShape: 'square',
    description: 'Polychlorure de vinyle rigide',
  },
  aluminium: {
    id: 'aluminium',
    label: 'Aluminium',
    density: 2.70,
    floatsInWater: false,
    colorHex: '#0284C7',
    markerShape: 'triangle',
    description: 'Métal léger gris argenté',
  },
  cuivre: {
    id: 'cuivre',
    label: 'Cuivre',
    density: 8.96,
    floatsInWater: false,
    colorHex: '#C2410C',
    markerShape: 'diamond',
    description: 'Métal dense rouge-orangé',
  },
};

export const MATERIAL_ORDER: MaterialId[] = ['bois', 'pvc', 'aluminium', 'cuivre'];

export const CYLINDER_SIZES: Record<CylinderSizeId, SizeMeta> = {
  petit: {
    id: 'petit',
    label: 'Petit',
    shortCode: 'S',
    volumeCm3: 10.0,
    diameterCm: 2.0,
    heightCm: 3.18,
  },
  moyen: {
    id: 'moyen',
    label: 'Moyen',
    shortCode: 'M',
    volumeCm3: 20.0,
    diameterCm: 2.4,
    heightCm: 4.42,
  },
  grand: {
    id: 'grand',
    label: 'Grand',
    shortCode: 'L',
    volumeCm3: 30.0,
    diameterCm: 2.6,
    heightCm: 5.65,
  },
};

export const SIZE_ORDER: CylinderSizeId[] = ['petit', 'moyen', 'grand'];

export const CYLINDER_SPECIMENS: CylinderSpecimen[] = MATERIAL_ORDER.flatMap((materialId) => {
  const material = MATERIALS[materialId];
  return SIZE_ORDER.map((sizeId) => {
    const size = CYLINDER_SIZES[sizeId];
    const massG = Number((size.volumeCm3 * material.density).toFixed(1));
    return {
      id: `${materialId}-${sizeId}`,
      materialId,
      sizeId,
      massG,
      volumeCm3: size.volumeCm3,
      diameterCm: size.diameterCm,
      heightCm: size.heightCm,
      densityGcm3: material.density,
      floatsInWater: material.floatsInWater,
    };
  });
});

export function getSpecimenById(id: string | null): CylinderSpecimen | null {
  if (!id) return null;
  return CYLINDER_SPECIMENS.find((item) => item.id === id) ?? null;
}

export function formatFrenchNumber(value: number, decimals = 1): string {
  return value.toFixed(decimals).replace('.', ',');
}
