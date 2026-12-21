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
  const container = input.closest('.field-stack') || field;
  container.append(button, status, video);

  let zxingLoading;
  async function createDetector() {
    const wanted = ['qr_code', 'code_128', 'code_39', 'ean_13', 'ean_8'];
    if (window.BarcodeDetector) {
      try {
        const supported = await window.BarcodeDetector.getSupportedFormats();
        if (wanted.every(format => supported.includes(format))) {
          return new window.BarcodeDetector({formats: wanted});
        }
      } catch {
        // Some browsers expose the API without a decoder for these formats.
      }
    }
    zxingLoading ??= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/static/vendor/zxing-0.21.3.min.js';
      script.onload = () => window.ZXing ? resolve(window.ZXing) : reject(new Error('ZXing unavailable'));
      script.onerror = reject;
      document.head.append(script);
    }).catch(error => {
      zxingLoading = null;
      throw error;
    });
    const zx = await zxingLoading;
    const reader = new zx.MultiFormatReader();
    reader.setHints(new Map([[zx.DecodeHintType.POSSIBLE_FORMATS, wanted.map(format => zx.BarcodeFormat[format.toUpperCase()])]]));
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', {willReadFrequently: true});
    return {
      detect(source) {
        if (!source.videoWidth || !source.videoHeight) return [];
        const scale = Math.min(1, 800 / Math.max(source.videoWidth, source.videoHeight));
        const width = Math.round(source.videoWidth * scale);
        const height = Math.round(source.videoHeight * scale);
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        context.drawImage(source, 0, 0, width, height);
        const pixels = context.getImageData(0, 0, width, height).data;
        const luma = new Uint8ClampedArray(width * height);
        for (let i = 0; i < luma.length; i++) {
          const offset = i * 4;
          luma[i] = (pixels[offset] + 2 * pixels[offset + 1] + pixels[offset + 2]) >> 2;
        }
        try {
          const source = new zx.RGBLuminanceSource(luma, width, height);
          const bitmap = new zx.BinaryBitmap(new zx.HybridBinarizer(source));
          return [{rawValue: reader.decodeWithState(bitmap).getText()}];
        } catch (error) {
          if (error instanceof zx.NotFoundException || error instanceof zx.ChecksumException ||
              error instanceof zx.FormatException) return [];
          throw error;
        }
      },
    };
  }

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
    if (!navigator.mediaDevices?.getUserMedia) {
      status.textContent = translate('Trình duyệt chưa hỗ trợ quét camera. Hãy nhập mã hoặc dùng máy quét.');
      return;
    }
    const scan = {};
    active = scan;
    button.textContent = translate('Dừng camera');
    status.textContent = translate('Đưa mã QR hoặc barcode vào khung hình.');
    try {
      const detector = await createDetector();
      if (active !== scan) return;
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
