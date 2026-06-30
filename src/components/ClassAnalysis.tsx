import React, { useMemo, useState } from "react";
import { AssignmentRecord, ClassAnalysisItem } from "../types";
import {
  AlertTriangle,
  CheckCircle,
  Search,
  Filter,
  GraduationCap,
  BookOpen,
  HelpCircle,
} from "lucide-react";

interface ClassAnalysisProps {
  records: AssignmentRecord[];
}

export const ClassAnalysis: React.FC<ClassAnalysisProps> = ({ records }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showOnlyRepeating, setShowOnlyRepeating] = useState(false);

  // Parse and group by class
  const classAnalysisData = useMemo(() => {
    const classMap: {
      [lop: string]: {
        courses: { mon: string; tenMon: string; giangVien: string; soGioAP: number }[];
      };
    } = {};

    // First group by class
    records.forEach((r) => {
      const className = r.lop.trim();
      if (!className) return;

      if (!classMap[className]) {
        classMap[className] = { courses: [] };
      }

      classMap[className].courses.push({
        mon: r.mon,
        tenMon: r.tenMon,
        giangVien: r.giangVien || "Chưa phân công",
        soGioAP: r.soGioAP,
      });
    });

    // Then find repetitions for each class
    const list: ClassAnalysisItem[] = Object.keys(classMap).map((className) => {
      const courses = classMap[className].courses;
      const lecturerCounts: { [gv: string]: string[] } = {};

      // Count courses per lecturer (exclude "Chưa phân công")
      courses.forEach((c) => {
        const gv = c.giangVien;
        if (gv && gv !== "Chưa phân công") {
          if (!lecturerCounts[gv]) {
            lecturerCounts[gv] = [];
          }
          lecturerCounts[gv].push(c.mon);
        }
      });

      // Find repeating lecturers (appearing in >= 2 courses for the same class)
      const repeatingLecturers = Object.keys(lecturerCounts)
        .filter((gv) => lecturerCounts[gv].length >= 2)
        .map((gv) => ({
          lecturer: gv,
          courses: lecturerCounts[gv],
        }));

      return {
        lop: className,
        courses,
        repeatingLecturers,
      };
    });

    return list;
  }, [records]);

  // Statistics for overall dashboard
  const stats = useMemo(() => {
    const totalClasses = classAnalysisData.length;
    const repeatingClassesCount = classAnalysisData.filter(
      (c) => c.repeatingLecturers.length > 0
    ).length;
    const safetyClassesCount = totalClasses - repeatingClassesCount;

    return {
      totalClasses,
      repeatingClassesCount,
      safetyClassesCount,
      percentageRepeating: totalClasses
        ? Math.round((repeatingClassesCount / totalClasses) * 100)
        : 0,
    };
  }, [classAnalysisData]);

  // Filter lists based on search term and conflict toggling
  const filteredClasses = useMemo(() => {
    return classAnalysisData.filter((item) => {
      const matchSearch = item.lop.toLowerCase().includes(searchTerm.toLowerCase());
      const matchConflict = !showOnlyRepeating || item.repeatingLecturers.length > 0;
      return matchSearch && matchConflict;
    });
  }, [classAnalysisData, searchTerm, showOnlyRepeating]);

  return (
    <div className="space-y-6">
      {/* Alert / Summary Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Tổng số lớp phân tích
            </span>
            <span className="p-1.5 rounded-lg bg-gray-50 border border-gray-100 text-gray-600">
              <GraduationCap className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.totalClasses} lớp</p>
          <p className="text-xs text-gray-500 mt-1">Đã được ghi nhận trong thời khóa biểu</p>
        </div>

        <div className={`rounded-xl p-5 border shadow-sm ${
          stats.repeatingClassesCount > 0
            ? "bg-red-50 border-red-100 text-red-900"
            : "bg-emerald-50 border-emerald-100 text-emerald-900"
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-semibold uppercase tracking-wider ${
              stats.repeatingClassesCount > 0 ? "text-red-700" : "text-emerald-700"
            }`}>
              Lớp lặp lại giảng viên
            </span>
            <span className={`p-1.5 rounded-lg border shrink-0 ${
              stats.repeatingClassesCount > 0
                ? "bg-red-100 border-red-200 text-red-600"
                : "bg-emerald-100 border-emerald-200 text-emerald-600"
            }`}>
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.repeatingClassesCount} lớp</p>
          <p className={`text-xs mt-1 ${stats.repeatingClassesCount > 0 ? "text-red-600" : "text-emerald-600"}`}>
            {stats.repeatingClassesCount > 0
              ? `Chiếm khoảng ${stats.percentageRepeating}% tổng số lớp của kỳ`
              : "Hoàn toàn sạch! Không có hiện tượng trùng lặp giáo viên."}
          </p>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Lớp dạy cân bằng (Không lặp)
            </span>
            <span className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600">
              <CheckCircle className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.safetyClassesCount} lớp</p>
          <p className="text-xs text-gray-500 mt-1">
            Đảm bảo tính đa dạng môn học & trải nghiệm sinh viên
          </p>
        </div>
      </div>

      {/* Main List & Controls */}
      <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-4 border-b border-gray-100 mb-6">
          <div>
            <h3 className="text-base font-bold text-gray-900">Chi tiết phân bổ theo từng lớp</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Theo dõi danh sách môn học và giáo viên phụ trách cho từng lớp, phát hiện kịp thời sự trùng lặp.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                placeholder="Tìm tên lớp học (ví dụ: CO1303)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
              />
            </div>

            {/* Toggle repeating lecturers */}
            <button
              onClick={() => setShowOnlyRepeating((p) => !p)}
              className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                showOnlyRepeating
                  ? "bg-red-50 text-red-700 border-red-200"
                  : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              {showOnlyRepeating ? "Đang hiện Lớp Bị Lặp" : "Chỉ hiện Lớp Bị Lặp GV"}
            </button>
          </div>
        </div>

        {/* Classes grid display */}
        {filteredClasses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredClasses.map((clsItem) => {
              const hasConflict = clsItem.repeatingLecturers.length > 0;
              return (
                <div
                  key={clsItem.lop}
                  className={`border rounded-xl shadow-sm overflow-hidden flex flex-col justify-between ${
                    hasConflict
                      ? "border-red-200 bg-red-50/5 hover:border-red-300"
                      : "border-gray-100 hover:border-gray-200"
                  } transition-all duration-200`}
                >
                  {/* Class Header */}
                  <div className={`px-4 py-3 border-b flex items-center justify-between ${
                    hasConflict ? "bg-red-50/50 border-red-100" : "bg-gray-50/75 border-gray-100"
                  }`}>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                      <h4 className="font-bold text-gray-900 text-sm">Lớp: {clsItem.lop}</h4>
                    </div>

                    {hasConflict ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-200 animate-pulse">
                        <AlertTriangle className="w-3 h-3" />
                        Lặp giảng viên
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle className="w-3 h-3" />
                        Cân bằng
                      </span>
                    )}
                  </div>

                  {/* Courses & Teachers List */}
                  <div className="p-4 space-y-3 flex-1">
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-gray-400" />
                      Môn học của kỳ ({clsItem.courses.length}):
                    </div>
                    
                    <div className="divide-y divide-gray-100">
                      {clsItem.courses.map((course, idx) => {
                        // Check if this course is taught by a repeating teacher in this class
                        const isRepTeacher = clsItem.repeatingLecturers.some(
                          (rl) => rl.lecturer === course.giangVien
                        );
                        return (
                          <div key={`${course.mon}-${idx}`} className="py-2.5 flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-mono font-bold text-gray-900 shrink-0">
                                  {course.mon}
                                </span>
                                <span className="text-xs text-gray-600 truncate">
                                  — {course.tenMon}
                                </span>
                              </div>
                              <div className="text-[10px] text-gray-400 mt-0.5">
                                Giờ AP: {course.soGioAP} giờ
                              </div>
                            </div>

                            <div className="shrink-0 text-right">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                                course.giangVien === "Chưa phân công"
                                  ? "bg-amber-100 text-amber-800 font-bold"
                                  : isRepTeacher
                                  ? "bg-red-100 text-red-900 font-bold"
                                  : "bg-gray-100 text-gray-700"
                              }`}>
                                {course.giangVien === "Chưa phân công" ? "⚠️ Chưa giao" : `👨‍🏫 ${course.giangVien}`}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* repeating Alert details if present */}
                  {hasConflict && (
                    <div className="px-4 py-3 bg-red-50/75 border-t border-red-100">
                      <div className="text-[10px] font-bold text-red-800 uppercase tracking-wider mb-1">
                        Phân tích trùng lặp giảng viên:
                      </div>
                      <div className="space-y-1.5">
                        {clsItem.repeatingLecturers.map((rl) => (
                          <div key={rl.lecturer} className="text-xs text-red-700">
                            &bull; Giảng viên <strong className="text-red-900 font-bold">{rl.lecturer}</strong> đang đứng lớp dạy cùng lúc các môn:{" "}
                            <span className="font-mono font-bold text-red-900 bg-red-100/50 px-1 py-0.2 rounded">
                              {rl.courses.join(", ")}
                            </span>{" "}
                            cho lớp này.
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-20 text-center text-gray-400 text-sm">
            {showOnlyRepeating
              ? "Tuyệt vời! Không phát hiện thấy lớp nào có tình trạng lặp lại giảng viên."
              : "Không tìm thấy thông tin lớp học phù hợp."}
          </div>
        )}

        {/* Quick Help Guide */}
        <div className="mt-6 p-4 bg-gray-50 border border-gray-100 rounded-xl flex items-start gap-3">
          <HelpCircle className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
          <div className="text-xs text-gray-600">
            <p className="font-bold text-gray-800 mb-1">💡 Hướng dẫn dành cho Trưởng Bộ Môn:</p>
            <p>
              Tình trạng một giảng viên dạy 2 môn khác nhau cho cùng 1 lớp có thể tạo ra sự nhàm chán hoặc quá tải cho cả thầy lẫn trò trong một học kỳ. Nếu thấy xuất hiện nhãn <span className="font-bold text-red-700">Lặp giảng viên</span> màu đỏ, hãy cân nhắc sang Tab phân công để điều phối một môn sang giảng viên khác nhằm cân bằng trải nghiệm sư phạm.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ClassAnalysis;
