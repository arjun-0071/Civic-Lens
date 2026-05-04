"use client";

import Map from "@/components/Map";
import { useReports, Report } from "@/context/ReportContext";
import {
  AlertCircle,
  Camera,
  Clock,
  MapPin,
  ChevronUp,
  ChevronDown,
  FileWarning,
  CheckCircle2,
  BarChart3,
  Filter,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState, useMemo } from "react";
import ReportDetailModal from "@/components/ReportDetailModal";

export default function Home() {
  const { reports } = useReports();
  const [feedOpen, setFeedOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [voiceTitle, setVoiceTitle] = useState<string>("");
  const [voiceMessage, setVoiceMessage] = useState<string>("");
  const [voiceType, setVoiceType] = useState<string>("Complaint");
  const [voiceSubmitted, setVoiceSubmitted] = useState(false);
  const [communityPosts, setCommunityPosts] = useState([
    {
      id: 1,
      title: "Potholes on Main Road near Sector 18",
      summary: "Drivers are facing deep potholes on the main arterial road that damage vehicles and slow traffic.",
      category: "Complaint",
      author: "Asha R.",
      date: "Today",
      status: "Pending",
    },
    {
      id: 2,
      title: "Road resurfacing improved the junction",
      summary: "The recent resurfacing at the junction has made it much safer for commuters and cyclists.",
      category: "Appreciation",
      author: "Neeraj S.",
      date: "May 2, 2026",
      status: "Noted",
    },
    {
      id: 3,
      title: "Dangerous drainage overflow on the highway",
      summary: "Water pooling from blocked drains is creating a slick road surface during evening traffic.",
      category: "Grievance",
      author: "Priya M.",
      date: "May 1, 2026",
      status: "In Review",
    },
    {
      id: 4,
      title: "Resolved cracked pavement on Elm Street",
      summary: "The cracked pavement near Elm Street has been repaired and is now safe for pedestrians.",
      category: "Complaint",
      author: "Rahul K.",
      date: "Apr 30, 2026",
      status: "Resolved",
    },
  ]);

  // Filters
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [timeFilter, setTimeFilter] = useState<string>("all");

  // Computed stats
  const totalReports = reports.length;
  const criticalHazards = reports.filter((r) => r.severity >= 5).length;
  // Simulated resolved count (reports older than 48 hours are "resolved")
  const resolvedIssues = reports.filter(
    (r) => Date.now() - r.timestamp > 48 * 60 * 60 * 1000
  ).length;

  // Filtered reports
  const filteredReports = useMemo(() => {
    let filtered = [...reports];

    // Severity filter
    if (severityFilter === "critical") filtered = filtered.filter((r) => r.severity >= 5);
    else if (severityFilter === "high") filtered = filtered.filter((r) => r.severity >= 4);
    else if (severityFilter === "medium") filtered = filtered.filter((r) => r.severity >= 3 && r.severity < 5);
    else if (severityFilter === "low") filtered = filtered.filter((r) => r.severity < 3);

    // Time filter
    const now = Date.now();
    if (timeFilter === "24h") filtered = filtered.filter((r) => now - r.timestamp < 24 * 60 * 60 * 1000);
    else if (timeFilter === "7d") filtered = filtered.filter((r) => now - r.timestamp < 7 * 24 * 60 * 60 * 1000);
    else if (timeFilter === "30d") filtered = filtered.filter((r) => now - r.timestamp < 30 * 24 * 60 * 60 * 1000);

    return filtered;
  }, [reports, severityFilter, timeFilter]);

  return (
    <div className="flex-1 flex flex-col md:flex-row overflow-hidden h-[calc(100dvh-3.5rem)] sm:h-[calc(100dvh-4rem)]">
      {/* ===== Left Panel: Stats + Map ===== */}
      <div className="w-full md:w-2/3 lg:w-[70%] flex flex-col h-[calc(100dvh-9.5rem)] sm:h-[calc(100dvh-9rem)] md:h-full shrink-0">

        {/* ===== Top Dashboard Bar ===== */}
        <div className="shrink-0 px-2 sm:px-4 pt-2 sm:pt-3 pb-2 sm:pb-3 bg-gray-50">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">

            {/* Stat Card: Total Reports */}
            <div className="flex items-center gap-2.5 bg-white rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-100 shadow-sm min-w-[130px] flex-1 sm:flex-none">
              <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                <BarChart3 className="w-4.5 h-4.5 text-blue-600" />
              </div>
              <div>
                <p className="text-[10px] sm:text-xs text-gray-500 font-medium leading-tight">Total Reports</p>
                <p className="text-lg sm:text-xl font-bold text-gray-900 leading-tight">{totalReports}</p>
              </div>
            </div>

            {/* Stat Card: Critical Hazards */}
            <div className="flex items-center gap-2.5 bg-white rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-100 shadow-sm min-w-[130px] flex-1 sm:flex-none">
              <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center shrink-0">
                <FileWarning className="w-4.5 h-4.5 text-red-500" />
              </div>
              <div>
                <p className="text-[10px] sm:text-xs text-gray-500 font-medium leading-tight">Critical Hazards</p>
                <p className="text-lg sm:text-xl font-bold text-red-600 leading-tight">{criticalHazards}</p>
              </div>
            </div>

            {/* Stat Card: Resolved */}
            <div className="flex items-center gap-2.5 bg-white rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-100 shadow-sm min-w-[130px] flex-1 sm:flex-none">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4.5 h-4.5 text-green-600" />
              </div>
              <div>
                <p className="text-[10px] sm:text-xs text-gray-500 font-medium leading-tight">Resolved</p>
                <p className="text-lg sm:text-xl font-bold text-green-600 leading-tight">{resolvedIssues}</p>
              </div>
            </div>

            {/* Spacer */}
            <div className="hidden lg:block flex-1" />

            {/* Filters */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-none">
                <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="w-full sm:w-auto appearance-none bg-white border border-gray-200 rounded-lg pl-8 pr-8 py-2 text-xs sm:text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 cursor-pointer hover:border-gray-300 transition-colors"
                >
                  <option value="all">All Severities</option>
                  <option value="critical">Critical (5)</option>
                  <option value="high">High (4+)</option>
                  <option value="medium">Medium (3–4)</option>
                  <option value="low">Low (1–2)</option>
                </select>
              </div>

              <div className="relative flex-1 sm:flex-none">
                <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                <select
                  value={timeFilter}
                  onChange={(e) => setTimeFilter(e.target.value)}
                  className="w-full sm:w-auto appearance-none bg-white border border-gray-200 rounded-lg pl-8 pr-8 py-2 text-xs sm:text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 cursor-pointer hover:border-gray-300 transition-colors"
                >
                  <option value="all">All Time</option>
                  <option value="24h">Last 24 Hours</option>
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* ===== Map Area ===== */}
        <div className="flex-1 p-2 sm:p-4 pt-0 sm:pt-0 relative z-0 min-h-0">
          <Map
            onSelectReport={setSelectedReport}
            filteredReports={filteredReports}
          />
        </div>

        {/* ===== Community Voice Section ===== */}
        <div className="px-2 sm:px-4 pb-4 sm:pb-5 bg-gray-50">
          <div className="rounded-[28px] border border-gray-100 bg-white shadow-sm p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <div>
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Community Voice</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Share your opinion, complaint, or dissatisfaction with local issues.
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                Public feedback
              </span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trimmedTitle = voiceTitle.trim();
                const trimmedMessage = voiceMessage.trim();
                if (!trimmedTitle || !trimmedMessage) return;

                const newPost = {
                  id: Date.now(),
                  title: trimmedTitle,
                  summary: trimmedMessage,
                  category: voiceType,
                  author: "Community Member",
                  date: "Just now",
                  status: "Pending",
                };

                setCommunityPosts([newPost, ...communityPosts]);
                setVoiceSubmitted(true);
                setVoiceTitle("");
                setVoiceMessage("");
                setVoiceType("Complaint");
                window.setTimeout(() => setVoiceSubmitted(false), 3600);
              }}
              className="space-y-3"
            >
              <div className="grid gap-3 sm:grid-cols-[1.7fr_1fr]">
                <label htmlFor="community-post-type" className="sr-only">
                  Post type
                </label>
                <select
                  id="community-post-type"
                  value={voiceType}
                  onChange={(e) => setVoiceType(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                  <option>Complaint</option>
                  <option>Appreciation</option>
                  <option>Grievance</option>
                  <option>Suggestion</option>
                </select>

                <label htmlFor="community-post-title" className="sr-only">
                  Post title
                </label>
                <input
                  id="community-post-title"
                  type="text"
                  value={voiceTitle}
                  onChange={(e) => setVoiceTitle(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  placeholder="Title of your post"
                />
              </div>

              <label htmlFor="community-voice" className="sr-only">
                Post body
              </label>
              <textarea
                id="community-voice"
                value={voiceMessage}
                onChange={(e) => setVoiceMessage(e.target.value)}
                rows={4}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="Describe your opinion, complaint, or appreciation in detail..."
              />
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-xs text-gray-500">
                  Select a post type and submit so it appears in the community feed.
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Post to community
                </button>
              </div>
              {voiceSubmitted && (
                <p className="text-sm text-green-600 font-medium">
                  Thank you! Your post has been added to the community feed.
                </p>
              )}
            </form>
          </div>

          {/* ===== Community Posts Feed ===== */}
          <div className="mt-4 rounded-[28px] border border-gray-100 bg-white shadow-sm p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">Community Posts</h3>
                <p className="text-sm text-gray-500 mt-1">
                  See what other people are posting about local issues and public feedback.
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                Latest
              </span>
            </div>
            <div className="space-y-3">
              {communityPosts.map((post) => (
                <div key={post.id} className="rounded-3xl border border-gray-100 bg-gray-50 p-4 sm:p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase font-semibold tracking-[0.2em] text-blue-600">{post.category}</p>
                      <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-2">{post.title}</h4>
                    </div>
                    <span className="text-[11px] font-semibold text-gray-500">{post.date}</span>
                  </div>
                  <p className="mt-3 text-sm text-gray-600 leading-6">{post.summary}</p>
                  <div className="mt-4 flex items-center justify-between gap-3 text-xs sm:text-sm text-gray-500">
                    <span>{post.author}</span>
                    <span className={`rounded-full px-2.5 py-1 border text-gray-600 ${
                      post.status === 'Resolved' ? 'bg-emerald-100 border-emerald-200 text-emerald-700' :
                      post.status === 'Pending' ? 'bg-red-100 border-red-200 text-red-700' :
                      post.status === 'In Review' ? 'bg-yellow-100 border-yellow-200 text-yellow-700' :
                      post.status === 'Noted' ? 'bg-pink-100 border-pink-200 text-pink-700' :
                      'bg-white border-gray-200 text-gray-600'
                    }`}>{post.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ===== Mobile Feed Toggle Button ===== */}
      <button
        onClick={() => setFeedOpen(!feedOpen)}
        className="md:hidden flex items-center justify-center gap-2 py-2.5 bg-white border-t border-gray-200 text-sm font-medium text-gray-700 active:bg-gray-50 z-20"
      >
        {feedOpen ? (
          <>
            <ChevronDown className="w-4 h-4" />
            Hide Reports
          </>
        ) : (
          <>
            <ChevronUp className="w-4 h-4" />
            {filteredReports.length > 0 ? `View ${filteredReports.length} Report${filteredReports.length > 1 ? 's' : ''}` : 'Recent Reports'}
          </>
        )}
      </button>

      {/* ===== Right Sidebar: Feed ===== */}
      <div
        className={`
          w-full md:w-1/3 lg:w-[30%] bg-white border-l-0 md:border-l border-gray-200
          overflow-hidden flex flex-col z-10
          shadow-[0_-4px_15px_-3px_rgba(0,0,0,0.05)] md:shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]
          transition-all duration-300 ease-in-out
          ${feedOpen ? 'h-[55vh] pb-14' : 'h-0 md:h-full'}
          md:h-full
        `}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-gray-100 bg-white z-10 shrink-0">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            Recent Reports
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            {filteredReports.length === reports.length
              ? "Live updates from the community"
              : `Showing ${filteredReports.length} of ${reports.length} reports`
            }
          </p>
        </div>

        {/* Report List */}
        <div className="p-3 sm:p-4 flex-1 overflow-y-auto space-y-3 sm:space-y-4">
          {filteredReports.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-4 sm:p-6 space-y-3 sm:space-y-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-50 rounded-full flex items-center justify-center">
                <Camera className="w-7 h-7 sm:w-8 sm:h-8 text-blue-300" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 text-sm sm:text-base">
                  {reports.length === 0 ? "No reports yet" : "No matching reports"}
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  {reports.length === 0
                    ? "Be the first to report an issue in your area."
                    : "Try adjusting your filters to see more reports."
                  }
                </p>
              </div>
              {reports.length === 0 && (
                <Link
                  href="/report"
                  className="mt-2 sm:mt-4 px-6 py-2.5 bg-blue-600 text-white rounded-full text-sm font-medium hover:bg-blue-700 transition-colors active:scale-95"
                >
                  Report Issue
                </Link>
              )}
            </div>
          ) : (
            filteredReports.map((report, index) => (
              <div
                key={report.id}
                onClick={() => setSelectedReport(report)}
                className="bg-gray-50 rounded-xl p-3 sm:p-4 border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all group animate-fade-in-up cursor-pointer active:scale-[0.98]"
                style={{ animationDelay: `${index * 60}ms` }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedReport(report); }}
              >
                <div className="flex justify-between items-start mb-2 sm:mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold ${
                      report.severity >= 4 ? 'bg-red-100 text-red-700' :
                      report.severity >= 3 ? 'bg-orange-100 text-orange-700' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      Severity {report.severity}
                    </span>
                  </div>
                  <span className="text-[10px] sm:text-xs text-gray-400 font-medium">
                    {new Date(report.timestamp).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="font-semibold text-gray-900 mb-1 flex items-center gap-1.5 text-sm sm:text-base">
                  <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 shrink-0" />
                  <span className="truncate">{report.issue_type}</span>
                </h3>

                <p className="text-xs sm:text-sm text-gray-600 mb-2 sm:mb-3 line-clamp-2">
                  {report.brief_description}
                </p>

                <div className="relative w-full h-24 sm:h-32 rounded-lg overflow-hidden group-hover:opacity-95 transition-opacity">
                  <Image
                    src={report.image}
                    alt={report.issue_type}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                    unoptimized
                  />
                </div>

                <div className="mt-2 sm:mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-gray-500">
                    <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    <span className="truncate">{report.lat.toFixed(4)}, {report.lng.toFixed(4)}</span>
                  </div>
                  <span className="text-[10px] sm:text-xs text-blue-500 font-medium group-hover:text-blue-600 transition-colors">
                    View details →
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ===== Report Detail Modal ===== */}
      {selectedReport && (
        <ReportDetailModal
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
        />
      )}
    </div>
  );
}
