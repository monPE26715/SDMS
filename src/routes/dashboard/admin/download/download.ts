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

/**
 * Export players into Excel file
 * @param players List of all players
 * @param fileName Custom file name (default: 'รายชื่อนักกีฬา.xlsx')
 */
export async function exportTeamBasedExcel(players: any[], currentSport: string, allSport : Record<string, string>, allSportType: Record<string, string>, fileName = "รายชื่อนักกีฬา.xlsx") {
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
        headerRow.values = ["คนที่", "รหัสนักเรียน", "เบอร์เสื้อ","ชื่อ-นามสกุล", "ห้อง", "เลขที่"];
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
