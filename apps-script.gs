/** @OnlyCurrentDoc Chỉ xin quyền trên đúng Sheet này */
// Dán vào Tiện ích mở rộng > Apps Script của một Google Sheet. Hướng dẫn: README.md
const json = (data) => ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
// Dấu ' ở đầu để Sheet không chạy nội dung của khách như công thức
const text = (value, max) => "'" + String(value || '').trim().slice(0, max);

function doPost(e) {
  const p = e.parameter;
  if (!(p.name || '').trim()) return json({ ok: false });
  const book = SpreadsheetApp.getActive();
  const rsvp = book.getSheetByName('Tham dự') || book.insertSheet('Tham dự');
  if (!rsvp.getLastRow()) rsvp.appendRow(['Lúc gửi', 'Họ tên', 'Ở đâu', 'Tham dự', 'Số người', 'Lời nhắn', 'Điện thoại']);
  const coming = p.attending === 'Sẽ đến';
  rsvp.appendRow([new Date(), text(p.name, 80), text(p.place, 20), coming ? 'Sẽ đến' : 'Xin vắng', coming ? Number(p.guests) || 1 : 0, text(p.message, 500), text(p.phone, 20)]);
  return json({ ok: true });
}
