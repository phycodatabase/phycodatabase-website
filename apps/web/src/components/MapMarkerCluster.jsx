import L from 'leaflet';
import { createPathComponent, createElementObject, extendContext } from '@react-leaflet/core';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';

// Use the same ESM context as react-leaflet, without the legacy CJS wrapper
// that also mutates Leaflet's default icons at import time.
const MapMarkerCluster = createPathComponent((props, context) => {
  const { children, ...options } = props;
  const cluster = L.markerClusterGroup(options);
  return createElementObject(cluster, extendContext(context, { layerContainer: cluster }));
});

export default MapMarkerCluster;
