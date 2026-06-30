import React, { useState, useMemo } from "react";
import { AssignmentRecord } from "../types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Download,
  AlertCircle,
  Plus,
  Trash2,
} from "lucide-react";

interface AssignmentTableProps {
  records: AssignmentRecord[];
  onUpdateRecord: (id: string, newLecturer: string) => void;
  allLecturers: string[];
  onAddLecturer: (name: string) => void;
  onResetData: () => void;
  onDownloadCSV: () => void;
}

export const AssignmentTable: React.FC<AssignmentTableProps> = ({
  records,
  onUpdateRecord,
  allLecturers,
  onAddLecturer,
  onResetData,
  onDownloadCSV,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLecturerFilter, setSelectedLecturerFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [newLecturerName, setNewLecturerName] = useState("");
  const [showAddLecturerInput, setShowAddLecturerInput] = useState(false);
  const itemsPerPage = 10;

  // Add new lecturer manually
  const handleCreateLecturer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newLecturerName.trim();
    if (trimmed && !allLecturers.includes(trimmed)) {
      onAddLecturer(trimmed);
      setNewLecturerName("");
      setShowAddLecturerInput(false);
    }
  };

  // Filter records based on search and lecturer filter
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchSearch =
        r.mon.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.tenMon.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.lop.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.chuyenNganh.toLowerCase().includes(searchTerm.toLowerCase());

      const matchLecturer =
        selectedLecturerFilter === "ALL" ||
        r.giangVien === selectedLecturerFilter;

      return matchSearch && matchLecturer;
    });
  }, [records, searchTerm, selectedLecturerFilter]);

  // Pagination logic
  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage);
  const paginatedRecords = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredRecords.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredRecords, currentPage]);

  // Adjust current page if search filters narrow results
  React.useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // Calculate live teaching hours for each lecturer
  const lecturerHoursData = useMemo(() => {
    const hoursMap: { [key: string]: number } = {};
    
    // Initialize all known lecturers with 0 hours
    allLecturers.forEach((l) => {
      hoursMap[l] = 0;
    });
    // Add "Chưa phân công" explicitly
    hoursMap["Chưa phân công"] = 0;

    // Accumulate hours
    records.forEach((r) => {
      const gv = r.giangVien || "Chưa phân công";
      hoursMap[gv] = (hoursMap[gv] || 0) + r.soGioAP;
    });

    // Convert to sorted array for chart display
    return Object.keys(hoursMap)
      .map((gv) => ({
        name: gv,
        hours: hoursMap[gv],
      }))
      .sort((a, b) => b.hours - a.hours); // Descending order of hours
  }, [records, allLecturers]);

  // Highlight colors for lecturers depending on load
  const getBarColor = (hours: number, name: string) => {
    if (name === "Chưa phân công") return "#9ca3af"; // Gray
    if (hours > 120) return "#ef4444"; // Red for overloaded (>120h)
    if (hours > 90) return "#f59e0b"; // Orange/Amber
    if (hours > 0) return "#10b981"; // Green
    return "#e5e7eb"; // Gray for 0h
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Table Section */}
      <div className="xl:col-span-2 bg-white border border-gray-100 rounded-xl shadow-sm p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5 pb-5 border-b border-gray-100">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Bảng phân công giảng dạy</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Thay đổi giảng viên trực tiếp tại bảng để cập nhật phân tích trực quan.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onResetData}
              title="Khôi phục dữ liệu gốc"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-indigo-600 bg-gray-50 hover:bg-indigo-50 border border-gray-200 hover:border-indigo-100 rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Khôi phục
            </button>
            <button
              onClick={onDownloadCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Tải File .csv
            </button>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-4">
          <div className="flex-1 flex flex-col md:flex-row items-stretch md:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Tìm mã/tên môn, lớp, chuyên ngành..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>

            {/* Lecturer Filter */}
            <div className="w-full md:w-56">
              <select
                value={selectedLecturerFilter}
                onChange={(e) => setSelectedLecturerFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm text-gray-700 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                <option value="ALL">Tất cả giảng viên</option>
                <option value="Chưa phân công">Chưa phân công (Chưa giao)</option>
                {allLecturers.map((lecturer) => (
                  <option key={lecturer} value={lecturer}>
                    {lecturer}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Add Custom Lecturer control */}
          <div className="flex items-center gap-2">
            {!showAddLecturerInput ? (
              <button
                onClick={() => setShowAddLecturerInput(true)}
                className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 px-3 py-2 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Thêm GV mới
              </button>
            ) : (
              <form onSubmit={handleCreateLecturer} className="flex items-center gap-1.5 w-full md:w-auto">
                <input
                  type="text"
                  placeholder="Nhập tên GV (ví dụ: nampt)..."
                  value={newLecturerName}
                  onChange={(e) => setNewLecturerName(e.target.value)}
                  className="px-2.5 py-1.5 text-xs text-gray-900 border border-indigo-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                  required
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors cursor-pointer"
                >
                  Lưu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddLecturerInput(false);
                    setNewLecturerName("");
                  }}
                  className="px-2 py-1.5 text-xs font-medium text-gray-500 hover:text-gray-700 bg-gray-100 rounded-md transition-colors cursor-pointer"
                >
                  Hủy
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Assignments Table */}
        <div className="overflow-x-auto border border-gray-100 rounded-xl mb-4">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50/75 border-b border-gray-100">
                <th className="py-3 px-4 font-semibold text-gray-600 text-xs tracking-wider uppercase w-28">
                  Mã Môn
                </th>
                <th className="py-3 px-4 font-semibold text-gray-600 text-xs tracking-wider uppercase min-w-[180px]">
                  Tên Môn Học
                </th>
                <th className="py-3 px-4 font-semibold text-gray-600 text-xs tracking-wider uppercase w-24">
                  Lớp
                </th>
                <th className="py-3 px-4 font-semibold text-gray-600 text-xs tracking-wider uppercase w-32">
                  Chuyên Ngành
                </th>
                <th className="py-3 px-4 font-semibold text-gray-600 text-xs tracking-wider uppercase w-20 text-center">
                  Giờ AP
                </th>
                <th className="py-3 px-4 font-semibold text-gray-600 text-xs tracking-wider uppercase w-48">
                  Giảng Viên
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedRecords.length > 0 ? (
                paginatedRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-medium text-gray-900 text-xs">
                      {r.mon}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-gray-900 font-medium text-xs md:text-sm max-w-xs md:max-w-md truncate-2-lines whitespace-pre-wrap">
                        {r.tenMon}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-600">
                          {r.part}
                        </span>
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-600">
                          {r.soSinhVien} SV
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-gray-700 text-xs">
                      {r.lop}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-gray-500">
                      {r.chuyenNganh || "—"}
                    </td>
                    <td className="py-3.5 px-4 text-center text-xs font-mono font-bold text-indigo-600">
                      {r.soGioAP}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={r.giangVien}
                        onChange={(e) => onUpdateRecord(r.id, e.target.value)}
                        className={`w-full text-xs font-semibold py-1 px-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                          r.giangVien === "Chưa phân công"
                            ? "bg-amber-50 text-amber-700 border-amber-200 focus:border-amber-400"
                            : "bg-emerald-50 text-emerald-800 border-emerald-200 focus:border-emerald-400"
                        }`}
                      >
                        <option value="Chưa phân công">⚠️ Chưa phân công</option>
                        {allLecturers.map((lecturer) => (
                          <option key={lecturer} value={lecturer}>
                            👨‍🏫 {lecturer}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500 text-xs">
                    Không tìm thấy dòng phân công nào phù hợp với bộ lọc.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-100 pt-4 text-xs">
            <span className="text-gray-500">
              Hiển thị <strong>{(currentPage - 1) * itemsPerPage + 1}</strong> đến{" "}
              <strong>{Math.min(currentPage * itemsPerPage, filteredRecords.length)}</strong> trong tổng số{" "}
              <strong>{filteredRecords.length}</strong> dòng
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 text-gray-500 hover:text-indigo-600 bg-white border border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-7 h-7 font-bold rounded-lg cursor-pointer ${
                    currentPage === i + 1
                      ? "bg-indigo-600 text-white"
                      : "text-gray-600 bg-white hover:bg-gray-50 border border-gray-200"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 text-gray-500 hover:text-indigo-600 bg-white border border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Live Dynamic Hour Chart Panel */}
      <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
            <div>
              <h4 className="text-sm font-bold text-gray-900">Tổng Số Giờ Giảng Viên</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Cập nhật động theo phân công lịch dạy</p>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-[10px] text-gray-500 font-medium">Bình thường</span>
            </div>
          </div>

          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={lecturerHoursData}
                layout="vertical"
                margin={{ top: 5, right: 15, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={true} stroke="#f3f4f6" />
                <XAxis type="number" stroke="#9ca3af" fontSize={10} />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#9ca3af"
                  fontSize={10}
                  width={90}
                  tickFormatter={(val) => (val.length > 12 ? `${val.substring(0, 10)}...` : val)}
                />
                <Tooltip
                  formatter={(value: any, name: string) => [`${value} giờ`, "Tổng số giờ AP"]}
                  contentStyle={{ backgroundColor: "#1e293b", borderRadius: "8px", border: "none" }}
                  labelStyle={{ color: "#fff", fontWeight: "bold", fontSize: "11px" }}
                  itemStyle={{ color: "#38bdf8", fontSize: "11px" }}
                />
                <Bar dataKey="hours" radius={[0, 4, 4, 0]} barSize={14}>
                  {lecturerHoursData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={getBarColor(entry.hours, entry.name)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Workload Warning Panel */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <h5 className="text-xs font-bold text-gray-800 mb-2">Chú giải tải công việc:</h5>
          <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-500">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500 shrink-0"></span>
              <span>An toàn (&le; 90h)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-500 shrink-0"></span>
              <span>Quá trung bình (&gt; 90h)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-red-500 shrink-0"></span>
              <span>Quá tải (&gt; 120h)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gray-400 shrink-0"></span>
              <span>Chưa phân công</span>
            </div>
          </div>

          {/* Quick Alarm Alert for overload */}
          {lecturerHoursData.some((l) => l.hours > 120 && l.name !== "Chưa phân công") && (
            <div className="mt-4 p-2.5 bg-red-50 border border-red-100 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] font-bold text-red-800">Cảnh báo Quá tải!</p>
                <p className="text-[9px] text-red-700 mt-0.5">
                  Một số giảng viên có lịch dạy vượt quá 120 giờ AP. Vui lòng san sẻ bớt các lớp.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default AssignmentTable;
