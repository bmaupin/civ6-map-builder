import type { Route } from './+types/home';

import GenerateMap from '~/components/generate-map';
import ExistingMap from '~/components/existing-map';

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'New React Router App' },
    { name: 'description', content: 'Welcome to React Router!' },
  ];
}

export default function Home() {
  return (
    <div>
      <ExistingMap />
      <GenerateMap />
    </div>
  );
}
