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

interface GeographicPlotMapProperties {
  dimensions: MapDimensions;
  bounds: GeographicBounds;
}

// Utility class for translating a geographic map to plots we need to generate a Civ 6 map
export class GeographicPlotMap {
  readonly bounds: Readonly<GeographicBounds>;
  readonly dimensions: Readonly<MapDimensions>;
  // TODO: This is a hack to represent width/height of a tile in latitude
  readonly tileToLatitudeHack: Readonly<number>;

  constructor({ dimensions, bounds }: GeographicPlotMapProperties) {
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

  // TODO: Do we need this? So far iterating over the plots in order is working fine
  // Convert plot coordinates (e.g. x, y) to plot index as stored in the Civ6Map file
  // plotCoordinatesToIndex(coordinates: PlotCoordinates) {
  //   return coordinates.y * this.dimensions.width + coordinates.x;
  // }
}
