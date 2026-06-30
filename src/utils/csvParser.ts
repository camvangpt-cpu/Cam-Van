import { AssignmentRecord } from "../types";

export function parseCSV(text: string): AssignmentRecord[] {
  const result: AssignmentRecord[] = [];
  let row: string[] = [];
  let inQuotes = false;
  let currentToken = "";
  let i = 0;

  // Clean carriage returns
  const cleanText = text.replace(/\r/g, "");

  while (i < cleanText.length) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          // Escaped quote
          currentToken += '"';
          i += 2;
        } else {
          // Closing quote
          inQuotes = false;
          i++;
        }
      } else {
        currentToken += char;
        i++;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
        i++;
      } else if (char === ";") {
        row.push(currentToken.trim());
        currentToken = "";
        i++;
      } else if (char === "\n") {
        row.push(currentToken.trim());
        currentToken = "";
        
        // Filter empty rows
        if (row.length > 1 || (row.length === 1 && row[0] !== "")) {
          // Process row
          result.push(convertRowToRecord(row, result.length.toString()));
        }
        row = [];
        i++;
      } else {
        currentToken += char;
        i++;
      }
    }
  }

  // Handle last token if text doesn't end with newline
  if (currentToken || row.length > 0) {
    row.push(currentToken.trim());
    if (row.length > 1 || (row.length === 1 && row[0] !== "")) {
      result.push(convertRowToRecord(row, result.length.toString()));
    }
  }

  // Remove header row if present
  if (result.length > 0 && isHeaderRow(result[0])) {
    result.shift();
  }

  // Post-process IDs to ensure they are unique and stable
  return result.map((item, index) => ({
    ...item,
    id: `row-${index}`,
  }));
}

function isHeaderRow(record: AssignmentRecord): boolean {
  const monLower = record.mon.toLowerCase();
  return monLower.includes("môn") || monLower.includes("mon") || record.tenMon.toLowerCase().includes("tên môn");
}

function convertRowToRecord(row: string[], indexStr: string): AssignmentRecord {
  // Expected order: Môn;Tên môn;Lớp;Chuyên ngành;Số sinh viên cần học;Part;Giảng viên;Số giờ AP
  const mon = row[0] || "";
  const tenMon = row[1] || "";
  const lop = row[2] || "";
  const chuyenNganh = row[3] || "";
  const soSinhVien = parseInt(row[4], 10) || 0;
  const part = row[5] || "";
  const giangVien = (row[6] || "Chưa phân công").trim();
  const soGioAP = parseInt(row[7], 10) || 0;

  return {
    id: `parsed-${indexStr}`,
    mon,
    tenMon,
    lop,
    chuyenNganh,
    soSinhVien,
    part,
    giangVien: giangVien || "Chưa phân công",
    soGioAP,
  };
}

