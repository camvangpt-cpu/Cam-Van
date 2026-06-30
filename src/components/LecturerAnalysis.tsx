import React, { useMemo, useState } from "react";
import { AssignmentRecord } from "../types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { GraduationCap, Clock, Layers, BookOpen, BarChart3, HelpCircle } from "lucide-react";

interface LecturerAnalysisProps {
  records: AssignmentRecord[];
}

export const LecturerAnalysis: React.FC<LecturerAnalysisProps> = ({ records }) => {
  const [activeChartTab, setActiveChartTab] = useState<"hours" | "classes" | "courses">("hours");

  // Exclude "Chưa phân công" from primary lecturers comparisons
  const activeRecords = useMemo(() => {
    return records.filter((r) => r.giangVien && r.giangVien !== "Chưa phân công");
  }, [records]);

  // Extract unique lecturers (excluding "Chưa phân công")
  const lecturers = useMemo(() => {
    return Array.from(new Set(activeRecords.map((r) => r.giangVien))).sort();
  }, [activeRecords]);

  // Extract all unique classes and courses for coloring and data keys
  const uniqueClasses = useMemo(() => {
    return Array.from(new Set(activeRecords.map((r) => r.lop))).sort();
  }, [activeRecords]);

  const uniqueCourses = useMemo(() => {
    return Array.from(new Set(activeRecords.map((r) => r.mon))).sort();
  }, [activeRecords]);

  // Generate a robust and beautiful color mapping for Classes & Courses
  const classColorMap = useMemo(() => {
    const colors = [
      "#6366f1", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", 
      "#3b82f6", "#ef4444", "#14b8a6", "#f97316", "#06b6d4",
      "#059669", "#4f46e5", "#c084fc", "#f43f5e", "#10b981"
    ];
    const mapping: { [key: string]: string } = {};
    uniqueClasses.forEach((cls, idx) => {
      mapping[cls] = colors[idx % colors.length];
    });
    return mapping;
  }, [uniqueClasses]);

  const courseColorMap = useMemo(() => {
    const colors = [
      "#3b82f6", "#ec4899", "#10b981", "#8b5cf6", "#f59e0b",
      "#06b6d4", "#ef4444", "#f97316", "#14b8a6", "#6366f1",
      "#c084fc", "#db2777", "#4f46e5", "#b45309", "#0d9488"
    ];
    const mapping: { [key: string]: string } = {};
    uniqueCourses.forEach((crs, idx) => {
      mapping[crs] = colors[idx % colors.length];
    });
    return mapping;
  }, [uniqueCourses]);

  // 1. Chart Data: Total Hours stacked by Class
  const hoursByClassData = useMemo(() => {
    return lecturers.map((lecturer) => {
      const lecturerRecords = activeRecords.filter((r) => r.giangVien === lecturer);
      const dataItem: { [key: string]: any } = { lecturer };
      
      // Group hours by class
      lecturerRecords.forEach((r) => {
        dataItem[r.lop] = (dataItem[r.lop] || 0) + r.soGioAP;
      });

      return dataItem;
    });
  }, [lecturers, activeRecords]);

  // 2. Chart Data: Total Classes stacked by Course (Môn)
  const classesByCourseData = useMemo(() => {
    return lecturers.map((lecturer) => {
      const lecturerRecords = activeRecords.filter((r) => r.giangVien === lecturer);
      const dataItem: { [key: string]: any } = { lecturer };

      // Count classes per course taught by this teacher
      // Since each record stands for a specific class section of a course
      lecturerRecords.forEach((r) => {
        dataItem[r.mon] = (dataItem[r.mon] || 0) + 1;
      });

      return dataItem;
    });
  }, [lecturers, activeRecords]);

  // 3. Chart Data: Total unique Courses stacked by Class
  const coursesByClassData = useMemo(() => {
    return lecturers.map((lecturer) => {
      const lecturerRecords = activeRecords.filter((r) => r.giangVien === lecturer);
      const dataItem: { [key: string]: any } = { lecturer };

      // For each class, find unique courses taught by this lecturer
      const classCourseSetMap: { [cls: string]: Set<string> } = {};
      lecturerRecords.forEach((r) => {
        if (!classCourseSetMap[r.lop]) {
          classCourseSetMap[r.lop] = new Set();
        }
        classCourseSetMap[r.lop].add(r.mon);
      });

      // Calculate the size of set (number of unique courses) for each class
      Object.keys(classCourseSetMap).forEach((cls) => {
        dataItem[cls] = classCourseSetMap[cls].size;
      });

      return dataItem;
    });
  }, [lecturers, activeRecords]);

  // Legend content based on the active tab
  const legendKeys = useMemo(() => {
    if (activeChartTab === "hours" || activeChartTab === "courses") {
      return uniqueClasses;
    }
    return uniqueCourses;
  }, [activeChartTab, uniqueClasses, uniqueCourses]);

  const activeColorMap = useMemo(() => {
    if (activeChartTab === "hours" || activeChartTab === "courses") {
      return classColorMap;
    }
    return courseColorMap;
  }, [activeChartTab, classColorMap, courseColorMap]);

  const activeChartData = useMemo(() => {
    if (activeChartTab === "hours") return hoursByClassData;
    if (activeChartTab === "classes") return classesByCourseData;
    return coursesByClassData;
  }, [activeChartTab, hoursByClassData, classesByCourseData, coursesByClassData]);

  // Quick summary stats for lecturers
  const summaryStats = useMemo(() => {
    if (lecturers.length === 0) return { avgHours: 0, maxHoursTeacher: "—", maxHours: 0 };
    
    let totalHoursSum = 0;
    let maxHours = 0;
    let maxHoursTeacher = "";

    lecturers.forEach((l) => {
      const hours = activeRecords
        .filter((r) => r.giangVien === l)
        .reduce((sum, r) => sum + r.soGioAP, 0);
      
      totalHoursSum += hours;
      if (hours > maxHours) {
        maxHours = hours;
        maxHoursTeacher = l;
      }
    });

    return {
      avgHours: Math.round(totalHoursSum / lecturers.length),
      maxHoursTeacher,
      maxHours,
    };
  }, [lecturers, activeRecords]);

  return (
    <div className="space-y-6">
      {/* Visual Header / Summary Cards for Lecturers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl p-5 text-white shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
              Cường độ giảng dạy TB
            </span>
            <Clock className="w-4 h-4 opacity-90" />
          </div>
          <p className="text-2xl font-bold">{summaryStats.avgHours} giờ / GV</p>
          <p className="text-[11px] opacity-75 mt-1.5">
            Tổng số giờ AP trung bình được phân bổ trên mỗi giảng viên thực tế.
          </p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-5 text-white shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
              Giảng viên tải nặng nhất
            </span>
            <GraduationCap className="w-4 h-4 opacity-90" />
          </div>
          <p className="text-2xl font-bold truncate">👨‍🏫 {summaryStats.maxHoursTeacher}</p>
          <p className="text-xs opacity-90 mt-1">Đang đảm nhiệm: <strong>{summaryStats.maxHours} giờ AP</strong></p>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-gray-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Cơ cấu Đội ngũ
            </span>
            <Layers className="w-4 h-4 text-gray-400" />
          </div>
          <p className="text-xl font-bold text-gray-800">
            {lecturers.length} Giảng viên thực dạy
          </p>
          <div className="flex items-center gap-1.5 text-[10px] text-gray-500 mt-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Đã phân bổ hoàn tất</span>
          </div>
        </div>
      </div>

      {/* Primary Chart Visualization Card */}
      <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-gray-100 mb-6">
          <div>
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              Biểu đồ phân tích cấu trúc công việc giảng viên
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Chọn một trong các chế độ trực quan xếp chồng dưới đây để phân tích sâu hơn.
            </p>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center bg-gray-100 p-1 rounded-lg self-start lg:self-auto">
            <button
              onClick={() => setActiveChartTab("hours")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                activeChartTab === "hours"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              1. Tổng số giờ (Xếp chồng Lớp)
            </button>
            <button
              onClick={() => setActiveChartTab("classes")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                activeChartTab === "classes"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              2. Tổng số lớp (Xếp chồng Môn)
            </button>
            <button
              onClick={() => setActiveChartTab("courses")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                activeChartTab === "courses"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              3. Tổng số môn (Xếp chồng Lớp)
            </button>
          </div>
        </div>

        {/* Dynamic Stacked BarChart Rendering */}
        {lecturers.length > 0 ? (
          <div className="space-y-6">
            <div className="h-[460px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={activeChartData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 20 }}
                  barCategoryGap="25%"
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="lecturer" stroke="#9ca3af" fontSize={11} tickLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: "rgba(99, 102, 241, 0.05)" }}
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      borderRadius: "8px",
                      border: "none",
                      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                    }}
                    labelStyle={{ color: "#fff", fontWeight: "bold", fontSize: "12px", marginBottom: "4px" }}
                    itemStyle={{ fontSize: "11px", padding: "1px 0" }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={40}
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: "11px", paddingTop: "15px" }}
                  />
                  {legendKeys.map((key) => (
                    <Bar
                      key={key}
                      dataKey={key}
                      name={key}
                      stackId="lecturerStack"
                      fill={activeColorMap[key]}
                      radius={[0, 0, 0, 0]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Custom Information Footnote to guide the department head */}
            <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl flex items-start gap-3">
              <HelpCircle className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
              <div className="text-xs text-gray-600 space-y-1">
                {activeChartTab === "hours" && (
                  <>
                    <p className="font-bold text-gray-800">💡 Giải thích trực quan hóa "Tổng số giờ":</p>
                    <p>
                      Mỗi cột biểu thị tổng giờ dạy AP của một giảng viên. Trục màu thể hiện sự phân bổ số giờ đóng góp từ <strong>mỗi lớp khác nhau</strong>. Điều này giúp trưởng bộ môn biết giảng viên đó đang dạy bao nhiêu giờ và giờ đó phân bổ ở những lớp nào (ví dụ, ai đang tập trung dạy nhiều cho các lớp ENG, ai dạy các lớp TopUp).
                    </p>
                  </>
                )}
                {activeChartTab === "classes" && (
                  <>
                    <p className="font-bold text-gray-800">💡 Giải thích trực quan hóa "Tổng số lớp":</p>
                    <p>
                      Mỗi cột biểu thị tổng số lượt lớp học mà một giảng viên đứng lớp. Các lát cắt phân biệt màu sắc đại diện cho <strong>các môn học khác nhau</strong>. Trưởng bộ môn dễ dàng nhận diện giảng viên nào đang đảm nhận một môn cho nhiều lớp (cột có một màu chiếm ưu thế) hay đang dạy quá nhiều môn rải rác (cột có nhiều dải màu mỏng).
                    </p>
                  </>
                )}
                {activeChartTab === "courses" && (
                  <>
                    <p className="font-bold text-gray-800">💡 Giải thích trực quan hóa "Tổng số môn":</p>
                    <p>
                      Mỗi cột biểu thị số lượng môn học độc nhất mà giảng viên đảm nhận. Các phân đoạn màu sắc biểu thị <strong>mức độ dạy môn đó ở các lớp cụ thể</strong>. Giúp phát hiện nhanh nếu một giáo viên bị phân công quá nhiều môn học khác nhau trong cùng một lớp, tăng tải chuẩn bị bài giảng.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="py-20 text-center text-gray-400 text-sm">
            Vui lòng tải hoặc nạp dữ liệu phân công để xem trực quan hóa phân tích giảng viên.
          </div>
        )}
      </div>
    </div>
  );
};
export default LecturerAnalysis;
