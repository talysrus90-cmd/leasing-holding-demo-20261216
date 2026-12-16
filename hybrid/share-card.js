(() => {
  "use strict";
  window.HybridShareCard = function renderCard({ brand, title, figures, note }) {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 560;
    const ctx = canvas.getContext("2d");
    if (!ctx) return Promise.resolve(null);
    ctx.fillStyle = "#10233a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffc76c";
    ctx.fillRect(56, 58, 60, 6);
    ctx.fillStyle = "#ffffff";
    ctx.font = "600 26px system-ui, sans-serif";
    ctx.fillText(brand, 56, 112);
    ctx.font = "750 51px system-ui, sans-serif";
    ctx.fillText(title, 56, 184, 968);
    const spacing = figures.length === 2 ? 494 : 320;
    figures.forEach(({ label, value }, i) => {
      const x = 56 + spacing * i;
      ctx.fillStyle = "#1e3854";
      ctx.fillRect(x, 242, spacing - 20, 169);
      ctx.fillStyle = "#ffffff";
      ctx.font = "23px system-ui, sans-serif";
      ctx.fillText(label, x + 23, 296, spacing - 66);
      ctx.fillStyle = "#ffc76c";
      ctx.font = "740 38px system-ui, sans-serif";
      ctx.fillText(value, x + 23, 359, spacing - 66);
    });
    ctx.fillStyle = "#e0e9f2";
    ctx.font = "22px system-ui, sans-serif";
    ctx.fillText(note, 56, 487, 966);
    return new Promise(resolve => canvas.toBlob(resolve, "image/png"));
  };
})();
