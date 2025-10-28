import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver'

export async function exportFootballExcel(players: any) {
  // สร้าง workbook และ worksheet
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('ฟุตบอล');

  // กำหนดความกว้างของคอลัมน์
  sheet.columns = [
    { header: 'ทีม', key: 'team', width: 15 },
    { header: 'ชื่อ-นามสกุล', key: 'name', width: 25 },
    { header: 'ห้อง', key: 'class', width: 10 },
    { header: 'เลขที่', key: 'number', width: 10 },
    { header: 'รหัสนักเรียน', key: 'student_id', width: 15 }
  ];

  // แถวหัวข้อใหญ่ (เช่น “การแข่งขันฟุตบอล ระดับ ม.ปลาย”)
  const title = 'การแข่งขันฟุตบอล ระดับ ม.ปลาย';
  sheet.mergeCells('A1:E1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = title;
  titleCell.font = { size: 16, bold: true };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };

  // แถวหัวตาราง
  const headerRow = sheet.getRow(2);
  headerRow.values = ['ทีม', 'ชื่อ-นามสกุล', 'ห้อง', 'เลขที่', 'รหัสนักเรียน'];
  headerRow.font = { bold: true, size: 13 };
  headerRow.alignment = { horizontal: 'center', vertical: 'middle' };
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFD9D9D9' }
    };
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' }
    };
  });

  // เพิ่มข้อมูลนักเรียนแต่ละแถว
  players.forEach((player, index) => {
    const row = sheet.addRow({
      team: player.team,
      name: player.name,
      class: player.class,
      number: player.number,
      student_id: player.student_id
    });

    row.alignment = { vertical: 'middle', horizontal: 'center' };
    row.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
  });

  // สร้าง buffer และให้ดาวน์โหลดไฟล์
  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), 'ฟุตบอล.xlsx');
}
