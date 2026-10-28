import { Civ6Map, type Civ6MapPlot } from '~/utils/civ6map';
import { useEffect, useRef } from 'react';

const terrainToColour = {
  TERRAIN_COAST: 'RoyalBlue',
  TERRAIN_DESERT: 'SandyBrown',
  TERRAIN_DESERT_HILLS: 'SandyBrown',
  TERRAIN_DESERT_MOUNTAIN: 'Grey',
  TERRAIN_GRASS: 'DarkOliveGreen',
  TERRAIN_GRASS_HILLS: 'DarkOliveGreen',
  TERRAIN_GRASS_MOUNTAIN: 'Grey',
  TERRAIN_OCEAN: 'DarkBlue',
  TERRAIN_PLAINS: 'OliveDrab',
  TERRAIN_PLAINS_HILLS: 'OliveDrab',
  TERRAIN_PLAINS_MOUNTAIN: 'Grey',
  TERRAIN_SNOW: 'WhiteSmoke',
  TERRAIN_SNOW_HILLS: 'WhiteSmoke',
  TERRAIN_SNOW_MOUNTAIN: 'Grey',
  TERRAIN_TUNDRA: 'DarkGray',
  TERRAIN_TUNDRA_HILLS: 'DarkGray',
  TERRAIN_TUNDRA_MOUNTAIN: 'Grey',
};

function drawMap(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  plots: Civ6MapPlot[],
) {
  const tileSize = 8;

  canvas.width = width * tileSize;
  canvas.height = height * tileSize;

  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D is unavailable');
  }

  for (const plot of plots) {
    const x = plot.ID % width;
    const y = Math.floor(plot.ID / width);

    context.fillStyle = terrainToColour[plot.TerrainType];
    context.fillRect(
      x * tileSize,
      (height - 1 - y) * tileSize,
      tileSize,
      tileSize,
    );
  }
}

type MapPreviewProps = {
  map: Civ6Map;
};

export default function MapPreview({ map }: MapPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mapInfo = map.getInfo();
  const plots = map.getPlots();

  useEffect(() => {
    async function runOnce() {
      const canvas = canvasRef.current;
      if (canvas) {
        drawMap(canvas, mapInfo.Width, mapInfo.Height, plots);
      } else {
        throw new Error('canvas not ready');
      }
    }

    runOnce();
  }, []);

  return (
    <canvas
      id="map-preview"
      ref={canvasRef}
      aria-label="Map terrain preview"
      style={{ maxWidth: '100%', height: 'auto' }}
    />
  );
}
