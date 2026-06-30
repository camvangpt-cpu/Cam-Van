import React, { useMemo, useState } from "react";
import { AssignmentRecord, CourseAnalysisItem } from "../types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  BookOpen,
  Users,
  Award,
  TrendingUp,
  TrendingDown,
  Search,
  CheckCircle2,
} from "lucide-react";

interface CourseAnalysisProps {
  records: AssignmentRecord[];
}

export const CourseAnalysis: React.FC<CourseAnalysisProps> = ({ records }) => {
  const [searchTerm, setSearchTerm] = useState("");

  // Group by Course code ("Môn")
  const courseAnalysisData = useMemo(() => {
    const courseMap: { [code: string]: { tenMon: string; students: number; lecturers: Set<string>; classCount: number } } = {};

    records.forEach((r) => {
      const code = r.mon.trim();
      if (!courseMap[code]) {
        courseMap[code] = {
          tenMon: r.tenMon,
          students: 0,
          lecturers: new Set(),
          classCount: 0,
        };
      }
      courseMap[code].students += r.soSinhVien;
      courseMap[code].classCount += 1;
      
      if (r.giangVien && r.giangVien !== "Chưa phân công") {
        courseMap[code].lecturers.add(r.giangVien);
      }
    });

    const list: CourseAnalysisItem[] = Object.keys(courseMap).map((code) => ({
      mon: code,
      tenMon: courseMap[code].tenMon,
      totalStudents: courseMap[code].students,
      lecturers: Array.from(courseMap[code].lecturers),
      classCount: courseMap[code].classCount,
    }));

    return list;
  }, [records]);

  // Find course with most and least lecturers (among courses that have classes)
  const highlights = useMemo(() => {
    if (courseAnalysisData.length === 0) {
      return { most: [], least: [] };
    }

    // Sort by number of lecturers
    const sortedByLecturerCount = [...courseAnalysisData].sort(
      (a, b) => b.lecturers.length - a.lecturers.length
    );

    const maxCount = sortedByLecturerCount[0]?.lecturers.length || 0;
    const minCount = sortedByLecturerCount[sortedByLecturerCount.length - 1]?.lecturers.length || 0;

    const most = sortedByLecturerCount.filter((c) => c.lecturers.length === maxCount && maxCount > 0);
    const least = sortedByLecturerCount.filter((c) => c.lecturers.length === minCount);

    return { most, least, maxCount, minCount };
  }, [courseAnalysisData]);

  // Filtered list for display
  const filteredCourses = useMemo(() => {
    return courseAnalysisData.filter(
      (c) =>
        c.mon.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.tenMon.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [courseAnalysisData, searchTerm]);

  // Chart Data format
  const chartData = useMemo(() => {
    return courseAnalysisData
      .map((c) => ({
        code: c.mon,
        "Sinh viên": c.totalStudents,
        "Giảng viên": c.lecturers.length,
      }))
      .sort((a, b) => b["Sinh viên"] - a["Sinh viên"]); // Sort by student size
  }, [courseAnalysisData]);

  return (
    <div className="space-y-6">
      {/* Highlights Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Most Lecturers Highlight */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-900">Môn học có NHIỀU giảng viên nhất</h4>
              <p className="text-xs text-gray-500">Thu hút nhiều nguồn lực giảng dạy đứng lớp</p>
            </div>
          </div>
          {highlights.most.length > 0 ? (
            <div className="space-y-3">
              {highlights.most.slice(0, 3).map((item) => (
                <div key={item.mon} className="p-3 bg-indigo-50/50 border border-indigo-50 rounded-lg">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-mono font-bold text-indigo-700">{item.mon}</span>
                    <span className="text-xs font-semibold text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded-full">
                      {item.lecturers.length} Giảng viên
                    </span>
                  </div>
                  <p className="text-xs font-medium text-gray-800 truncate">{item.tenMon}</p>
                  <p className="text-[10px] text-gray-500 mt-1">
                    Danh sách giảng viên: {item.lecturers.join(", ")}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-400 py-4">Chưa ghi nhận thông tin phân công.</p>
          )}
        </div>

        {/* Least Lecturers Highlight */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-amber-50 border border-amber-100 rounded-xl text-amber-600">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-900">Môn học có ÍT giảng viên nhất</h4>
              <p className="text-xs text-gray-500">Môn chuyên sâu, phụ thuộc vào ít nhân sự</p>
            </div>
          </div>
          {highlights.least.length > 0 ? (
            <div className="space-y-3">
              {highlights.least.slice(0, 3).map((item) => (
                <div key={item.mon} className="p-3 bg-amber-50/50 border border-amber-50 rounded-lg">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-mono font-bold text-amber-700">{item.mon}</span>
                    <span className="text-xs font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                      {item.lecturers.length} Giảng viên
                    </span>
                  </div>
                  <p className="text-xs font-medium text-gray-800 truncate">{item.tenMon}</p>
                  <p className="text-[10px] text-gray-500 mt-1">
                    {item.lecturers.length > 0
                      ? `Đang đứng lớp: ${item.lecturers.join(", ")}`
                      : "⚠️ Chưa có giảng viên nào được phân công"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-400 py-4">Chưa ghi nhận thông tin môn học.</p>
          )}
        </div>
      </div>

      {/* Course Stats Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Student distribution */}
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-5">
          <h4 className="text-sm font-bold text-gray-900 mb-1">Số sinh viên theo học từng môn</h4>
          <p className="text-[11px] text-gray-500 mb-4">Sắp xếp từ quy mô sinh viên lớn nhất đến nhỏ nhất</p>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="code" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                  labelStyle={{ color: "#fff", fontWeight: "bold", fontSize: "11px" }}
                  itemStyle={{ color: "#38bdf8", fontSize: "11px" }}
                />
                <Bar dataKey="Sinh viên" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Lecturers distribution */}
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-5">
          <h4 className="text-sm font-bold text-gray-900 mb-1">Số giảng viên đứng lớp theo môn</h4>
          <p className="text-[11px] text-gray-500 mb-4">Tỷ lệ đa dạng hóa nguồn lực sư phạm cho mỗi mã môn</p>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="code" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} interval={1} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                  labelStyle={{ color: "#fff", fontWeight: "bold", fontSize: "11px" }}
                  itemStyle={{ color: "#10b981", fontSize: "11px" }}
                />
                <Bar dataKey="Giảng viên" fill="#10b981" radius={[4, 4, 0, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Complete Course list table and search */}
      <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-gray-100 mb-4">
          <div>
            <h4 className="text-sm font-bold text-gray-900">Danh sách tổng hợp theo môn học</h4>
            <p className="text-xs text-gray-500 mt-0.5">
              Thống kê tổng số sinh viên và giảng viên tương ứng với từng môn học trong kỳ.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Lọc môn học nhanh..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-gray-100 rounded-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50/75 border-b border-gray-100">
                <th className="py-2.5 px-4 font-semibold text-gray-600 uppercase tracking-wider w-28">Mã Môn</th>
                <th className="py-2.5 px-4 font-semibold text-gray-600 uppercase tracking-wider">Tên Môn Học</th>
                <th className="py-2.5 px-4 font-semibold text-gray-600 uppercase tracking-wider w-24 text-center">Số Lớp</th>
                <th className="py-2.5 px-4 font-semibold text-gray-600 uppercase tracking-wider w-36 text-center">Tổng SV</th>
                <th className="py-2.5 px-4 font-semibold text-gray-600 uppercase tracking-wider w-32 text-center">Số Giảng Viên</th>
                <th className="py-2.5 px-4 font-semibold text-gray-600 uppercase tracking-wider">Danh Sách Giảng Viên</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCourses.length > 0 ? (
                filteredCourses.map((c) => (
                  <tr key={c.mon} className="hover:bg-gray-50/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-gray-900">{c.mon}</td>
                    <td className="py-3 px-4 font-medium text-gray-700 whitespace-pre-wrap max-w-sm truncate-2-lines">
                      {c.tenMon}
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-gray-600">{c.classCount} lớp</td>
                    <td className="py-3 px-4 text-center font-semibold text-indigo-600">
                      {c.totalStudents.toLocaleString("vi-VN")} SV
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        c.lecturers.length === 0
                          ? "bg-red-50 text-red-700"
                          : c.lecturers.length === 1
                          ? "bg-blue-50 text-blue-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}>
                        {c.lecturers.length} GV
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {c.lecturers.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {c.lecturers.map((gv) => (
                            <span key={gv} className="px-1.5 py-0.5 rounded bg-gray-100 text-[10px] text-gray-600 font-medium">
                              {gv}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-red-500 font-medium italic text-[11px]">⚠️ Chưa có giảng viên</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-gray-400">
                    Không tìm thấy môn học nào khớp với nội dung lọc.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default CourseAnalysis;
