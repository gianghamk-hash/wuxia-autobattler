import { App } from './core/App.js';
function showFailure(error) {
  console.error('[Võ Lâm] Không thể khởi động:', error);
  const status = document.getElementById('boot-status');
  if (status) {
    status.hidden = false;
    status.textContent = `Chưa thể mở game: ${error?.message ?? error}. Hãy tải lại trang; bản lưu chưa bị xóa.`;
  }
}
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (ev) => {
    const msg = ev?.reason?.message || String(ev?.reason || 'Lỗi bất ngờ');
    console.error('[Võ Lâm] Unhandled rejection:', ev?.reason);
    const toast = document.getElementById('app-message');
    if (toast) toast.textContent = `Phát hiện lỗi tạm thời (${msg}). Bản lưu của bạn vẫn an toàn.`;
  });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js?v=6.6').catch(() => {});
    });
  }
}
try { new App().init().catch(showFailure); } catch (error) { showFailure(error); }
