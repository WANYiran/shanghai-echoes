// 取景区域只在本机使用。预览结束立即关闭媒体轨道，照片确认后才交给手记/合影。
let capture = null;
function captureButtons(target) {
  return `${btn('shoot', cameraGlyph + ' 拍照', 'shoot', target)}${upload(target, '相册')}`;
}
async function usePhoto(target, url, session = null) {
  if (target === 'snap') {
    draft.photo = url;
    delete draft.staging;
    delete draft.composite;
    if (session && !session.model.hide) {
      const { x, y, h } = session.model;
      draft.staging = { x, y, h };
      draft.composite = session.result;
    }
    $('preview').src = draft.composite || url;
    $('photoDraft').hidden = false;
    $('photoDraft').scrollIntoView({ block: 'nearest' });
    positionEntry();
  } else {
    if (session) {
      const { x, y, h, gx, gy } = session.model;
      Object.assign(composition, { x, y, h, gx, gy });
      $('size').value = Math.round(h * 100);
    }
    composition.src = url;
    composition.example = false;
    await paintPortrait();
  }
}
function stopLens(session) {
  if (!session) return;
  session.stream?.getTracks().forEach((track) => track.stop());
  session.stream = null;
  session.video.srcObject = null;
}
function closeLens() {
  stopLens(capture);
  capture = null;
}
function cancelCapture() {
  closeLens();
  $('modal').close();
}
function drawLive() {
  const el = $('livePeople'),
    m = capture.model,
    c = el.getContext('2d');
  c.clearRect(0, 0, 900, 977);
  if (!m.hide) paintPeople(c, m);
  el.style.pointerEvents = m.hide ? 'none' : 'auto';
}
function toggleBoy() {
  const m = capture.model;
  m.hide = !m.hide;
  drawLive();
  $('liveTools').querySelector('[data-act=showBoy]').textContent = m.hide ? '带上阿生' : '只拍街景';
  $('liveSize').disabled = m.hide;
}
async function startCapture(target, facing = 'environment', previous = null) {
  if (recording) return toast('请先结束录音，再拍照。');
  stopNarration();
  closeLens();
  const p = places[current];
  const model = previous || {
    ...(target === 'portrait'
      ? composition
      : { x: p.pose[0], y: p.pose[1], h: p.pose[2], poseId: current, ...draft.staging }),
    example: false,
  };
  const hint = target === 'portrait' ? p.tip : `${clues[current].street} · 拖动阿生，给街景留点空。`;
  popup(`<div class="viewfinder"><div class="between"><h2>和阿生一起拍</h2>${btn('cancelCapture', '×', 'icon')}</div>
 <div class="liveFrame portraitFrame"><video id="liveCamera" autoplay muted playsinline></video><img id="still" hidden alt="照片预览"><canvas id="livePeople" width="900" height="977" hidden aria-label="拖动调整人物站位"></canvas><span id="lensStatus" role="status">正在打开相机…</span></div>
 <p>${hint}</p><div class="tools" id="liveTools" hidden><label for="liveSize">人物大小</label><input type="range" id="liveSize" min="26" max="95" value="${Math.round(model.h * 100)}">${target === 'snap' ? btn('showBoy', model.hide ? '带上阿生' : '只拍街景', 'under') : ''}</div><div class="actionline" id="shutterBar">${btn('flipLens', '切换镜头', 'outline')}${btn('shutter', '拍摄', 'solid hot')}</div></div>`);
  const session = { target, facing, model, video: $('liveCamera'), stream: null, photo: null };
  capture = session;
  const bar = $('shutterBar'),
    status = $('lensStatus');
  bar.querySelectorAll('button').forEach((b) => (b.disabled = true));
  try {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1440 } },
      audio: false,
    });
    if (capture !== session || !$('modal').open) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    session.stream = stream;
    session.video.srcObject = stream;
    [model.boy, model.companion] = await Promise.all([
      loadPic(poseArt(model.poseId)),
      model.guest ? loadPic(guestArt(model.guest)) : null,
      session.video.play(),
    ]);
    if (capture !== session) return;
    if (session.video.requestVideoFrameCallback) {
      await new Promise((resolve) => {
        const limit = setTimeout(resolve, 1500);
        session.video.requestVideoFrameCallback(() => {
          clearTimeout(limit);
          resolve();
        });
      });
    }
    if (session.video.readyState < 2 || !session.video.videoWidth) throw new Error('empty frame');
    if (capture !== session) return;
    $('livePeople').hidden = false;
    $('liveTools').hidden = false;
    bindPeople($('livePeople'), model, drawLive);
    $('liveSize').disabled = !!model.hide;
    $('liveSize').oninput = (e) => {
      model.h = e.target.value / 100;
      drawLive();
    };
    drawLive();
    status.hidden = true;
    bar.querySelectorAll('button').forEach((b) => (b.disabled = false));
  } catch (error) {
    if (capture !== session) return;
    stopLens(session);
    status.textContent =
      error.name === 'NotAllowedError'
        ? '相机未获授权。请在浏览器中允许相机权限，或从相册选图。'
        : !window.isSecureContext
          ? '这个地址无法直接预览相机，请使用 HTTPS 或系统相机。'
          : '暂时无法打开镜头，试试系统相机或相册。';
    bar.innerHTML = `${btn('nativePhoto', '系统相机', 'outline')}${btn('albumPhoto', '打开相册', 'solid hot')}`;
  }
}
function shutter() {
  const { video } = capture;
  if (!video.videoWidth || !video.videoHeight) return;
  const ratio = 900 / 977,
    ctx = canvas(900, 977);
  const width = Math.min(video.videoWidth, video.videoHeight * ratio),
    height = width / ratio;
  ctx.drawImage(
    video,
    (video.videoWidth - width) / 2,
    (video.videoHeight - height) / 2,
    width,
    height,
    0,
    0,
    900,
    977,
  );
  capture.photo = ctx.canvas.toDataURL('image/jpeg', 0.94);
  ctx.drawImage($('livePeople'), 0, 0);
  capture.result = ctx.canvas.toDataURL('image/jpeg', 0.94);
  stopLens(capture);
  video.hidden = true;
  $('livePeople').hidden = true;
  $('liveTools').hidden = true;
  $('still').src = capture.result;
  $('still').hidden = false;
  $('shutterBar').innerHTML =
    btn('retake', '重拍', 'outline') + btn('acceptPhoto', '使用照片', 'solid hot');
}
async function acceptPhoto() {
  const session = capture;
  cancelCapture();
  await usePhoto(session.target, session.photo, session);
}
function captureFallback(native) {
  const target = capture.target;
  cancelCapture();
  const input = $(target);
  if (native) input.setAttribute('capture', 'environment');
  else input.removeAttribute('capture');
  input.click();
}
window.addEventListener('pagehide', () => {
  if (capture) cancelCapture();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && capture) cancelCapture();
});
