// import mapUrl from '../../data/Empty 36x24.Civ6Map?url';
import mapUrl from '../../data/Sumeria2.Civ6Map?url';
import { Civ6Map } from '~/utils/civ6map';
import MapPreview from '~/components/map-preview';
import { useEffect, useState } from 'react';

// Temporary component to show an existing map for comparison
export default function ExistingMap() {
  const [map, setMap] = useState<Civ6Map | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const response = await fetch(mapUrl);
      if (!response.ok) {
        throw new Error(`Failed to load map: ${response.status}`);
      }
      const bytes = new Uint8Array(await response.arrayBuffer());
      setMap(await Civ6Map.fromData(bytes));
    };
    loadData();
  }, []);

  return <>{map && <MapPreview map={map} />}</>;
}
