"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet-defaulticon-compatibility";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import { useReports, Report } from "@/context/ReportContext";
import L from "leaflet";
import { useEffect } from "react";

const createIcon = (color: string) => {
  return L.divIcon({
    className: "custom-leaflet-icon",
    html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.35);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const icons = {
  low: createIcon("#fbbf24"),    // Yellow (Severity 1-2)
  medium: createIcon("#f97316"), // Orange (Severity 3-4)
  high: createIcon("#ef4444"),   // Red (Severity 5)
};

const getIcon = (severity: number) => {
  if (severity >= 5) return icons.high;
  if (severity >= 3) return icons.medium;
  return icons.low;
};

// Auto-invalidate map size when the container resizes, and add zoom control
function MapSetup() {
  const map = useMap();

  useEffect(() => {
    let zoomControl: L.Control.Zoom | null = null;

    try {
      zoomControl = L.control.zoom({ position: "bottomright" });
      zoomControl.addTo(map);
    } catch {
      // Gracefully handle HMR / map reuse errors
    }

    const handleResize = () => {
      setTimeout(() => map.invalidateSize(), 100);
    };

    window.addEventListener("resize", handleResize);
    const timeout = setTimeout(() => map.invalidateSize(), 200);

    return () => {
      try { zoomControl?.remove(); } catch { /* ignore */ }
      window.removeEventListener("resize", handleResize);
      clearTimeout(timeout);
    };
  }, [map]);

  return null;
}

interface MapComponentProps {
  onSelectReport?: (report: Report) => void;
  filteredReports?: Report[];
}

export default function MapComponent({ onSelectReport, filteredReports }: MapComponentProps) {
  const { reports } = useReports();
  // Use filtered reports if provided, otherwise fall back to all reports
  const displayReports = filteredReports ?? reports;
  // Default center: Noida
  const defaultCenter: [number, number] = [28.5355, 77.3910];

  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={defaultCenter}
        zoom={12}
        className="w-full h-full z-0 rounded-xl sm:rounded-2xl"
        zoomControl={false}
      >
        <MapSetup />
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">Carto</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        {displayReports.map((report) => (
          <Marker
            key={report.id}
            position={[report.lat, report.lng]}
            icon={getIcon(report.severity)}
          >
            <Popup>
              <div className="flex flex-col gap-2 min-w-[180px] max-w-[250px] p-1">
                <div className="font-semibold text-gray-900 border-b pb-1 text-sm">
                  {report.issue_type}
                </div>
                <img
                  src={report.image}
                  alt="Issue"
                  className="w-full h-28 sm:h-32 object-cover rounded-md"
                />
                <p className="text-xs sm:text-sm text-gray-700 leading-tight">{report.brief_description}</p>
                <div className="flex justify-between items-center text-[10px] sm:text-xs text-gray-500 mt-1">
                  <span className={`font-semibold ${report.severity >= 4 ? 'text-red-600' : 'text-orange-600'}`}>
                    Severity: {report.severity}/5
                  </span>
                  <span>{new Date(report.timestamp).toLocaleDateString()}</span>
                </div>
                {onSelectReport && (
                  <PopupViewButton report={report} onSelectReport={onSelectReport} />
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* ===== Floating Map Legend ===== */}
      <div className="absolute bottom-20 left-3 sm:bottom-4 sm:left-4 z-[400] bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 px-3.5 py-3 sm:px-4 sm:py-3.5 pointer-events-auto">
        <h4 className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
          Map Legend
        </h4>
        <div className="flex flex-col gap-1.5 sm:gap-2">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-red-500 border border-white shadow-sm shrink-0" />
            <span className="text-[11px] sm:text-xs text-gray-700 font-medium">Critical Hazard (5)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-orange-500 border border-white shadow-sm shrink-0" />
            <span className="text-[11px] sm:text-xs text-gray-700 font-medium">Moderate (3–4)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-yellow-400 border border-white shadow-sm shrink-0" />
            <span className="text-[11px] sm:text-xs text-gray-700 font-medium">Minor Issue (1–2)</span>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-gray-100">
          <span className="text-[10px] text-gray-400 font-medium">
            {displayReports.length} marker{displayReports.length !== 1 ? 's' : ''} shown
          </span>
        </div>
      </div>
    </div>
  );
}

// Separate component so the button can close the popup on click via useMap
function PopupViewButton({ report, onSelectReport }: { report: Report; onSelectReport: (r: Report) => void }) {
  const map = useMap();

  const handleClick = () => {
    map.closePopup();
    onSelectReport(report);
  };

  return (
    <button
      onClick={handleClick}
      className="w-full mt-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md transition-colors"
    >
      View Full Report
    </button>
  );
}
