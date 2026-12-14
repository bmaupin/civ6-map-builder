import { Button, Input, Label, Link, Surface, TextField } from '@heroui/react';
import { useEffect, useState } from 'react';
import { GeographicPlotMap } from '~/utils/geographicplotmap';

import {
  generatePlotsFromClimateZones,
  getClimateZones,
} from '~/utils/terrain';
import MapPreview from './map-preview';
import { Civ6Map } from '~/utils/civ6map';

export default function GenerateMap() {
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [map, setMap] = useState<Civ6Map | null>(null);

  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!map) {
      setDownloadUrl(null);
      return;
    }

    const blob = new Blob([new Uint8Array(map.export()).buffer], {
      type: 'application/octet-stream',
    });
    const url = URL.createObjectURL(blob);

    setDownloadUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [map]);

  async function handleLookup() {
    setLoading(true);
    setOutput('');

    try {
      const map = new GeographicPlotMap({
        dimensions: { height: 24, width: 36 },
        bounds: {
          north: 52.925276,
          south: 32.288821,
          west: 29.192718,
          east: 37.886469,
        },
      });

      const result = await getClimateZones(map.bounds);

      if (result.features.length > 0) {
        const plots = generatePlotsFromClimateZones(map, result);
        const civ6Map = await Civ6Map.fromBlankMap();
        civ6Map.updatePlots(plots);

        setMap(civ6Map);
      } else {
        setOutput('No climate data found at this location');
      }
    } catch (error) {
      setOutput(
        `Error: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      {/* <Surface
        className="flex min-w-[320px] flex-col gap-3 rounded-3xl p-6"
        variant="default"
      >
        <h3>Top left coordinate</h3>
        <TextField
          className="w-full max-w-64"
          name="latitude-start"
          type="latitude-start"
        >
          <Label>Latitude</Label>
          <Input />
        </TextField>
        <TextField
          className="w-full max-w-64"
          name="longitude-start"
          type="longitude-start"
        >
          <Label>Longitude</Label>
          <Input />
        </TextField>
      </Surface>
      <Surface
        className="flex min-w-[320px] flex-col gap-3 rounded-3xl p-6"
        variant="default"
      >
        <h3>Bottom right coordinate</h3>
        <TextField
          className="w-full max-w-64"
          name="latitude-end"
          type="latitude-end"
        >
          <Label>Latitude</Label>
          <Input />
        </TextField>
        <TextField
          className="w-full max-w-64"
          name="longitude-end"
          type="longitude-end"
        >
          <Label>Longitude</Label>
          <Input />
        </TextField>
      </Surface> */}
      <div>
        <Button onClick={handleLookup} isDisabled={loading}>
          {loading ? 'Loading…' : 'Generate map'}
        </Button>
        <pre role="status">{output}</pre>
        {map && <MapPreview map={map} />}
        {downloadUrl && (
          <Button>
            <a href={downloadUrl} download="map.Civ6Map">
              Download map
            </a>
          </Button>
        )}
      </div>
    </main>
  );
}
