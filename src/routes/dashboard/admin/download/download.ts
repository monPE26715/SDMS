import ExcelJS from "exceljs";
import pkg from "file-saver";
const { saveAs } = pkg;

/* export interface Player {
  team: string;
  sport_id: string;
  type_id: string;
  name: string;
  class: string;
  student_id: string;
  number: string;
} */

const teamColors: Record<string, string> = {
  Red: "FF0000",
  Green: "00FF95",
  Blue: "00C8FF",
  Pink: "FF70F1",
  Purple: "A370FF",
  Yellow: "FFEA70",
};

const teamColorsThaiName: Record<string, string> = {
  แดง: "FF0000",
  เขียว: "00FF95",
  น้ำเงิน: "00C8FF",
  ชมพู: "FF70F1",
  ม่วง: "A370FF",
  เหลือง: "FFEA70",
};


/**
 * Export players into Excel file
 * @param players List of all players
 * @param fileName Custom file name (default: 'รายชื่อนักกีฬา.xlsx')
 */
export async function exportTeamBasedExcel(players: any[], currentSport: string, allSport: Record<string, string>, allSportType: Record<string, string>, fileName = "รายชื่อนักกีฬา.xlsx") {
  const workbook = new ExcelJS.Workbook();

  // 🏫 Group by team (each team = 1 sheet)
  const teams = Array.from(new Set(players.map((p) => p.team)));

  for (const team of teams) {
    const sheet = workbook.addWorksheet(team);
    const teamPlayers = players.filter((p) => p.team === team);

    let currentRow = 1;
    console.log(players)
    // 🏆 Header Title
    sheet.mergeCells(`A${currentRow}:E${currentRow + 1}`);
    const titleCell = sheet.getCell(`A${currentRow}`);
    titleCell.value = `รายชื่อนักกีฬาประเภท "${allSport[currentSport]}"`;
    titleCell.font = { size: 16, bold: true };
    titleCell.alignment = { vertical: "middle", horizontal: "center" };

    currentRow += 2;
    sheet.mergeCells(`A${currentRow}:E${currentRow + 1}`);
    const subtitleCell = sheet.getCell(`A${currentRow}`);
    subtitleCell.value = `รายชื่อนักกีฬาทีม ${team}`;
    subtitleCell.font = { size: 16, bold: true };
    subtitleCell.alignment = { vertical: "middle", horizontal: "center" };

    const teamColor = teamColors[team] || "FFF2F2F2";
    // Apply to the cell
    subtitleCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: teamColor },
    };

    currentRow += 3;

    // 🏅 Group players by sport type (type_id)
    const types = Array.from(new Set(teamPlayers.map((p) => p.type_id)));

    for (const type of types) {
      const typePlayers = teamPlayers.filter((p) => p.type_id === type);

      // Section header
      sheet.mergeCells(`A${currentRow}:E${currentRow}`);
      const typeCell = sheet.getCell(`A${currentRow}`);
      typeCell.value = `ประเภทกีฬา: ${allSportType[type]}`;
      typeCell.font = { bold: true, size: 14 };
      typeCell.alignment = { horizontal: "left", vertical: "middle" };
      typeCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFF2F2F2" },
      };
      currentRow++;

      // Table header
      const headerRow = sheet.getRow(currentRow);
      if (players && players[0].shirtnumber != undefined) {
        headerRow.values = ["คนที่", "รหัสนักเรียน", "เบอร์เสื้อ", "ชื่อ-นามสกุล", "ห้อง", "เลขที่"];
        headerRow.font = { bold: true };
        headerRow.alignment = { horizontal: "center", vertical: "middle" };
        headerRow.eachCell((cell) => {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFD9D9D9" },
          };
          cell.border = {
            top: { style: "thin" },
            left: { style: "thin" },
            bottom: { style: "thin" },
            right: { style: "thin" },
          };
        });
        currentRow++;
        let rowCount = 1
        // Rows of players
        for (const player of typePlayers) {
          const row = sheet.getRow(currentRow);
          row.values = [
            rowCount,
            player.student_id,
            player.shirtnumber,
            player.name,
            player.class,
            player.number,
          ];
          row.alignment = { vertical: "middle", horizontal: "center" };
          row.eachCell((cell) => {
            cell.border = {
              top: { style: "thin" },
              left: { style: "thin" },
              bottom: { style: "thin" },
              right: { style: "thin" },
            };
          });
          rowCount += 1
          currentRow++;
        }
      } else {
        headerRow.values = ["คนที่", "รหัสนักเรียน", "ชื่อ-นามสกุล", "ห้อง", "เลขที่"];
        headerRow.font = { bold: true };
        headerRow.alignment = { horizontal: "center", vertical: "middle" };
        headerRow.eachCell((cell) => {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFD9D9D9" },
          };
          cell.border = {
            top: { style: "thin" },
            left: { style: "thin" },
            bottom: { style: "thin" },
            right: { style: "thin" },
          };
        });
        currentRow++;
        let rowCount = 1
        // Rows of players
        for (const player of typePlayers) {
          const row = sheet.getRow(currentRow);
          row.values = [
            rowCount,
            player.student_id,
            player.name,
            player.class,
            player.number,
          ];
          row.alignment = { vertical: "middle", horizontal: "center" };
          row.eachCell((cell) => {
            cell.border = {
              top: { style: "thin" },
              left: { style: "thin" },
              bottom: { style: "thin" },
              right: { style: "thin" },
            };
          });
          rowCount += 1
          currentRow++;
        }
      }

      // Blank row after each type
      currentRow++;
    }

    // 🧾 Column widths
    if (players && players[0].shirtnumber != undefined) {
      sheet.columns = [
        { width: 15 },
        { width: 15 },
        { width: 8 },
        { width: 25 },
        { width: 10 },
        { width: 8 },
      ];
    } else {
      sheet.columns = [
        { width: 15 },
        { width: 15 },
        { width: 25 },
        { width: 10 },
        { width: 8 },
      ];
    }
  }

  // 💾 Save Excel with dynamic file name
  const buffer = await workbook.xlsx.writeBuffer();
  // Get current date/time
  const now = new Date();

  // Format date/time safely
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const year = (now.getFullYear() + 543).toString(); // Thai Buddhist year

  // Create valid filename (no ":" or "/")
  const formattedTime = `${hours}-${minutes}`;
  const formattedDate = `${day}-${month}-${year}`;
  const filename = `${allSport[currentSport]} ${formattedTime} ${formattedDate}.xlsx`;

  // Save file
  saveAs(new Blob([buffer]), filename);
}

