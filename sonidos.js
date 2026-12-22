/* Música y efectos generados con Web Audio; solo la risa es un archivo (jojo.mp3).
   Los navegadores no dejan sonar nada hasta que la persona toca la página. */
const Sonido = (() => {
  'use strict';
  let ctx, maestro, musica, efectos, escena, ruido;
  let activo = true;
  let alCambiar = () => {};

  const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const frecuencia = (nota) => {
    const [, letra, sostenido, octava] = nota.match(/([A-G])(#?)(\d)/);
    return 440 * 2 ** ((NOTAS[letra] + (sostenido ? 1 : 0) + (octava - 4) * 12 - 9) / 12);
  };

  /* Villancicos tradicionales, de dominio público. "nota:tiempos"; bajo: un acorde por compás de 4. */
  const CANCIONES = [
    { // Jingle Bells
      tiempo: 0.33,
      melodia: `E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4
        F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2
        E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4
        F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4`,
      bajo: 'C C C C F C G G C C C C F C G C',
    },
    { // Deck the Halls
      tiempo: 0.36,
      melodia: `G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2
        G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2
        D5:1.5 E5:.5 F5:1 D5:1 E5:1.5 F5:.5 G5:1 D5:1 E5:.5 F#5:.5 G5:1 A5:.5 B5:.5 C6:1 B5:1 A5:1 G5:2
        G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5:1 D5:1 C5:2`,
      bajo: 'C C G C C C G C G C G G C C F C',
    },
  ].map((c) => ({
    ...c,
    melodia: c.melodia.trim().split(/\s+/).map((n) => n.split(':')).map(([n, t]) => [frecuencia(n), Number(t)]),
    bajo: c.bajo.split(' ').map((n) => frecuencia(n + '3')),
  }));

  /* ---------- Piezas básicas ---------- */
  function preparar() {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (ctx || !Contexto) return;
    ctx = new Contexto();
    const limite = ctx.createDynamicsCompressor();
    maestro = ctx.createGain();
    musica = ctx.createGain();
    efectos = ctx.createGain();
    musica.gain.value = 0.18;
    efectos.gain.value = 0.5;
    musica.connect(maestro);
    efectos.connect(maestro);
    maestro.connect(limite).connect(ctx.destination);
    ctx.onstatechange = () => alCambiar();
    cargarRisa();
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const datos = ruido.getChannelData(0);
    for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
  }

  /** Volumen que sube rápido y se apaga solo. */
  function envolvente(t, volumen, dura, salida, ataque = 0.006) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volumen, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    g.connect(salida);
    return g;
  }
  function tono(t, desde, { hasta = desde, dura = 0.2, volumen = 0.5, tipo = 'sine', salida = efectos, ataque } = {}) {
    const o = ctx.createOscillator();
    o.type = tipo;
    o.frequency.setValueAtTime(desde, t);
    o.frequency.exponentialRampToValueAtTime(hasta, t + dura);
    o.connect(envolvente(t, volumen, dura, salida, ataque));
    o.start(t);
    o.stop(t + dura + 0.02);
  }
  function soplo(t, desde, { hasta = desde, dura = 0.3, volumen = 0.4, q = 1, salida = efectos, ataque } = {}) {
    const s = ctx.createBufferSource();
    s.buffer = ruido;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(desde, t);
    f.frequency.exponentialRampToValueAtTime(hasta, t + dura);
    s.connect(f).connect(envolvente(t, volumen, dura, salida, ataque));
    s.start(t, Math.random() * 0.5);
    s.stop(t + dura + 0.02);
  }
  function campanita(t, f, volumen = 0.4, salida = efectos, dura = 1.1) {
    tono(t, f, { dura, volumen, salida });
    tono(t, f * 3, { dura: dura * 0.4, volumen: volumen * 0.22, salida });
    tono(t, f * 5.4, { dura: dura * 0.15, volumen: volumen * 0.12, salida });
  }

  /* ---------- Música ---------- */
  let cancion = 0, paso = 0, compas = 0, proxima = 0, proximoBajo = 0, reloj;
  function programar() {
    if (ctx.state !== 'running') return;
    // Se agenda apenas por adelantado, así el silencio responde enseguida.
    while (Math.min(proxima, proximoBajo) < ctx.currentTime + 0.7) {
      const c = CANCIONES[cancion];
      if (paso >= c.melodia.length && compas >= c.bajo.length) {
        cancion = (cancion + 1) % CANCIONES.length;
        paso = compas = 0;
        proxima = proximoBajo = Math.max(proxima, proximoBajo) + 1.6;
        continue;
      }
      if (paso < c.melodia.length && (proxima <= proximoBajo || compas >= c.bajo.length)) {
        const [f, tiempos] = c.melodia[paso++];
        campanita(proxima, f, 0.5, musica, 1.3);
        proxima += tiempos * c.tiempo;
      } else {
        const f = c.bajo[compas++];
        campanita(proximoBajo, f, 0.4, musica, 1.4);
        [2, 2.5, 3].forEach((k, i) => campanita(proximoBajo + (i + 1) * c.tiempo, f * k, 0.12, musica, 0.8));
        proximoBajo += 4 * c.tiempo;
      }
    }
  }
  function empezarMusica() {
    if (reloj) return;
    proxima = proximoBajo = ctx.currentTime + 0.3;
    reloj = setInterval(programar, 250);
  }

  /* ---------- Efectos ---------- */
  const enEscena = () => {
    if (!escena) { escena = ctx.createGain(); escena.connect(efectos); }
    return escena;
  };
  /* La risa es una grabación (jojo.mp3); el resto se genera acá. */
  const ARCHIVO_RISA = 'jojo.mp3';
  const descarga = fetch(ARCHIVO_RISA).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
  let risa, risaSonando;
  function cargarRisa() {
    risa ??= descarga.then((datos) => datos && ctx.decodeAudioData(datos)).then((audio) => {
      if (!audio) return null;
      // Saltea el silencio del comienzo para que suene justo al tocar.
      const muestras = audio.getChannelData(0);
      const primera = muestras.findIndex((v) => Math.abs(v) > 0.02);
      return { audio, desde: Math.max(0, primera / audio.sampleRate - 0.02) };
    }).catch(() => null);
    return risa;
  }
  async function jojojo(t, salida = efectos) {
    const lista = await cargarRisa();
    if (!activo) return;
    risaSonando?.stop();
    risaSonando = null;
    if (!lista) { // al abrir index.html con doble clic, fetch no puede leer archivos
      new Audio(ARCHIVO_RISA).play().catch(() => {});
      return;
    }
    const s = ctx.createBufferSource();
    const g = ctx.createGain();
    g.gain.value = 1.5;
    s.buffer = lista.audio;
    s.connect(g).connect(salida);
    s.start(Math.max(t, ctx.currentTime), lista.desde);
    risaSonando = s;
  }

  const recetas = {
    pop: (t) => tono(t, 380, { hasta: 900, dura: 0.11, volumen: 0.5 }),
    quitar: (t) => tono(t, 700, { hasta: 220, dura: 0.14, volumen: 0.45 }),
    interruptor: (t) => { tono(t, 520, { dura: 0.07, volumen: 0.4, tipo: 'triangle' }); tono(t + 0.08, 780, { dura: 0.12, volumen: 0.4, tipo: 'triangle' }); },
    error: (t) => { tono(t, 262, { dura: 0.16, volumen: 0.4, tipo: 'triangle' }); tono(t + 0.17, 196, { dura: 0.26, volumen: 0.4, tipo: 'triangle' }); },
    bien: (t) => ['C5', 'E5', 'G5'].forEach((n, i) => campanita(t + i * 0.08, frecuencia(n), 0.35)),
    duda: (t) => { tono(t, 170, { hasta: 150, dura: 0.25, volumen: 0.5, tipo: 'triangle', ataque: 0.05 }); tono(t + 0.27, 150, { hasta: 240, dura: 0.35, volumen: 0.5, tipo: 'triangle', ataque: 0.05 }); },
    susto: (t) => [0, 1, 2, 3, 4].forEach((i) => tono(t + i * 0.09, 190 + i * 28, { hasta: 420 - i * 30, dura: 0.1, volumen: 0.42 - i * 0.06, tipo: 'triangle' })),
    jojojo,
    letra: (t, n) => campanita(t, frecuencia(['C5', 'D5', 'E5', 'G5', 'A5'][n % 5]) * 2 ** (Math.floor(n / 5) % 2), 0.35),
    abrir: (t) => { soplo(t, 900, { hasta: 3200, dura: 0.3, volumen: 0.35, ataque: 0.08 }); },
    caer: (t) => { tono(t + 0.2, 900, { hasta: 130, dura: 0.6, volumen: 0.3 }); soplo(t + 0.78, 300, { dura: 0.16, volumen: 0.6 }); },
    colgar: (t) => ['G5', 'C6', 'E6'].forEach((n, i) => campanita(t + i * 0.1, frecuencia(n), 0.35)),
    // Escena de envío: van por su propio canal para poder cortarlas al saltar.
    sobre: (t) => soplo(t, 700, { hasta: 2600, dura: 0.45, volumen: 0.45, ataque: 0.1, salida: enEscena() }),
    solapa: (t) => soplo(t, 2200, { hasta: 700, dura: 0.3, volumen: 0.4, ataque: 0.05, salida: enEscena() }),
    sello: (t) => {
      tono(t, 170, { hasta: 45, dura: 0.3, volumen: 1, salida: enEscena() });
      soplo(t, 420, { dura: 0.12, volumen: 0.8, salida: enEscena() });
    },
    cascabeles: (t, segundos = 1) => {
      for (let i = 0; i * 0.165 < segundos; i++) {
        const v = i % 2 ? 0.1 : 0.2;
        soplo(t + i * 0.165, 7600, { dura: 0.12, volumen: v * 1.6, q: 6, salida: enEscena() });
        [4186, 5274, 6272].forEach((f) => tono(t + i * 0.165, f * (0.99 + Math.random() * 0.02), { dura: 0.13, volumen: v * 0.4, salida: enEscena() }));
      }
    },
    salto: (t) => {
      tono(t, 260, { hasta: 1050, dura: 0.38, volumen: 0.4, salida: enEscena() });
      tono(t + 0.62, 300, { hasta: 150, dura: 0.14, volumen: 0.6, salida: enEscena() });
      jojojo(t + 0.45, enEscena()); // termina justo cuando el trineo se pierde de vista
    },
    vuelo: (t) => {
      soplo(t + 0.5, 350, { hasta: 2800, dura: 1.2, volumen: 0.4, ataque: 0.6, salida: enEscena() });
      ['C6', 'E6', 'G6', 'C7', 'E7', 'G7'].forEach((n, i) => campanita(t + 0.7 + i * 0.11, frecuencia(n), 0.16, enEscena()));
    },
  };

  /* ---------- Encendido ---------- */
  function ajustar() {
    if (!ctx) return;
    if (activo && !document.hidden) ctx.resume().then(empezarMusica).catch(() => {});
    else ctx.suspend().catch(() => {});
  }
  function despertar(e) {
    // El botón de sonido decide por su cuenta: si no, este toque prendería y el botón apagaría.
    if (!activo || e.target.closest?.('#sonido')) return;
    preparar();
    if (ctx && (ctx.state !== 'running' || !reloj)) ajustar();
  }
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((e) => addEventListener(e, despertar, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', ajustar);

  return {
    /** Hace sonar un efecto; si el audio está apagado o bloqueado, no pasa nada. */
    tocar(nombre, ...datos) {
      if (!activo || !ctx || document.hidden) return;
      const listo = () => recetas[nombre](ctx.currentTime + 0.02, ...datos);
      if (ctx.state === 'running') listo();
      else if (navigator.userActivation?.isActive) ctx.resume().then(listo).catch(() => {});
    },
    /** Si el navegador todavía no lo permite, queda esperando el primer toque. */
    activar(valor) {
      activo = valor;
      if (valor) preparar();
      ajustar();
      alCambiar();
    },
    sonando: () => activo && ctx?.state === 'running',
    alCambiar(avisar) { alCambiar = avisar; },
    /** Baja la música durante la escena; al terminar, corta lo que quede sonando. */
    enEscena(si) {
      if (!ctx) return;
      musica.gain.setTargetAtTime(si ? 0.06 : 0.18, ctx.currentTime, 0.2);
      if (!si && escena) {
        const vieja = escena;
        escena = null;
        vieja.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
        setTimeout(() => vieja.disconnect(), 800);
      }
    },
  };
})();
