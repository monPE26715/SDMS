import ExcelJS from "exceljs";
import pkg from "file-saver";
const { saveAs } = pkg;


export interface Player {
  team: string;
  sport_id: string;
  type_id: string;
  name: string;
  class: string;
  student_id: string;
  number: string;
}

export async function exportFootballExcel(players: Player[]) {
  const workbook = new ExcelJS.Workbook();

  // 🏫 Group players by type_id
  const types = Array.from(new Set(players.map((p) => p.type_id)));

  for (const type of types) {
    const sheet = workbook.addWorksheet(type); // Create new sheet per type
    const typePlayers = players.filter((p) => p.type_id === type);

    // 🏆 Title
    sheet.mergeCells("A1:E1");
    const titleCell = sheet.getCell("A1");
    titleCell.value = `การแข่งขันฟุตบอล ระดับ ${type}`;
    titleCell.font = { size: 16, bold: true };
    titleCell.alignment = { vertical: "middle", horizontal: "center" };

    let currentRow = 3;

    // 🟢 Separate each team section
    const teams = Array.from(new Set(typePlayers.map((p) => p.team)));

    for (const team of teams) {
      // 🟣 Team header
      sheet.mergeCells(`A${currentRow}:E${currentRow}`);
      const teamCell = sheet.getCell(`A${currentRow}`);
      teamCell.value = `ทีม: ${team}`;
      teamCell.font = { bold: true, size: 14 };
      teamCell.alignment = { horizontal: "left", vertical: "middle" };
      teamCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFF2F2F2" },
      };
      currentRow++;

      // 🧾 Table header
      const headerRow = sheet.getRow(currentRow);
      headerRow.values = ["ทีม", "ชื่อ-นามสกุล", "ห้อง", "เลขที่", "รหัสนักเรียน"];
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

      // 🧍 Team members
      const teamPlayers = typePlayers.filter((p) => p.team === team);
      for (const player of teamPlayers) {
        const row = sheet.getRow(currentRow);
        row.values = [
          player.team,
          player.name,
          player.class,
          player.number,
          player.student_id,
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
        currentRow++;
      }

      // Blank row after each team
      currentRow++;
    }

    // Column widths
    sheet.columns = [
      { width: 15 },
      { width: 25 },
      { width: 10 },
      { width: 10 },
      { width: 15 },
    ];
  }

  // 💾 Save Excel
  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), "ฟุตบอล.xlsx");
}
