"use client";

import dynamic from "next/dynamic";
import { Report } from "@/context/ReportContext";

const MapComponent = dynamic(() => import("./MapComponent"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center bg-gray-100 rounded-xl sm:rounded-2xl animate-pulse border border-gray-200">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <span className="text-gray-500 font-medium">Loading interactive map...</span>
    </div>
  ),
});

interface MapProps {
  onSelectReport?: (report: Report) => void;
  filteredReports?: Report[];
}

export default function Map({ onSelectReport, filteredReports }: MapProps) {
  return (
    <div className="w-full h-full min-h-[320px] md:min-h-0">
      <MapComponent
        onSelectReport={onSelectReport}
        filteredReports={filteredReports}
      />
    </div>
  );
}
