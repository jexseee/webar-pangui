// app.js - Prototipo Pangui WebAR (baja-def)
const video = document.getElementById('video');
const panguiImg = document.getElementById('panguiImg');
const bubble = document.getElementById('bubble');
const locationLabel = document.getElementById('locationLabel');
const toggleCamBtn = document.getElementById('toggleCam');
const downloadLogBtn = document.getElementById('downloadLog');

let stream = null;
let cameraOn = true;
let log = {openedAt: new Date().toISOString(), events: []};

// Helper: get URL param ?loc=...
function getParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

const loc = getParam('loc') || 'Ubicación Desconocida';
locationLabel.textContent = `Lugar: ${loc}`;

// Pangui image (remota + fallback)
const remotePangui = 'https://raw.githubusercontent.com/jesus-guajardo/example-assets/main/pangui.png';
// Si no tienes esa URL, pon aquí cualquier PNG público o sube assets/fallback-pangui.png
panguiImg.src = remotePangui;
panguiImg.onerror = () => {
  panguiImg.src = 'assets/fallback-pangui.png';
};

// Mensajes por ubicación (puedes expandir este objeto)
const messages = {
  'SalaA': '¡Hola! Si tiembla, agáchate bajo los escritorios robustos y aléjate de vidrios.',
  'Entrada': 'Si hay sismo, protégete bajo la puerta y aléjate de objetos colgantes.',
  'Ubicación Desconocida': 'Recuerda: Agáchate, Cúbrete y Afírmate. Evacúa cuando pase la sacudida.'
};

bubble.textContent = messages[loc] || messages['Ubicación Desconocida'];

async function startCamera() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({video: { facingMode: 'environment' }, audio: false});
    video.srcObject = stream;
    await video.play();
    log.events.push({type:'camera_started', at: new Date().toISOString()});
  } catch (err) {
    console.error('No se pudo iniciar la cámara:', err);
    bubble.textContent = 'No se pudo acceder a la cámara. Revisa permisos.';
    log.events.push({type:'camera_error', error: String(err), at:new Date().toISOString()});
  }
}

toggleCamBtn.addEventListener('click', () => {
  if (!stream) return;
  cameraOn = !cameraOn;
  stream.getVideoTracks().forEach(t => t.enabled = cameraOn);
  toggleCamBtn.textContent = cameraOn ? 'Pausar cámara' : 'Reanudar cámara';
  log.events.push({type:'camera_toggle', on:cameraOn, at:new Date().toISOString()});
});

downloadLogBtn.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(log, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pangui-log-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

// Register service worker (offline)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(reg => {
      console.log('SW registrado:', reg);
    }).catch(err => console.warn('SW fallo:', err));
  });
}

// Small UX: on click overlay show/hide bubble
document.getElementById('overlay').addEventListener('click', () => {
  bubble.style.display = (bubble.style.display === 'none') ? 'block' : 'none';
});

startCamera();
