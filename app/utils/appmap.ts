import initSqlJs, { type Database } from 'sql.js';

// TODO: Generate map from scratch or minimise the size of this file
import emptyMapUrl from '../../data/Empty 36x24.Civ6Map?url';
import sqlWasmUrl from 'sql.js/dist/sql-wasm.wasm?url';

export type Civ6TerrainType =
  | 'TERRAIN_COAST'
  | 'TERRAIN_DESERT'
  | 'TERRAIN_DESERT_HILLS'
  | 'TERRAIN_DESERT_MOUNTAIN'
  | 'TERRAIN_GRASS'
  | 'TERRAIN_GRASS_HILLS'
  | 'TERRAIN_GRASS_MOUNTAIN'
  | 'TERRAIN_OCEAN'
  | 'TERRAIN_PLAINS'
  | 'TERRAIN_PLAINS_HILLS'
  | 'TERRAIN_PLAINS_MOUNTAIN'
  | 'TERRAIN_SNOW'
  | 'TERRAIN_SNOW_HILLS'
  | 'TERRAIN_SNOW_MOUNTAIN'
  | 'TERRAIN_TUNDRA'
  | 'TERRAIN_TUNDRA_HILLS'
  | 'TERRAIN_TUNDRA_MOUNTAIN';

export interface GeographicBounds {
  north: number;
  south: number;
  west: number;
  east: number;
}

interface MapDimensions {
  height: number;
  width: number;
}

interface MapCoordinates {
  latitudeY: number;
  longitudeX: number;
}

interface PlotCoordinates {
  x: number;
  y: number;
}

interface AppMapProperties {
  dimensions: MapDimensions;
  bounds: GeographicBounds;
}

// Intermediate representation of the map used by the app which will be used to
// generate a Civ6Map file
export class AppMap {
  readonly bounds: Readonly<GeographicBounds>;
  readonly dimensions: Readonly<MapDimensions>;
  plots: Civ6TerrainType[] = [];
  // TODO: This is a hack to represent width/height of a tile in latitude
  readonly tileToLatitudeHack: Readonly<number>;

  constructor({ dimensions, bounds }: AppMapProperties) {
    this.dimensions = dimensions;
    [this.bounds, this.tileToLatitudeHack] = this.normaliseBounds(bounds);
  }

  // TODO: this only normalises north/south; we should also be able to handle east/west normalisation
  private normaliseBounds(
    requestedBounds: GeographicBounds,
  ): [GeographicBounds, number] {
    const tileLatitude =
      (requestedBounds.north - requestedBounds.south) / this.dimensions.width;

    const longitudeCentre =
      (requestedBounds.east - requestedBounds.west) / 2 + requestedBounds.west;
    const normalisedWest =
      longitudeCentre - (tileLatitude * this.dimensions.height) / 2;
    const normalisedEast =
      longitudeCentre + (tileLatitude * this.dimensions.height) / 2;

    return [
      {
        south: requestedBounds.south,
        west: normalisedWest,
        north: requestedBounds.north,
        east: normalisedEast,
      },
      tileLatitude,
    ];
  }

  getTileCentreCoordinates(tileCoordinates: PlotCoordinates): MapCoordinates {
    const latitudeY =
      tileCoordinates.x * this.tileToLatitudeHack +
      this.bounds.south +
      this.tileToLatitudeHack / 2;
    const longitudeX =
      tileCoordinates.y * this.tileToLatitudeHack +
      this.bounds.west +
      this.tileToLatitudeHack / 2;

    return {
      latitudeY,
      longitudeX,
    };
  }

  // Convert plot coordinates (e.g. x, y) to plot index as stored in the Civ6Map file
  plotCoordinatesToIndex(coordinates: PlotCoordinates) {
    return coordinates.y * this.dimensions.width + coordinates.x;
  }

  async export(): Promise<Uint8Array<ArrayBufferLike>> {
    const response = await fetch(emptyMapUrl);
    if (!response.ok) {
      throw new Error(`Failed to load map: ${response.status}`);
    }
    const bytes = new Uint8Array(await response.arrayBuffer());

    const SQL = await initSqlJs({ locateFile: () => sqlWasmUrl });
    const db = new SQL.Database(bytes);

    for (let index = 0; index < this.plots.length; index++) {
      db.run(`UPDATE Plots
        SET TerrainType = '${this.plots[index]}'
        WHERE ID = ${index}`);
    }

    return db.export();
  }
}
