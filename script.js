// Dán URL web app của Google Apps Script vào đây (xem README.md).
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbzxzCZEjR8gIs-fZRHxaxPv1oMm-CuqdJHHy3LwWeq9FU8Db9ITFqqJiiXiEUlxcIO0/exec';
// Hộp quà mừng: điền ngân hàng, số tài khoản; qr là đường dẫn ảnh, ví dụ 'assets/qr-co-dau.png'. Bên nào bỏ trống thì không hiện.
const GIFTS = [
  { who: 'Cô dâu', name: 'VÕ THỊ PHƯƠNG TRINH', bank: '', account: '', qr: '' },
  { who: 'Chú rể', name: 'PHẠM MINH NHẬT', bank: 'MB Bank', account: '', qr: 'assets/qr-chu-re.png' },
];
const PARTY = new Date('2027-01-10T11:00:00+07:00');

const $ = (id) => document.getElementById(id);

// Mỗi khách một liên kết riêng: index.html?khach=Anh Tuấn
const guest = new URLSearchParams(location.search).get('khach')?.trim().slice(0, 80);
if (guest) {
  document.querySelectorAll('[data-guest]').forEach((el) => { el.textContent = guest; });
  document.querySelector('input[name=name]').value = guest;
}

// Bìa thiệp
document.body.classList.add('closed', 'locked');
$('main').inert = true;
scrollTo(0, 0);
// Hộp quà mừng
const gifts = GIFTS.filter((g) => g.account || g.qr);
$('gift').hidden = !gifts.length;
const add = (parent, tag, props) => parent.appendChild(Object.assign(document.createElement(tag), props));
for (const g of gifts) {
  const item = add($('gift-list'), 'section', {});
  add(item, 'h3', { textContent: `${g.who} ${g.name}` });
  if (g.qr) add(item, 'img', { src: g.qr, alt: `Mã QR chuyển khoản cho ${g.name}`, loading: 'lazy' });
  if (g.bank) add(item, 'p', { textContent: g.bank });
  if (g.account) {
    add(item, 'p', { textContent: g.account, className: 'account' });
    const copy = add(item, 'button', { type: 'button', className: 'btn', textContent: 'Sao chép số tài khoản' });
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(g.account.replace(/\s/g, '')); copy.textContent = 'Đã sao chép'; }
      catch { copy.textContent = 'Nhấn giữ số tài khoản để sao chép'; }
    };
  }
}
const giftBox = $('gift-open');
const giftDialog = $('gift-dialog');
giftBox.onclick = () => {
  giftBox.classList.add('open');
  // Chờ nắp hộp bật lên rồi mới hiện bảng
  setTimeout(() => { if (!giftDialog.open) giftDialog.showModal(); }, 650);
};
$('gift-close').onclick = () => giftDialog.close();
giftDialog.onclick = (e) => { if (e.target === giftDialog) giftDialog.close(); };
giftDialog.onclose = () => giftBox.classList.remove('open');

// Chặn lưu ảnh và mở công cụ kiểm tra. Chỉ ngăn thao tác thông thường: trình duyệt nào cũng còn cách khác để xem mã.
// Ô nhập và số tài khoản vẫn dùng được bình thường
document.addEventListener('contextmenu', (e) => { if (!e.target.closest('input, textarea, .account')) e.preventDefault(); });
document.addEventListener('dragstart', (e) => e.preventDefault());
document.addEventListener('keydown', (e) => {
  const cmd = e.ctrlKey || e.metaKey;
  const devtools = e.key === 'F12' || (cmd && (e.shiftKey || e.altKey) && ['KeyI', 'KeyJ', 'KeyC', 'KeyK'].includes(e.code));
  if (devtools || (cmd && ['KeyU', 'KeyS'].includes(e.code))) e.preventDefault();
});

// Hiệu ứng: nội dung hiện dần khi cuộn tới, cánh hoa rơi. Tắt khi máy đặt "giảm chuyển động"
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealed = calm ? [] : document.querySelectorAll('.panel > :not(.petal), .plain > *, .plaque, footer > *');
revealed.forEach((el) => el.classList.add('reveal'));
const observer = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    target.classList.add('in');
    observer.unobserve(target);
  }
}, { rootMargin: '0px 0px -8% 0px' });

if (!calm) {
  const layer = document.createElement('div');
  layer.className = 'petals';
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 12; i++) {
    const petal = document.createElement('i');
    const size = 10 + Math.random() * 9;
    petal.style.cssText = `left:${(i + Math.random()) * 100 / 12}%;width:${size}px;height:${size * 1.25}px;--drift:${Math.random() * 160 - 80}px;animation-duration:${10 + Math.random() * 7}s;animation-delay:${Math.random() * 9}s`;
    layer.append(petal);
  }
  document.body.append(layer);
}

