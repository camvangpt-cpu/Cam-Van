import React from "react";
import { AssignmentRecord } from "../types";
import { Users, BookOpen, GraduationCap, Clock, Award } from "lucide-react";

interface OverviewStatsProps {
  records: AssignmentRecord[];
}

export const OverviewStats: React.FC<OverviewStatsProps> = ({ records }) => {
  const totalStudents = records.reduce((sum, r) => sum + r.soSinhVien, 0);
  const totalHours = records.reduce((sum, r) => sum + r.soGioAP, 0);
  
  const uniqueClasses = Array.from(new Set(records.map((r) => r.lop).filter(Boolean)));
  const uniqueCourses = Array.from(new Set(records.map((r) => r.mon).filter(Boolean)));
  const uniqueLecturers = Array.from(
    new Set(
      records
        .map((r) => r.giangVien)
        .filter((gv) => gv && gv !== "Chưa phân công" && gv !== "")
    )
  );

  const stats = [
    {
      id: "stat-hours",
      title: "Tổng số giờ dạy (AP)",
      value: `${totalHours} giờ`,
      desc: "Tổng số giờ AP cần phân công",
      icon: Clock,
      color: "text-indigo-600 bg-indigo-50 border-indigo-100",
    },
    {
      id: "stat-lecturers",
      title: "Giảng viên tham gia",
      value: `${uniqueLecturers.length} GV`,
      desc: "Số giảng viên đã được ghi nhận",
      icon: GraduationCap,
      color: "text-emerald-600 bg-emerald-50 border-emerald-100",
    },
    {
      id: "stat-courses",
      title: "Tổng số môn học",
      value: `${uniqueCourses.length} môn`,
      desc: "Các mã môn học trong kỳ",
      icon: BookOpen,
      color: "text-blue-600 bg-blue-50 border-blue-100",
    },
    {
      id: "stat-classes",
      title: "Tổng số lớp học",
      value: `${uniqueClasses.length} lớp`,
      desc: "Số lớp cần xếp lịch",
      icon: Users,
      color: "text-amber-600 bg-amber-50 border-amber-100",
    },
    {
      id: "stat-students",
      title: "Tổng số sinh viên",
      value: totalStudents.toLocaleString("vi-VN"),
      desc: "Tổng số sinh viên theo học",
      icon: Award,
      color: "text-rose-600 bg-rose-50 border-rose-100",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      {stats.map((stat) => {
        const IconComponent = stat.icon;
        return (
          <div
            key={stat.id}
            id={stat.id}
            className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm hover:shadow-md hover:shadow-indigo-100/40 hover:border-indigo-150 transition-all duration-200"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {stat.title}
              </span>
              <div className={`p-2 rounded-lg border ${stat.color}`}>
                <IconComponent className="w-5 h-5" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-gray-900 tracking-tight">
                {stat.value}
              </span>
              <span className="text-xs text-gray-500 mt-1">{stat.desc}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
export default OverviewStats;