export async function exportMatchTimeExcel(
  matchByType: any,
  matchAll: any,
  allSport: Record<string, string>,
  currentSport: string
) {
  const workbook = new ExcelJS.Workbook();

  // สีทีม (ไม่มี 0x หรือ # นำหน้า ใช้ ARGB แบบ 8 หลัก → FF + RRGGBB)
  const teamColorsThaiName: Record<string, string> = {
    แดง: "FFFF0000",
    เขียว: "FF00FF95",
    น้ำเงิน: "FF00C8FF",
    ชมพู: "FFFF70F1",
    ม่วง: "FFA370FF",
    เหลือง: "FFFFEA70",
  };

  // ฟังก์ชันช่วยหาสีจากชื่อทีม
  function getTeamColor(teamName: string): string | undefined {
    if (!teamName) return undefined;
    for (const [thaiColor, argb] of Object.entries(teamColorsThaiName)) {
      if (teamName.includes(thaiColor)) {
        return argb; // คืนค่าเป็น ARGB (8 หลัก)
      }
    }
    return undefined;
  }

  // ------------------------------------------------------------------
  // 1. Sheet รวม (ถ้ามีมากกว่า 1 ประเภท)
  // ------------------------------------------------------------------
  // ------------------------------------------------------------------
// 1. Sheet รวม – เพิ่มคอลัมน์ "คู่ที่" และแสดงเลขลำดับ
// ------------------------------------------------------------------
  const sheet = workbook.addWorksheet('รวม');
  const matches = matchAll;

  let currentRow = 1;

  // Title + Subtitle (เหมือนเดิม)
  sheet.mergeCells(`A${currentRow}:G${currentRow + 1}`);        // ← ขยายเป็น G เพราะเพิ่ม 1 คอลัมน์
  sheet.getCell(`A${currentRow}`).value = `ตารางการแข่งขันกีฬา "${allSport[currentSport]}"`;
  sheet.getCell(`A${currentRow}`).font = { size: 16, bold: true };
  sheet.getCell(`A${currentRow}`).alignment = { horizontal: "center", vertical: "middle" };
  currentRow += 2;

  sheet.mergeCells(`A${currentRow}:G${currentRow + 1}`);
  sheet.getCell(`A${currentRow}`).value = `รวม`;
  sheet.getCell(`A${currentRow}`).font = { size: 16, bold: true };
  sheet.getCell(`A${currentRow}`).alignment = { horizontal: "center", vertical: "middle" };
  sheet.getCell(`A${currentRow}`).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFF2F2F2" },
  };
  currentRow += 3;

  // Header – เพิ่ม "คู่ที่"
  const headerRow = sheet.getRow(currentRow);
  headerRow.values = ["คู่ที่", "วันที่", "เวลา", "ทีม 1", "ทีม 2", "รอบ", "คะแนน"];
  headerRow.font = { bold: true };
  headerRow.alignment = { horizontal: "center", vertical: "middle" };
  headerRow.eachCell((cell) => {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD9D9D9" } };
    cell.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
  });
  currentRow++;

  // Data rows – เพิ่มเลขคู่ที่ (นับตามลำดับใน sheet รวม)
  matches.forEach((m: any, index: number) => {
    const row = sheet.getRow(currentRow);

    row.values = [
      index + 1,                    // คู่ที่ (เริ่มจาก 1)
      m.date,
      m.time,
      m.team1,
      m.team2,
      m.round,
      `${m.score1 ?? ""} - ${m.score2 ?? ""}`
    ];

    row.alignment = { horizontal: "center", vertical: "middle" };

    // สีทีม (เหมือนเดิม)
    const team1Color = getTeamColor(m.team1);
    const team2Color = getTeamColor(m.team2);
    const cellTeam1 = row.getCell(4);  // คอลัมน์ D (ทีม 1)
    const cellTeam2 = row.getCell(5);  // คอลัมน์ E (ทีม 2)

    if (team1Color) {
      cellTeam1.fill = { type: "pattern", pattern: "solid", fgColor: { argb: team1Color } };
    }
    if (team2Color) {
      cellTeam2.fill = { type: "pattern", pattern: "solid", fgColor: { argb: team2Color } };
    }

    // เส้นขอบ
    row.eachCell((cell) => {
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    });

    currentRow++;
  });

  // Column widths – เพิ่มคอลัมน์แรก
  sheet.columns = [
    { width: 8 },   // คู่ที่
    { width: 20 },  // วันที่
    { width: 10 },  // เวลา
    { width: 20 },  // ทีม 1
    { width: 20 },  // ทีม 2
    { width: 12 },  // รอบ
    { width: 10 },  // สกอร์
  ];

  // ------------------------------------------------------------------
  // 2. Sheet แยกตามระดับชั้น
  // ------------------------------------------------------------------
  for (const typeName of Object.keys(matchByType)) {
    const sheet = workbook.addWorksheet(typeName);
    const matches = matchByType[typeName];

    let currentRow = 1;

    // Title + Subtitle
    sheet.mergeCells(`A${currentRow}:F${currentRow + 1}`);
    sheet.getCell(`A${currentRow}`).value = `ตารางการแข่งขันกีฬา "${allSport[currentSport]}"`;
    sheet.getCell(`A${currentRow}`).font = { size: 16, bold: true };
    sheet.getCell(`A${currentRow}`).alignment = { horizontal: "center", vertical: "middle" };
    currentRow += 2;

    sheet.mergeCells(`A${currentRow}:F${currentRow + 1}`);
    sheet.getCell(`A${currentRow}`).value = `ระดับชั้น: ${typeName}`;
    sheet.getCell(`A${currentRow}`).font = { size: 16, bold: true };
    sheet.getCell(`A${currentRow}`).alignment = { horizontal: "center", vertical: "middle" };
    sheet.getCell(`A${currentRow}`).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFF2F2F2" },
    };
    currentRow += 3;

    // Header
    const headerRow = sheet.getRow(currentRow);
    headerRow.values = ["วันที่", "เวลา", "ทีม 1", "ทีม 2", "รอบ", "คะแนน"];
    headerRow.font = { bold: true };
    headerRow.alignment = { horizontal: "center", vertical: "middle" };
    headerRow.eachCell((cell) => {
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD9D9D9" } };
      cell.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
    });
    currentRow++;

    // Data rows
    for (const m of matches) {
      const row = sheet.getRow(currentRow);
      row.values = [
        m.date,
        m.time,
        m.team1,
        m.team2,
        m.round,
        `${m.score1 ?? ""} - ${m.score2 ?? ""}`
      ];
      row.alignment = { horizontal: "center", vertical: "middle" };

      const team1Color = getTeamColor(m.team1);
      const team2Color = getTeamColor(m.team2);

      const cellTeam1 = row.getCell(3); // C
      const cellTeam2 = row.getCell(4); // D

      if (team1Color) {
        cellTeam1.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: team1Color },
        };
      }
      if (team2Color) {
        cellTeam2.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: team2Color },
        };
      }

      row.eachCell((cell) => {
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      });

      currentRow++;
    }

    sheet.columns = [
      { width: 20 }, { width: 10 }, { width: 20 }, { width: 20 }, { width: 12 }, { width: 10 },
    ];
  }

  // ------------------------------------------------------------------
  // Save file
  // ------------------------------------------------------------------
  const buffer = await workbook.xlsx.writeBuffer();

  const now = new Date();
  const hours = now.getHours().toString().padStart(2, "0");
  const mins = now.getMinutes().toString().padStart(2, "0");
  const day = now.getDate().toString().padStart(2, "0");
  const month = (now.getMonth() + 1).toString().padStart(2, "0");
  const year = now.getFullYear() + 543;

  const filename = `ตารางแข่งขัน_${allSport[currentSport]}_${day}-${month}-${year}_${hours}-${mins}.xlsx`;
  saveAs(new Blob([buffer]), filename);
}