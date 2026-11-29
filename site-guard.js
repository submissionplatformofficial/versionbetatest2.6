/**
 * site-guard.js — ใส่ในทุก "หน้าอื่น" ที่ต้องล็อกตอนปิดเว็บไซต์
 * เช่น teacher-home.html, student-home.html, assign-history.html, submission-history.html, profile-settings.html
 *
 * วิธีใช้: เพิ่มบรรทัดนี้ใน <head> (ให้อยู่ก่อนสคริปต์อื่นของหน้า):
 *     <script src="site-guard.js"></script>
 *
 * ถ้าเว็บปิดอยู่และผู้ใช้ล็อกอินแล้ว (ไม่ใช่แอดมิน) จะเด้งกลับ index.html?closed=1 ทันที
 * (กันคนพิมพ์ URL หน้าส่งงาน/สั่งงานเข้าตรง ๆ) — ถ้าเน็ตหรือเซิร์ฟเวอร์ตอบไม่ได้ จะปล่อยผ่านเพื่อไม่ให้ระบบล่มทั้งเว็บ
 */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbzgkaA8d9v4jHKqN1Sp4K4t_NXzWMR8NqEVYhC2R6doJv0Pg6YNPF8wlAIVi2fLOSvo/exec';
  function s(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function l(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var teacher = s('loggedInTeacher') || l('savedTeacherProfile');
  var student = s('loggedInUser') || l('savedUserProfile');
  if (!teacher && !student) return;                       // ยังไม่ล็อกอิน → ไม่เกี่ยว
  try { var t = JSON.parse(teacher || 'null'); if (t && t.role === 'admin') return; } catch (e) {}  // แอดมินใช้ได้

  function closedNow(site, now) {
    if (!site || !site.mode || site.mode === 'open') return false;
    var c = Date.parse(site.closeAt || ''), o = Date.parse(site.openAt || '');
    if (!isNaN(c) && now < c) return false;
    if (!isNaN(o) && now >= o) return false;
    return true;
  }
  function kick() { location.replace('index.html?closed=1'); }

  // ตัดสินจากเซิร์ฟเวอร์เท่านั้น (ไม่ใช้แคช กันเด้งผิดพลาดเมื่อค่าเก่าค้าง)
  fetch(API + '?action=get_site_status&t=' + Date.now())
    .then(function (r) { return r.json(); })
    .then(function (r) {
      if (!r || r.status !== 'success') return;
      try { localStorage.setItem('siteStatusCache', JSON.stringify(r.site || { mode: 'open' })); } catch (e) {}
      if (closedNow(r.site, r.serverTime || Date.now())) kick();
    }).catch(function () {});
})();
