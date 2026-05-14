// ===== ① 전역 변수 =====
let stream = null;
let photos = [];
let currentTheme = 'classic';

// 테마 정의 (배경색, 글자색, 액센트색)
const themes = {
  classic: { bg: '#FFFFFF', text: '#1D1D1F', accent: '#E91E63' },
  pink:    { bg: '#FFB6C1', text: '#FFFFFF', accent: '#C2185B' },
  black:   { bg: '#1A1A1A', text: '#FFD700', accent: '#FFD700' },
  pastel:  { bg: '#FFF5E1', text: '#8B4513', accent: '#D2691E' }
};

// ===== ② 페이지 로드되면 카메라 자동 시작 =====
async function initCamera() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 },
      audio: false
    });
    document.getElementById('video').srcObject = stream;
  } catch (err) {
    alert('카메라 권한이 필요합니다. 브라우저에서 카메라를 허용해주세요.');
    console.error(err);
  }
}

// ===== ③ 테마 선택 =====
function selectTheme(name) {
  currentTheme = name;

  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  event.target.classList.add('active');
}

// ===== ④ 메인: 4컷 찍기 시작 =====
async function start4Cuts() {
  const startBtn = document.getElementById('startBtn');
  startBtn.disabled = true;
  startBtn.textContent = '찍는 중...';

  photos = [];
  resetPreviews();

  // 결과 영역 숨기기
  document.getElementById('resultArea').style.display = 'none';

  for (let i = 0; i < 4; i++) {
    await countdown(3);

    const photoUrl = takeOnePhoto();
    photos.push(photoUrl);

    showPreview(i, photoUrl);

    await sleep(500);
  }

  composeFinalImage();

  document.getElementById('resultArea').style.display = 'block';

  startBtn.disabled = false;
  startBtn.textContent = '📸 4컷 찍기 시작';

  // 결과 영역으로 부드럽게 스크롤
  setTimeout(() => {
    document.getElementById('resultArea').scrollIntoView({ behavior: 'smooth' });
  }, 100);
}

// ===== 헬퍼: 카운트다운 표시 =====
async function countdown(seconds) {
  const el = document.getElementById('countdown');

  for (let i = seconds; i > 0; i--) {
    el.textContent = i;
    el.classList.remove('show');
    void el.offsetWidth;  // 강제 리플로우 (애니메이션 재시작 트릭)
    el.classList.add('show');
    await sleep(1000);
  }

  el.classList.remove('show');
  el.textContent = '';
}

// ===== 헬퍼: 잠시 대기 =====
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ===== ⑤ 사진 1장 찍기 =====
function takeOnePhoto() {
  const video = document.getElementById('video');
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0);

  return canvas.toDataURL('image/jpeg', 0.85);
}

// ===== 미리보기 표시 =====
function showPreview(index, photoUrl) {
  const slot = document.getElementById('slot-' + index);
  slot.classList.add('filled');
  slot.innerHTML = `<img src="${photoUrl}" alt="사진${index + 1}">`;
}

// ===== 미리보기 초기화 =====
function resetPreviews() {
  for (let i = 0; i < 4; i++) {
    const slot = document.getElementById('slot-' + i);
    slot.classList.remove('filled');
    slot.innerHTML = `<span>${i + 1}</span>`;
  }
}

// ===== ⑥ 4장 합성 → 인생네컷 =====
function composeFinalImage() {
  const canvas = document.getElementById('finalCanvas');
  const ctx = canvas.getContext('2d');

  canvas.width = 400;
  canvas.height = 1200;

  const theme = themes[currentTheme];

  // 배경
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 사진 4장 배치 좌표
  const positions = [
    { x: 20, y: 20,   w: 360, h: 240 },
    { x: 20, y: 280,  w: 360, h: 240 },
    { x: 20, y: 540,  w: 360, h: 240 },
    { x: 20, y: 800,  w: 360, h: 240 }
  ];

  // 비동기 이미지 로드 후 그리기
  let loadedCount = 0;
  photos.forEach((photoUrl, i) => {
    const img = new Image();
    img.onload = () => {
      const pos = positions[i];
      ctx.drawImage(img, pos.x, pos.y, pos.w, pos.h);

      loadedCount++;
      if (loadedCount === 4) {
        drawText(ctx, theme);
      }
    };
    img.src = photoUrl;
  });
}

// ===== 텍스트 그리기 =====
function drawText(ctx, theme) {
  // 로고
  ctx.fillStyle = theme.accent;
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LIFE 4 CUTS', 200, 1090);

  // 날짜
  ctx.fillStyle = theme.text;
  ctx.font = '16px sans-serif';
  ctx.fillText(new Date().toLocaleDateString('ko-KR'), 200, 1120);

  // 하단 강조선
  ctx.fillStyle = theme.accent;
  ctx.fillRect(150, 1140, 100, 3);
}

// ===== ⑦ 다운로드 =====
function downloadResult() {
  const canvas = document.getElementById('finalCanvas');
  const link = document.createElement('a');
  link.download = `life4cuts-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// ===== ⑧ 다시 찍기 =====
function reset() {
  photos = [];
  resetPreviews();
  document.getElementById('resultArea').style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== 페이지 로드 시 자동 실행 =====
initCamera();
