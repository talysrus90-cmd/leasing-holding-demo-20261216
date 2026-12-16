(() => {
  'use strict';
  const url = new URL('/leasing-holding-demo-20261216/', location.href);
  const link = document.getElementById('lh-qr-url');
  const canvas = document.getElementById('lh-preview-qr');
  link.textContent = url.href;
  if (!['http:', 'https:'].includes(url.protocol)) return;
  if (typeof window.qrcode !== 'function') return;
  const qr = window.qrcode(0, 'M');
  qr.addData(url.href);
  qr.make();
  const context = canvas.getContext('2d');
  if (!context) return;
  const modules = qr.getModuleCount();
  const unit = Math.max(1, Math.floor(220 / (modules + 8)));
  canvas.width = canvas.height = (modules + 8) * unit;
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#122942';
  for (let row = 0; row < modules; row++) {
    for (let column = 0; column < modules; column++) {
      if (qr.isDark(row, column)) context.fillRect((column + 4) * unit, (row + 4) * unit, unit, unit);
    }
  }
  canvas.hidden = false;
})();
