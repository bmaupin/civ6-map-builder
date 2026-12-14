import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import type { GeographicPlotMap, GeographicBounds } from './geographicplotmap';
import type { Civ6MapPlot, Civ6TerrainType } from './civ6map';

interface ClimateZoneProperties {
  CLIMATE: string;
}

type ClimateZones = FeatureCollection<
  Polygon | MultiPolygon,
  ClimateZoneProperties
>;

interface ClimateZonesResponse extends ClimateZones {
  exceededTransferLimit?: boolean;
}

interface ArcGisErrorResponse {
  error: {
    code: number;
    message: string;
    details?: string[];
  };
}

type ClimateZonesApiResponse = ClimateZonesResponse | ArcGisErrorResponse;

const endpoint =
  'https://services.arcgis.com/BG6nSlhZSAWtExvp/ArcGIS/rest/services/WorldClimateZonesSimp/FeatureServer/0/query';

export async function getClimateZones({
  west,
  south,
  east,
  north,
}: GeographicBounds) {
  const params = new URLSearchParams({
    f: 'geojson',
    geometry: JSON.stringify({
      xmin: west,
      ymin: south,
      xmax: east,
      ymax: north,
    }),
    geometryType: 'esriGeometryEnvelope',
    inSR: '4326',
    outSR: '4326',
    spatialRel: 'esriSpatialRelIntersects',
    outFields: 'CLIMATE',
    returnGeometry: 'true',
  });

  const response = await fetch(`${endpoint}?${params}`);

  if (!response.ok) {
    throw new Error(`Request failed: HTTP ${response.status}`);
  }

  const data: ClimateZonesApiResponse = await response.json();

  if ('error' in data) {
    throw new Error(`ArcGIS ${data.error.code}: ${data.error.message}`);
  }

  if (data.exceededTransferLimit) {
    throw new Error('Climate query is incomplete; pagination is required.');
  }

  return data;
}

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
  // TODO: Map all climates to terrains
  switch (climate) {
    case null:
      return 'TERRAIN_OCEAN';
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

export const generatePlotsFromClimateZones = (
  map: GeographicPlotMap,
  climateZones: ClimateZones,
): Civ6MapPlot[] => {
  let plotIndex = 0;
  const plots: Civ6MapPlot[] = [];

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

      plots.push({
        ID: plotIndex,
        TerrainType: climateToTerrain(climate),
      });
      plotIndex++;
    }
  }

  return plots;
};
