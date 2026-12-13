// Camera is an optional input method. Receiving still requires explicit confirmation.
(() => {
  const input = document.getElementById('match-ref') || document.getElementById('m-match-ref');
  if (!input) return;
  const field = input.closest('.field');
  const button = document.createElement('button');
  const status = document.createElement('small');
  const video = document.createElement('video');
  const translate = (text) => typeof t === 'function' ? t(text) : text;
  button.type = 'button';
  button.className = 'btn btn-sm';
  button.textContent = translate('Quét bằng camera');
  status.setAttribute('role', 'status');
  video.playsInline = true;
  video.muted = true;
  video.hidden = true;
  video.style.maxWidth = '100%';
  field.append(button, status, video);

  let active = null;
  function stop() {
    const scan = active;
    active = null;
    scan?.stream?.getTracks().forEach(track => track.stop());
    video.srcObject = null;
    video.hidden = true;
    button.textContent = translate('Quét bằng camera');
  }

  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  button.addEventListener('click', async () => {
    if (active) {
      stop();
      status.textContent = '';
      return;
    }
    if (!window.BarcodeDetector || !navigator.mediaDevices?.getUserMedia) {
      status.textContent = translate('Trình duyệt chưa hỗ trợ quét camera. Hãy nhập mã hoặc dùng máy quét.');
      return;
    }
    const scan = {};
    active = scan;
    button.textContent = translate('Dừng camera');
    status.textContent = translate('Đưa mã QR hoặc barcode vào khung hình.');
    try {
      const supported = await BarcodeDetector.getSupportedFormats();
      const formats = ['qr_code', 'code_128', 'code_39', 'ean_13', 'ean_8'].filter(format => supported.includes(format));
      if (active !== scan) return;
      if (!formats.length) throw new Error('No supported formats');
      const detector = new BarcodeDetector({formats});
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {facingMode: {ideal: 'environment'}}, audio: false,
      });
      if (active !== scan) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      scan.stream = stream;
      video.srcObject = stream;
      video.hidden = false;
      await video.play();
      while (active === scan && input.getClientRects().length) {
        const codes = await detector.detect(video);
        if (active !== scan) return;
        const code = codes.length === 1 && codes[0].rawValue?.trim();
        if (code) {
          stop();
          input.value = code;
          input.dispatchEvent(new Event('change', {bubbles: true}));
          status.textContent = translate('Đã đọc mã. Kiểm tra mã trước khi đối chiếu.');
          input.focus();
          return;
        }
        await new Promise(resolve => setTimeout(resolve, 180));
      }
      if (active === scan) stop();
    } catch {
      if (active !== scan) return;
      stop();
      status.textContent = translate('Không quét được bằng camera. Hãy nhập mã hoặc dùng máy quét.');
    }
  });
})();
