
import React, { useEffect, useRef, useState } from 'react';
import { DrivingRoute } from '../types';

declare const L: any;

interface MapViewProps {
  route: DrivingRoute;
  isPrint?: boolean;
}

const MapView: React.FC<MapViewProps> = ({ route, isPrint = false }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const routeLayerRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        zoomControl: !isPrint,
        dragging: !isPrint,
        scrollWheelZoom: false,
      }).setView([54.045, -2.895], 13);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap'
      }).addTo(mapRef.current);
    }

    const drawRoute = async () => {
      setIsLoading(true);
      if (routeLayerRef.current) {
        mapRef.current.removeLayer(routeLayerRef.current);
      }

      const featureGroup = L.featureGroup();
      const coords = route.steps
        .filter(s => s.lat && s.lng)
        .map(s => `${s.lng},${s.lat}`)
        .join(';');

      try {
        // Fetch real road geometry from OSRM
        const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${coords}?geometries=geojson&overview=full`);
        const data = await response.json();

        if (data.code === 'Ok' && data.routes.length > 0) {
          const geometry = data.routes[0].geometry;
          L.geoJSON(geometry, {
            style: {
              color: '#059669',
              weight: 6,
              opacity: 0.8,
              lineCap: 'round',
              lineJoin: 'round'
            }
          }).addTo(featureGroup);
        } else {
          // Fallback to straight lines if OSRM fails
          const points = route.steps.filter(s => s.lat && s.lng).map(s => [s.lat, s.lng]);
          L.polyline(points, { color: '#059669', weight: 4, dashArray: '5, 10' }).addTo(featureGroup);
        }
      } catch (err) {
        console.error("Routing error:", err);
      }

      // Add markers
      route.steps.forEach((step, idx) => {
        if (step.lat && step.lng) {
          let markerColor = '#1e293b'; // Default
          let label = (idx + 1).toString();
          let iconSize: [number, number] = [24, 24];
          let zIndexOffset = 0;

          if (idx === 0) markerColor = '#059669'; // Start
          else if (idx === route.steps.length - 1) markerColor = '#ef4444'; // End
          else if (step.isRoundabout) {
            markerColor = '#f59e0b'; // Roundabout highlight (Orange)
            label = 'R';
            iconSize = [30, 30];
            zIndexOffset = 1000;
          }

          const icon = L.divIcon({
            className: 'custom-div-icon',
            html: `<div style="background-color: ${markerColor}; color: white; width: ${iconSize[0]}px; height: ${iconSize[1]}px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: ${step.isRoundabout ? '14px' : '11px'}; font-weight: 900; border: 2px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.4);">${label}</div>`,
            iconSize: iconSize,
            iconAnchor: [iconSize[0] / 2, iconSize[1] / 2]
          });

          L.marker([step.lat, step.lng], { icon, zIndexOffset })
            .bindPopup(`<b>Step ${idx + 1}</b>${step.isRoundabout ? ' (Roundabout)' : ''}<br>${step.road}<br>${step.direction}`)
            .addTo(featureGroup);
        }
      });

      featureGroup.addTo(mapRef.current);
      routeLayerRef.current = featureGroup;
      
      if (featureGroup.getLayers().length > 0) {
        mapRef.current.fitBounds(featureGroup.getBounds(), { padding: [40, 40] });
      }
      setIsLoading(false);
    };

    drawRoute();

    setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 300);

  }, [route, isPrint]);

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col ${isPrint ? 'h-[600px] w-full mb-8 border-2 border-slate-800' : 'h-full'}`}>
      {!isPrint && (
        <div className="p-4 border-b border-slate-100 flex items-center justify-between no-print bg-slate-50">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            Road-Following Map: {route.testCentreName}
          </h3>
          {isLoading && <span className="text-[10px] animate-pulse text-emerald-600 font-bold uppercase">Tracing Roads...</span>}
        </div>
      )}
      <div ref={mapContainerRef} className="flex-1 bg-slate-100 relative z-0" />
      <div className="px-4 py-2 bg-white border-t border-slate-100 flex gap-4 text-[10px] font-bold uppercase tracking-tight overflow-x-auto no-print">
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-emerald-600 border border-white shadow-sm" /> Start</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-red-500 border border-white shadow-sm" /> End</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-amber-500 border border-white shadow-sm" /> Roundabout</div>
        <div className="flex items-center gap-1"><div className="w-4 h-1 bg-emerald-600 opacity-60" /> Route Path</div>
      </div>
    </div>
  );
};

export default MapView;
