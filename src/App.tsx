import React, { useState, useEffect, useCallback, useMemo } from "react";
import { parseCSV, convertToCSV, SAMPLE_CSV } from "./utils/csvParser";
import { AssignmentRecord } from "./types";
import { OverviewStats } from "./components/OverviewStats";
import { AssignmentTable } from "./components/AssignmentTable";
import { LecturerAnalysis } from "./components/LecturerAnalysis";
import { CourseAnalysis } from "./components/CourseAnalysis";
import { ClassAnalysis } from "./components/ClassAnalysis";
import {
  UploadCloud,
  Layers,
  GraduationCap,
  BookOpen,
  Calendar,
  X,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Info,
} from "lucide-react";

export default function App() {
  const [records, setRecords] = useState<AssignmentRecord[]>([]);
  const [originalRecords, setOriginalRecords] = useState<AssignmentRecord[]>([]);
  const [activeTab, setActiveTab] = useState<"assignment" | "lecturers" | "courses" | "classes">("assignment");
  const [allLecturers, setAllLecturers] = useState<string[]>([]);
  
  // Drag and Drop State
  const [isDragging, setIsDragging] = useState(false);
  
  // Custom Toast Notifications State
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // Helper to trigger notifications
  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "success") => {
    setNotification({ message, type });
  }, []);

  // Clear notification automatically after 3.5 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Load and Parse sample data on mount so the HOD can see a fully functioning workspace immediately
  useEffect(() => {
    try {
      const parsed = parseCSV(SAMPLE_CSV);
      setRecords(parsed);
      setOriginalRecords(parsed);

      // Extract unique lecturers
      const lecturersSet = new Set<string>();
      parsed.forEach((item) => {
        if (item.giangVien && item.giangVien !== "Chưa phân công") {
          lecturersSet.add(item.giangVien);
        }
      });
      setAllLecturers(Array.from(lecturersSet).sort());
      showToast("Đã tải dữ liệu lịch phân công mẫu học kỳ thành công!", "success");
    } catch (err) {
      showToast("Lỗi nạp dữ liệu mẫu ban đầu.", "error");
    }
  }, [showToast]);

  // Handle CSV file content processing
  const processCSVContent = useCallback((content: string, fileName: string) => {
    try {
      const parsed = parseCSV(content);
      if (parsed.length === 0) {
        showToast("Không tìm thấy dữ liệu phân công hợp lệ trong file CSV này.", "error");
        return;
      }
      
      setRecords(parsed);
      setOriginalRecords(parsed);

      // Re-extract unique lecturers
      const lecturersSet = new Set<string>();
      parsed.forEach((item) => {
        if (item.giangVien && item.giangVien !== "Chưa phân công") {
          lecturersSet.add(item.giangVien);
        }
      });
      setAllLecturers(Array.from(lecturersSet).sort());
      
      showToast(`Tải file thành công! Đã nạp ${parsed.length} dòng phân công lớp học.`, "success");
    } catch (err) {
      showToast(`Không thể đọc file CSV này. Hãy chắc chắn tệp sử dụng cấu trúc phân cách chấm phẩy (;)`, "error");
    }
  }, [showToast]);

  // Handle file select
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        processCSVContent(text, file.name);
      };
      reader.readAsText(file, "UTF-8");
    }
  };

  // Drag over handler
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  // Drag leave handler
  const handleDragLeave = () => {
    setIsDragging(false);
  };

  // Drop handler
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith(".csv")) {
        showToast("Hệ thống chỉ chấp nhận tệp có định dạng .csv", "error");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        processCSVContent(text, file.name);
      };
      reader.readAsText(file, "UTF-8");
    }
  };

  // Update lecturer assignment inline
  const handleUpdateRecord = useCallback((id: string, newLecturer: string) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, giangVien: newLecturer } : r))
    );
    showToast(`Đã thay đổi phân công sang giảng viên: ${newLecturer}`, "info");
  }, [showToast]);

  // Create or register new custom lecturer name
  const handleAddLecturer = useCallback((name: string) => {
    setAllLecturers((prev) => {
      if (prev.includes(name)) return prev;
      return [...prev, name].sort();
    });
    showToast(`Đã thêm giảng viên "${name}" vào danh sách lựa chọn`, "success");
  }, [showToast]);

  // Reset assignments to original uploaded/loaded state
  const handleResetData = useCallback(() => {
    if (window.confirm("Bạn có chắc chắn muốn hủy bỏ tất cả thay đổi phân công và khôi phục về trạng thái gốc?")) {
      setRecords(originalRecords);
      showToast("Đã khôi phục toàn bộ lịch phân công về trạng thái gốc.", "info");
    }
  }, [originalRecords, showToast]);

  // Download the updated schedule list as CSV
  const handleDownloadCSV = useCallback(() => {
    try {
      const csvContent = convertToCSV(records);
      const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", "phan_cong_lich_day_he_thong.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast("Đã xuất tệp CSV phân công thành công!", "success");
    } catch (err) {
      showToast("Có lỗi xảy ra khi xuất file CSV.", "error");
    }
  }, [records, showToast]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col pb-0">
      {/* Sleek Toast banner notification */}
      {notification && (
        <div
          id="toast-notification"
          className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border transition-all duration-300 max-w-sm ${
            notification.type === "success"
              ? "bg-emerald-50 border-emerald-100 text-emerald-900 shadow-emerald-100/20"
              : notification.type === "error"
              ? "bg-rose-50 border-rose-100 text-rose-900 shadow-rose-100/20"
              : "bg-blue-50 border-blue-100 text-blue-900 shadow-blue-100/20"
          }`}
        >
          {notification.type === "success" && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
          {notification.type === "error" && <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />}
          {notification.type === "info" && <Info className="w-5 h-5 text-blue-600 shrink-0" />}
          <span className="text-xs font-medium tracking-tight">{notification.message}</span>
          <button
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-slate-600 ml-2 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sleek Header & Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase bg-indigo-50 text-indigo-600">
                  Phân Hệ Đào Tạo
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                Teaching Scheduler & Visual Analyzer
              </h1>
            </div>
          </div>

          {/* Quick upload card beautifully styled within header right */}
          <div
            id="drag-drop-zone"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`w-full md:w-80 p-3 border-2 border-dashed rounded-xl transition-all duration-200 text-center ${
              isDragging
                ? "border-indigo-500 bg-indigo-50/50 scale-102"
                : "border-slate-200 bg-slate-50 hover:bg-slate-100/80 hover:border-slate-300"
            }`}
          >
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              id="file-upload-input"
              className="hidden"
            />
            <label
              htmlFor="file-upload-input"
              className="cursor-pointer flex items-center justify-center gap-2.5"
            >
              <UploadCloud className="w-5 h-5 text-indigo-500 shrink-0" />
              <div className="text-left">
                <p className="text-xs font-bold text-slate-700 hover:text-indigo-600 transition-colors">
                  Tải tệp .csv mới lên
                </p>
                <p className="text-[9px] text-slate-400">Thả tệp hoặc click chọn tệp</p>
              </div>
            </label>
          </div>
        </div>

        {/* Dynamic Responsive Tab Controls */}
        <div className="border-t border-slate-100 bg-slate-50/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between overflow-x-auto scrollbar-none gap-4">
            <nav className="flex gap-1.5 bg-slate-100 p-1 rounded-xl">
              <button
                id="tab-assignment"
                onClick={() => setActiveTab("assignment")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all shrink-0 cursor-pointer ${
                  activeTab === "assignment"
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                1. Phân Công Lịch Dạy
              </button>
              
              <button
                id="tab-lecturers"
                onClick={() => setActiveTab("lecturers")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all shrink-0 cursor-pointer ${
                  activeTab === "lecturers"
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                2. Phân Tích Giảng Viên
              </button>

              <button
                id="tab-courses"
                onClick={() => setActiveTab("courses")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all shrink-0 cursor-pointer ${
                  activeTab === "courses"
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                3. Phân Tích Môn Học
              </button>

              <button
                id="tab-classes"
                onClick={() => setActiveTab("classes")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all shrink-0 cursor-pointer ${
                  activeTab === "classes"
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                4. Phân Tích Lớp Học
              </button>
            </nav>

            <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-500 font-medium bg-white/80 border border-slate-200/60 px-3 py-1.5 rounded-lg">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              <span>Đang kết nối CSV cục bộ</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 w-full">
        {/* Dynamic Key metrics counter banner */}
        {records.length > 0 && <OverviewStats records={records} />}

        {/* Render Active View Layout */}
        <div className="transition-all duration-300">
          {records.length > 0 ? (
            <>
              {activeTab === "assignment" && (
                <AssignmentTable
                  records={records}
                  onUpdateRecord={handleUpdateRecord}
                  allLecturers={allLecturers}
                  onAddLecturer={handleAddLecturer}
                  onResetData={handleResetData}
                  onDownloadCSV={handleDownloadCSV}
                />
              )}
              {activeTab === "lecturers" && <LecturerAnalysis records={records} />}
              {activeTab === "courses" && <CourseAnalysis records={records} />}
              {activeTab === "classes" && <ClassAnalysis records={records} />}
            </>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-16 text-center max-w-xl mx-auto mt-10">
              <FileSpreadsheet className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-850">Chưa có dữ liệu lịch dạy</h3>
              <p className="text-xs text-slate-500 mt-2 mb-6">
                Vui lòng kéo thả hoặc tải lên tệp tin phân công giảng dạy định dạng .csv để bắt đầu phân tích trực quan.
              </p>
              <label
                htmlFor="file-upload-input"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white rounded-lg shadow-sm transition-colors cursor-pointer"
              >
                Chọn tệp CSV trên máy
              </label>
            </div>
          )}
        </div>
      </main>

      {/* Premium Sleek Footer matching theme precisely */}
      <footer className="bg-slate-900 text-slate-400 px-6 py-4 flex flex-col sm:flex-row justify-between items-center text-[10px] font-medium mt-auto border-t border-slate-800 gap-2">
        <div className="flex items-center gap-4">
          <div>Hệ Thống Phân Công Lịch Dạy &bull; Trực Quan Hóa</div>
          <div className="hidden md:flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Client-side Secure
          </div>
        </div>
        <div>&copy; 2026. Designed with Precision.</div>
      </footer>
    </div>
  );
}
