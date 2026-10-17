import { useEffect, useRef } from "react";
import { Map, Marker, setWorkerUrl } from "maplibre-gl";

import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";

setWorkerUrl(workerUrl);

export default function MapView({ location }) {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  // Initialize map once
  useEffect(() => {
    if (!mapContainer.current) return;

    const map = new Map({
      container: mapContainer.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [77.209, 28.6139],
      zoom: 12,

      scrollZoom: false,
      doubleClickZoom: false,
      touchZoomRotate: false,
      boxZoom: false,
      keyboard: false,
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Update map when Parking.jsx supplies coordinates
  useEffect(() => {
    if (
      !location ||
      !Number.isFinite(location.longitude) ||
      !Number.isFinite(location.latitude) ||
      !mapRef.current
    ) {
      return;
    }

    const coordinates = [location.longitude, location.latitude];

    mapRef.current.flyTo({
      center: coordinates,
      zoom: 15,
    });

    if (markerRef.current) {
      markerRef.current.setLngLat(coordinates);
    } else {
      markerRef.current = new Marker()
        .setLngLat(coordinates)
        .addTo(mapRef.current);
    }
  }, [location?.longitude, location?.latitude]);

  return <div ref={mapContainer} style={{ width: "100%", height: "500px" }} />;
}

export async function geocodeAddress(address) {
  const params = new URLSearchParams({
    text: address,
    format: "json",
    apiKey: "c34b1448de204a53a9431ef439cb3a05", // || process.env.GEOAPIFY_API_KEY ,
  });

  const response = await fetch(
    `https://api.geoapify.com/v1/geocode/search?${params}`,
  );

  if (!response.ok) {
    throw new Error("Geocoding request failed");
  }

  const data = await response.json();
  const result = data.results?.[0];

  if (!result) return null;

  return {
    longitude: result.lon,
    latitude: result.lat,
    formattedAddress: result.formatted,
  };
}
