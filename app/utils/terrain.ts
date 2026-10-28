import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import type { AppMap, Civ6TerrainType } from './appmap';

interface ClimateZoneProperties {
  CLIMATE: string;
}

type ClimateZones = FeatureCollection<
  Polygon | MultiPolygon,
  ClimateZoneProperties
>;

function getClimateAt(
  regions: ClimateZones,
  longitude: number,
  latitude: number,
): string | null {
  for (const region of regions.features) {
    if (booleanPointInPolygon([longitude, latitude], region)) {
      return region.properties.CLIMATE;
    }
  }

  return null;
}

const climateToTerrain = (climate: string | null): Civ6TerrainType => {
  switch (climate) {
    case null:
      return 'TERRAIN_COAST';
    case 'Arid':
      return 'TERRAIN_DESERT';
    case 'Mediterranean':
      return 'TERRAIN_GRASS';
    case 'Semi-arid':
      return 'TERRAIN_PLAINS';
    default:
      throw new Error(`Climate ${climate} not mapped to terrain`);
  }
};

export const assignPlotTerrains = (map: AppMap, climateZones: ClimateZones) => {
  for (let mapY = 0; mapY < map.dimensions.height; mapY++) {
    for (let mapX = 0; mapX < map.dimensions.width; mapX++) {
      const tileCoordinates = map.getTileCentreCoordinates({
        x: mapX,
        y: mapY,
      });

      const climate = getClimateAt(
        climateZones,
        tileCoordinates.latitudeY,
        tileCoordinates.longitudeX,
      );

      map.plots.push(climateToTerrain(climate));
    }
  }
};