export const SAMPLE_CSV = `Môn;Tên môn;Lớp;Chuyên ngành;Số sinh viên cần học;Part;Giảng viên;Số giờ AP
AMD201;"Advanced Microservices Development and Deployment
- System Design
- Microservices Architechture
- Cloud Computing";CO1303;3+0 COMP&AI;21;2 Part;longndt;45
AMD201;"Advanced Microservices Development and Deployment
- System Design
- Microservices Architechture
- Cloud Computing";CO1302;3+0 COMP&AI;28;2 Part;longndt;45
COMP1551;Application Development ;CO1304;3+0 COMP&AI;22;2 Part;cuonghd7;48
COMP1589;Computer Systems and Internet Technologies ;CO1403;;18;2 Part;thoatt6;48
COMP1589;Computer Systems and Internet Technologies ;CO1402;;18;2 Part;thoatt6;48
COMP1643 ;Information and Content Management ;CO1205-Eng;3+0;10;2 Part;nathb;36
COMP1649;Human Computer Interaction and Design;TCH2902;TopUp-IT;23;2 Part;nathb;36
COMP1649;Human Computer Interaction and Design;CO1301;3+0 COMP&AI;25;2 Part;nathb;36
COMP1682.1;Final Year Projects Part 1;TCH2902;TopUp-IT;12;2 Part;tungdt2;18
COMP1682.1;"Final Year Projects
- Proposal guidance and literature review
- Generative AI in application development";CO1205-Eng;3+0;7;2 Part;tungdt2;45
COMP1682.2;Final Year Projects Part 2 - Front-end;TCH2902.1;TopUp-IT;12;2 Part;longndt;15
COMP1682.2;Final Year Projects Part 2 - Back-end;TCH2902.2;TopUp-IT;12;2 Part;longndt;15
COMP1682.2;Final Year Projects Part 2 - Game;TCH2902.3;TopUp-IT;12;2 Part;longndt;15
COMP1682.2;"Final Year Projects
- Project supervision";CO1301.1;3+0 COMP&AI;25;2 Part;tungdt2;15
COMP1682.2;"Final Year Projects
- Project supervision";CO1301.2;3+0 COMP&AI;25;2 Part;longndt;15
COMP1682.2;"Final Year Projects
- Project supervision";CO1301.3;3+0 COMP&AI;25;2 Part;thoatt6;15
COMP1682.2;"Final Year Projects
- DevOps specialization";CO1301;3+0 COMP&AI;25;2 Part;longndt;15
COMP1682.3;Final Year Projects Part 3;TCH2901.1;TopUp-IT;11;2 Part;thoatt6;18
COMP1682.3;Final Year Projects Part 3;TCH2901.2;TopUp-IT;11;2 Part;longndt;18
COMP1682.3;Final Year Projects Part 3;COMP1682 RE FA26;TopUp-IT;7;2 Part;tungntl;18
COMP1682.3;Final Year Projects Part 3;CO1203-04-05 5;3+0;10;2 Part;thoatt6;18
COMP1682.3;Final Year Projects Part 3;CO1203-04-05 4;3+0;9;2 Part;thoatt6;18
COMP1682.3;Final Year Projects Part 3;CO1203-04-05 3;3+0;10;2 Part;huongvd6;18
COMP1682.3;Final Year Projects Part 3;CO1203-04-05 2;3+0;10;2 Part;huongvd6;18
COMP1682.3;Final Year Projects Part 3;CO1203-04-05 1;3+0;10;2 Part;quandh13;18
COMP1752;Object Oriented Programming ;CO1403;;18;2 Part;quandh13;48
COMP1752;Object Oriented Programming ;CO1402;;18;2 Part;quandh13;48
COMP1753;Programming Foundations ;CO1501;3+0;20;2 Part;tungdt2;48
COMP1770;Professional Project Management ;CO1401;3+0 COMP&AI;25;2 Part;thoatt6;48
COMP1773;User Interface Design ;CO1401;3+0 COMP&AI;25;2 Part;nathb;48
COMP1786;Mobile Application Design And Development;TCH2902;TopUp-IT;20;2 Part;longndt;36
COMP1786;Mobile Application Design And Development;CO1205-Eng;3+0;10;2 Part;longndt;36
COMP1787;Requirements Management;CO1301;3+0 COMP&AI;25;2 Part;omar;36
COMP1807;Agile Development with SCRUM ;CO1304;3+0 COMP&AI;22;2 Part;omar;48
COMP1810;Data and Web Analytics;CO1304;3+0 COMP;19;2 Part;quandh13;48
COMP1841;Web Programming 1 ;CO1401;3+0 COMP&AI;25;2 Part;huongvd6;48
COMP1842;Web Programming 2 ;CO1303;3+0 COMP&AI;21;2 Part;huongvd6;48
COMP1842;Web Programming 2 ;CO1302;3+0 COMP&AI;28;2 Part;thoatt6;48
COMP1843;Principles of Security ;CO1403;;18;2 Part;omar;48
COMP1843;Principles of Security ;CO1402;;18;2 Part;omar;48
COMP1844;Information Analysis and Visualisation ;CO1303;3+0 COMP&AI;21;2 Part;nathb;48
COMP1844;Information Analysis and Visualisation ;CO1302;3+0 COMP&AI;28;2 Part;nathb;48
COMP1845;Systems Development ;CO1404;3+0 COMP&AI;10;2 Part;tunngntl;48
COMP1856;Software Engineering;CO1501;3+0;20;2 Part;tungntl;48
COMP1857;Introduction to Data Science;CO1404;3+0 COMP&AI;10;2 Part;omar;48
COMP1858;Data Structures and Algorithms;CO1303;3+0 COMP&AI;21;2 Part;quandh13;48
COMP1858;Data Structures and Algorithms;CO1302;3+0 COMP&AI;28;2 Part;quandh13;48
MACG101;Advanced math for Computer Science;CO1401;;10;2 Part;tungntl;45
MATH1179;Mathematics for Computer Science ;CO1404;3+0 COMP&AI;10;2 Part;tungntl;48`;

export function convertToCSV(records: AssignmentRecord[]): string {
  const headers = ["Môn", "Tên môn", "Lớp", "Chuyên ngành", "Số sinh viên cần học", "Part", "Giảng viên", "Số giờ AP"];
  const rows = records.map((r) => {
    return [
      r.mon,
      r.tenMon.includes("\n") || r.tenMon.includes(";") || r.tenMon.includes('"') ? `"${r.tenMon.replace(/"/g, '""')}"` : r.tenMon,
      r.lop,
      r.chuyenNganh,
      r.soSinhVien,
      r.part,
      r.giangVien,
      r.soGioAP,
    ].join(";");
  });
  return [headers.join(";"), ...rows].join("\n");
}
