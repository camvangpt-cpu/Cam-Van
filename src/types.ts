export interface AssignmentRecord {
  id: string; // Unique ID generated for client-side editing
  mon: string; // Môn (Course code)
  tenMon: string; // Tên môn (Course name)
  lop: string; // Lớp (Class code)
  chuyenNganh: string; // Chuyên ngành (Major)
  soSinhVien: number; // Số sinh viên cần học
  part: string; // Part (e.g. "2 Part")
  giangVien: string; // Giảng viên (Lecturer username)
  soGioAP: number; // Số giờ AP (Hours)
}

export interface LecturerHoursStat {
  lecturer: string;
  totalHours: number;
  [classKey: string]: any; // To support dynamic class stacked values
}

export interface LecturerClassesStat {
  lecturer: string;
  totalClasses: number;
  [courseKey: string]: any; // To support dynamic course stacked values
}

export interface LecturerCoursesStat {
  lecturer: string;
  totalCourses: number;
  [classKey: string]: any; // To support dynamic class stacked values
}

export interface CourseAnalysisItem {
  mon: string;
  tenMon: string;
  totalStudents: number;
  lecturers: string[];
  classCount: number;
}

export interface ClassAnalysisItem {
  lop: string;
  courses: {
    mon: string;
    tenMon: string;
    giangVien: string;
    soGioAP: number;
  }[];
  repeatingLecturers: {
    lecturer: string;
    courses: string[];
  }[];
}
