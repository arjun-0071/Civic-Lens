"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type IssueType = "Pothole" | "Broken Pavement" | "Waterlogging" | "Other" | string;

export interface Report {
  id: string;
  image: string; // base64
  lat: number;
  lng: number;
  issue_type: IssueType;
  severity: number;
  brief_description: string;
  timestamp: number;
}

interface ReportContextType {
  reports: Report[];
  addReport: (report: Omit<Report, "id" | "timestamp">) => void;
}

const ReportContext = createContext<ReportContextType | undefined>(undefined);

export function ReportProvider({ children }: { children: React.ReactNode }) {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("civiclens_reports");
    if (saved) {
      try {
        setReports(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse reports from localStorage");
      }
    }
    setIsLoaded(true);
  }, []);

  const addReport = (report: Omit<Report, "id" | "timestamp">) => {
    const newReport: Report = {
      ...report,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    setReports((prev) => {
      const updated = [newReport, ...prev];
      localStorage.setItem("civiclens_reports", JSON.stringify(updated));
      return updated;
    });
  };

  if (!isLoaded) return null; // Avoid hydration mismatch on initial render

  return (
    <ReportContext.Provider value={{ reports, addReport }}>
      {children}
    </ReportContext.Provider>
  );
}

export function useReports() {
  const context = useContext(ReportContext);
  if (context === undefined) {
    throw new Error("useReports must be used within a ReportProvider");
  }
  return context;
}
