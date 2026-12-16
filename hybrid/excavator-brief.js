(() => {
  'use strict';
  const type = document.getElementById('lh-machine-type');
  const condition = document.getElementById('lh-machine-condition');
  const request = document.getElementById('lh-excavator-request');
  const status = document.getElementById('lh-brief-status');
  function update() {
    const model = [type.value, condition.value].filter(Boolean).join(', ');
    const url = new URL(request.href);
    url.hash = 'request?' + new URLSearchParams({model});
    request.href = url.href;
    status.textContent = 'Для подбора: ' + model + '.';
  }
  type.addEventListener('change', update);
  condition.addEventListener('change', update);
  addEventListener('pageshow', update);
})();