// Nhạc nền
const music = $('music');
music.volume = .6;
// Trình duyệt chặn tự phát thì chờ lần chạm đầu tiên. iPhone không báo click khi chạm vào chữ, ảnh nên cần touchend
const gestures = ['pointerdown', 'touchend', 'click', 'keydown'];
let waiting = true;
function startMusic(e) {
  if (e && $('music-btn').contains(e.target)) return; // nút nhạc tự xử lý
  music.play().then(stopWaiting, () => {}); // bị chặn thì chờ lần chạm sau
}
function stopWaiting() {
  waiting = false;
  $('music-btn').classList.remove('ask');
  gestures.forEach((g) => document.removeEventListener(g, startMusic));
}
$('music-btn').onclick = () => { stopWaiting(); if (music.paused) music.play().catch(console.error); else music.pause(); };
music.onplay = music.onpause = () => $('music-btn').setAttribute('aria-pressed', !music.paused);
// Rời trang thì tạm dừng, quay lại thì phát tiếp
let resume = document.hidden;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { resume = !music.paused; music.pause(); } else if (resume) music.play().catch(console.error);
});
gestures.forEach((g) => document.addEventListener(g, startMusic));
if (!document.hidden) startMusic();

const cover = $('cover');
function openCard() {
  if (cover.classList.contains('gone')) return;
  cover.classList.add('gone');
  document.body.classList.remove('closed');
  $('main').inert = false;
  revealed.forEach((el) => observer.observe(el));
  if (waiting) startMusic();
  setTimeout(() => {
    // Giữ trang đứng yên tới khi bìa trượt xong, để đà cuộn không lướt qua ảnh cưới
    document.body.classList.remove('locked');
    // Lăn chuột không đủ để trình duyệt cho phát nhạc, nên nhắc khách bấm
    if (waiting && music.paused) $('music-btn').classList.add('ask');
  }, 900);
}
$('open').onclick = openCard;

// Cuộn xuống hoặc vuốt lên cũng mở thiệp; màn hình thấp thì phải cuộn hết bìa trước
const atEnd = () => cover.scrollTop + cover.clientHeight >= cover.scrollHeight - 2;
cover.addEventListener('wheel', (e) => { if (e.deltaY > 0 && atEnd()) openCard(); }, { passive: true });
// Bìa vừa màn hình thì không để trình duyệt coi vuốt là cuộn, nhờ vậy nhấc tay lên là được phép phát nhạc
const fitCover = () => { cover.style.touchAction = cover.scrollHeight > cover.clientHeight ? '' : 'pinch-zoom'; };
new ResizeObserver(fitCover).observe(cover);
new ResizeObserver(fitCover).observe(cover.firstElementChild);
let swipeFrom = null;
cover.addEventListener('touchstart', (e) => { swipeFrom = e.touches.length === 1 && atEnd() ? e.touches[0].clientY : null; }, { passive: true });
cover.addEventListener('touchmove', (e) => { if (swipeFrom !== null && swipeFrom - e.touches[0].clientY > 30) openCard(); }, { passive: true });
document.addEventListener('keydown', (e) => { if (['ArrowDown', 'PageDown', 'End'].includes(e.key) && atEnd()) openCard(); });

// Lịch tháng 1/2027: ngày 1 là thứ Sáu nên có 4 ô trống
const cells = [...Array(4).fill(''), ...Array.from({ length: 31 }, (_, i) => i + 1)];
while (cells.length) {
  const row = $('days').insertRow();
  for (const day of cells.splice(0, 7)) {
    const cell = row.insertCell();
    cell.textContent = day;
    if (day === 4) { cell.className = 'mass'; cell.title = 'Hôn lễ'; }
    if (day === 10) { cell.className = 'wed'; cell.title = 'Tiệc cưới'; }
  }
}

// Đếm ngược
const units = $('countdown').querySelectorAll('b');
function tick() {
  const s = Math.floor((PARTY - Date.now()) / 1000);
  if (s <= 0) {
    clearInterval(timer);
    $('countdown').classList.add('done');
    $('countdown').textContent = 'Ngày vui đã đến!';
    return;
  }
  [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
    .forEach((n, i) => { units[i].textContent = n; });
}
const timer = setInterval(tick, 1000);
tick();

// Xác nhận tham dự
const form = $('rsvp-form');
form.onsubmit = async (e) => {
  e.preventDefault();
  const status = form.querySelector('.status');
  const button = form.querySelector('.btn');
  if (!ENDPOINT) {
    status.textContent = 'Chưa gửi được: thiệp chưa kết nối nơi nhận. Bạn vui lòng nhắn trực tiếp cho cô dâu chú rể.';
    return;
  }
  button.disabled = true;
  status.textContent = 'Đang gửi…';
  try {
    const res = await fetch(ENDPOINT, { method: 'POST', body: new URLSearchParams(new FormData(form)) });
    if (!(await res.json()).ok) throw new Error('rejected');
    status.textContent = 'Đã gửi phản hồi. Cảm ơn quý khách!';
  } catch {
    status.textContent = 'Chưa gửi được. Bạn kiểm tra mạng rồi bấm gửi lại nhé.';
  }
  button.disabled = false;
};
// Khách báo sẽ đến mới hỏi nơi ở và số người; khách Sài Gòn thì báo có xe đưa đón
form.onchange = () => {
  $('coming').hidden = $('coming').disabled = form.elements.attending.value !== 'Sẽ đến';
  $('ride').textContent = form.elements.place.value === 'Sài Gòn'
    ? 'Gia đình chúng tôi có xe đưa đón quý khách từ Sài Gòn. Mời quý khách tập trung tại điểm hẹn để cùng về chung vui, tan tiệc xe sẽ đưa quý khách trở lại Sài Gòn. Điểm hẹn và giờ xe chạy sẽ được báo trước.'
    : '';
};
// Tải lại trang, trình duyệt có thể tự chọn lại câu trả lời cũ mà không báo
addEventListener('pageshow', form.onchange);
