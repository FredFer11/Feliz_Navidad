// ------------------------------------------------------
// Cargar el SVG y animar sus trazos (Papá Noel)
// ------------------------------------------------------
fetch('Img/papanuel.svg')
  .then(res => res.text())
  .then(svgText => {
    const container = document.getElementById('tree-container');
    container.innerHTML = svgText;

    const svg = container.querySelector('svg');
    if (!svg) return;

    // --- Animación de dibujo en cada path ---
    const allPaths = Array.from(svg.querySelectorAll('path'));

    allPaths.forEach(path => {
      const length = path.getTotalLength();
      path.style.stroke = '#222';
      path.style.strokeWidth = '2.2';
      path.style.fillOpacity = '0';
      path.style.strokeDasharray = length;
      path.style.strokeDashoffset = length;
      path.style.transition = 'none';
    });

    // Forzar reflow
    setTimeout(() => {
      allPaths.forEach((path, i) => {
        path.style.transition =
          `stroke-dashoffset 0.6s cubic-bezier(.77,0,.18,1) ${i * 0.02}s, 
           fill-opacity 0.35s ${0.9 + i * 0.08}s`;

        path.style.strokeDashoffset = 0;

        // Luego de dibujar, llenar
        setTimeout(() => {
          path.style.fillOpacity = '1';
          path.style.stroke = '';
          path.style.strokeWidth = '';
        }, 1200 + i * 80);
      });

      // --- Movimiento final (en móviles baja + escala) ---
      const totalDuration = 1200 + (allPaths.length - 1) * 80 + 500;

      setTimeout(() => {
        svg.classList.add('move-and-scale');

        // Mostrar texto + nieve + cuenta + música
        setTimeout(() => {
          showDedicationText();
          startFloatingObjects();
          showCountdown();
          playBackgroundMusic();
        }, 1200);

      }, totalDuration);

    }, 50);
  });


// ------------------------------------------------------
// Funciones utilitarias
// ------------------------------------------------------
function getURLParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}


// ------------------------------------------------------
// Texto de dedicatoria con efecto máquina de escribir
// ------------------------------------------------------
function showDedicationText() {
  let text = getURLParam('text');

if (!text) {
  text = `En esta Navidad deseo que la paz, la alegría y la esperanza llenen tu corazón.\n\nQue cada luz y cada momento especial te recuerden que siempre hay motivos para sonreír.\n\nQue estas fiestas te regalen momentos de unión, tranquilidad y mucha felicidad.`;
} else {
  text = decodeURIComponent(text).replace(/\\n/g, '\n');
}


  const container = document.getElementById('dedication-text');
  container.classList.add('typing');

  let i = 0;
  function type() {
    if (i <= text.length) {
      container.textContent = text.slice(0, i);
      i++;
      setTimeout(type, text[i - 2] === '\n' ? 350 : 42);
    } else {
      setTimeout(showSignature, 500);
    }
  }
  type();
}


// ------------------------------------------------------
// Firma animada
// ------------------------------------------------------
function showSignature() {
  const dedication = document.getElementById('dedication-text');
  let signature = dedication.querySelector('#signature');

  if (!signature) {
    signature = document.createElement('div');
    signature.id = 'signature';
    signature.className = 'signature';
    dedication.appendChild(signature);
  }

  let firma = getURLParam('firma');
  signature.textContent = firma ? decodeURIComponent(firma) : "Con cariño, FredFer";

  signature.classList.add('visible');
}


// ------------------------------------------------------
// Nieve flotante
// ------------------------------------------------------
function startFloatingObjects() {
  const container = document.getElementById('floating-objects');
  let count = 0;

  function spawn() {
    let el = document.createElement('div');
    el.className = 'floating-petal';

    // Ahora aparecen arriba
    el.style.left = `${Math.random() * 90 + 2}%`;
    el.style.top = `${-10 - Math.random() * 10}%`; 
    el.style.opacity = 0.7 + Math.random() * 0.3;

    container.appendChild(el);

    // Duración del descenso
    const duration = 6000 + Math.random() * 4000;
    const drift = (Math.random() - 0.5) * 60;

    setTimeout(() => {
      el.style.transition = `transform ${duration}ms linear, opacity 1.2s`;
      el.style.transform = `translate(${drift}px, 110vh) scale(${0.8 + Math.random() * 0.6}) rotate(${Math.random() * 360}deg)`;
      el.style.opacity = 0.2;
    }, 30);

    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, duration + 2000);

    if (count++ < 30) setTimeout(spawn, 350 + Math.random() * 500);
    else setTimeout(spawn, 1200 + Math.random() * 1200);
  }

  spawn();
}



// ------------------------------------------------------
// Cuenta regresiva
// ------------------------------------------------------
function showCountdown() {
  const container = document.getElementById('countdown');

  let start = getURLParam('start') || '2024-12-01';
  let event = getURLParam('event') || '2025-12-25';

  let startDate = new Date(start + 'T00:00:00');
  let eventDate = new Date(event + 'T00:00:00');

  function update() {
    const now = new Date();

    let diff = now - startDate;
    let days = Math.floor(diff / (1000 * 60 * 60 * 24));

    let eventDiff = eventDate - now;
    let eDays = Math.max(0, Math.floor(eventDiff / (1000 * 60 * 60 * 24)));
    let eHours = Math.max(0, Math.floor((eventDiff / (1000 * 60 * 60)) % 24));
    let eMinutes = Math.max(0, Math.floor((eventDiff / (1000 * 60)) % 60));
    let eSeconds = Math.max(0, Math.floor((eventDiff / 1000) % 60));

    container.innerHTML =
      
      `Para Navidad faltan: <b>${eDays}d ${eHours}h ${eMinutes}m ${eSeconds}s</b>`;

    container.classList.add('visible');
  }

  update();
  setInterval(update, 1000);
}


// ------------------------------------------------------
// Música de fondo
// ------------------------------------------------------
function playBackgroundMusic() {
  const audio = document.getElementById('bg-music');
  if (!audio) return;

  let musica = getURLParam('musica');
  if (musica) {
    musica = decodeURIComponent(musica).replace(/[^\w\d .\-]/g, '');
    audio.src = 'Music/' + musica;
  }

  audio.volume = 0.10;
  audio.loop = true;

  let btn = document.getElementById('music-btn');
  if (!btn) {
    btn = document.createElement('button');
    btn.id = 'music-btn';
    btn.textContent = '🔊 Música';
    btn.style.position = 'fixed';
    btn.style.bottom = '18px';
    btn.style.right = '18px';
    btn.style.zIndex = 99;
    btn.style.border = 'none';
    btn.style.padding = '10px 18px';
    btn.style.background = 'rgba(255,255,255,0.85)';
    btn.style.borderRadius = '22px';
    btn.style.fontSize = '1.1em';
    btn.style.cursor = 'pointer';
    document.body.appendChild(btn);
  }

  audio.play().catch(() => { btn.textContent = '▶️ Música'; });

  btn.onclick = () => {
    if (audio.paused) {
      audio.play();
      btn.textContent = '🔊 Música';
    } else {
      audio.pause();
      btn.textContent = '🔈 Música';
    }
  };
}

window.addEventListener('DOMContentLoaded', () => {
  playBackgroundMusic();
});
