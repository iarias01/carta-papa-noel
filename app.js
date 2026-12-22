(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const SALIDA = 'cubic-bezier(.2,.8,.2,1)';

  const raiz = document.documentElement;
  const esLana = () => raiz.dataset.estilo === 'lana';
  const recordar = (clave, valor) => { try { localStorage.setItem(clave, valor); } catch { /* se usa igual, sin recordarlo */ } };
  const recordado = (clave) => { try { return localStorage.getItem(clave); } catch { return null; } };

  let idioma = elegirIdioma(recordado('idioma-papa-noel'), navigator.languages?.length ? navigator.languages : [navigator.language]);
  let T = TEXTOS[idioma];

  /* =====================================================
     Tejido: todo dibujo es una grilla de puntos de lana
     ===================================================== */
  const LANA = { // [color, sombra]
    R: ['#b3122a', '#7c0a1b'], G: ['#0f5a3c', '#083722'], N: ['#0b4029', '#062a1a'],
    W: ['#f7fafc', '#b4c0cf'], Y: ['#f2b632', '#b27c10'], M: ['#fbe7a1', '#d3b45c'],
    P: ['#f3b58f', '#bd7a55'], K: ['#1d2f4f', '#101b30'], C: ['#b9783c', '#7a4a1e'],
  };

  const ESTRELLA = ['WWWWWW', 'GGWGGG', 'GWWWGG', 'GGWGGG', 'WWWWWW'];
  const CIERVO = [
    '.........#..#.#.', '.........#.##.#.', '..........#.##..', '...........##...',
    '..........####..', '..........#####.', '.#.......####...', '..##########....',
    '..##########....', '..#########.....', '..#########.....', '..##....##......',
    '..#.#...#.#.....', '..#.#...#.#.....', '..#.#...#.#.....',
  ];
  const CIERVO_VOLANDO = [
    ...CIERVO.slice(0, 11), '.##......###....', '#..#........##..', '#...............',
  ];
  const ARBOL = [
    '.....Y.....', '....YYY....', '.....W.....', '....WWW....', '...WWWWW...',
    '....WWW....', '...WWRWW...', '..WWWWWWW..', '...WWWWW...', '..WWWWRWW..',
    '.WWRWWWWWW.', 'WWWWWWWWWWW', '.....C.....', '.....C.....', '.....C.....',
  ];
  const TRINEO = [
    '......WW............', '.....RRRR...........', '.....WWWW...........',
    '.....PPKP...........', '.....WWWWW..........', '..G..RWWWR..........',
    'G.GG.RRRRRR.......Y.', 'GGGGGRRRRRR......YY.', 'YYYYYYYYYYYYYY..YY..',
    'RRRRRRRRRRRRRRRRRY..', 'RRRRRRRRRRRRRRRRR...', '.RRRRRRRRRRRRRRR....',
    '...Y......Y.......Y.', '...Y......Y......Y..', 'YYYYYYYYYYYYYYYYY...',
  ];
  const LETRAS = {
    Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
    U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
    E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
    R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
    I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
    D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
    O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
    P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
    A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
    N: ['#...#', '##..#', '#.#.#', '#.#.#', '#..##', '#...#', '#...#'],
    L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
    S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
    T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
    C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
    H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
    B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  };

  const ACENTOS = { Á: ['A', '...#.', '..#..'], È: ['E', '.#...', '..#..'], Ë: ['E', '.#.#.', '.....'] };

  const puntos = new Map();
  /** Un punto de lana en forma de V, con margen para que se superpongan. */
  function punto(color, s) {
    const clave = color + s;
    if (puntos.has(clave)) return puntos.get(clave);
    const c = document.createElement('canvas');
    c.width = c.height = Math.ceil(s * 2);
    const x = c.getContext('2d');
    x.translate(s / 2, s / 2);
    [x.fillStyle, x.strokeStyle] = LANA[color];
    x.lineWidth = Math.max(1, s * 0.07);
    for (const lado of [-1, 1]) {
      x.beginPath();
      x.ellipse(s * (0.5 + lado * 0.24), s * 0.5, s * 0.235, s * 0.62, lado * 0.42, 0, Math.PI * 2);
      x.fill();
      x.stroke();
    }
    puntos.set(clave, c);
    return c;
  }
  const tejer = (ctx, color, x, y, s) => ctx.drawImage(punto(color, s), x - s / 2, y - s / 2);

  function tamanio(canvas, w, h) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    return canvas.getContext('2d');
  }

  /** Convierte un texto en 9 filas de puntos (2 de acento + 7 de letra). */
  function texto(frase) {
    const filas = Array(9).fill('');
    for (const letra of frase) {
      const [base, ...acento] = ACENTOS[letra] || [letra];
      const g = LETRAS[base] || Array(7).fill('..');
      if (!acento.length) acento.push(...Array(2).fill('.'.repeat(g[0].length)));
      [...acento, ...g].forEach((f, i) => { filas[i] += f + '.'; });
    }
    return filas.map((f) => f.slice(0, -1));
  }

  const mod = (a, b) => ((a % b) + b) % b;

  const lineasDelSaludo = (dosLineas) =>
    (dosLineas ? T.saludo : [T.saludo.join(' ')]).map((l) => texto(l.toUpperCase()));

  /** Cada fila es una función: columna (0 = centro) -> color. */
  function filasDelTejido(dosLineas) {
    const filas = [];
    const lisa = (c, n = 1) => { while (n--) filas.push(() => c); };
    lisa('R');
    ESTRELLA.forEach((f) => filas.push((c) => f[mod(c + 2, 6)]));
    lisa('R');
    lineasDelSaludo(dosLineas).forEach((g) => {
      const mitad = Math.floor(g[0].length / 2);
      g.forEach((f) => filas.push((c) => (f[c + mitad] === '#' ? 'W' : 'R')));
      lisa('R');
    });
    lisa('R');
    const inicioBanda = filas.length;
    lisa('W'); lisa('Y'); lisa('G', 2);
    for (let i = 0; i < 15; i++) {
      filas.push((c) => {
        const d = mod(Math.abs(c) - 1, 31);
        if (d < 16) return CIERVO[i][15 - d] === '#' ? 'W' : 'G';
        const p = ARBOL[i][d - 18];
        return p && p !== '.' ? p : 'G';
      });
    }
    lisa('G'); lisa('Y'); lisa('W'); lisa('R', 2);
    return { filas, inicioBanda };
  }

  let turnoTejido = 0;
  function dibujarTejido(animar) {
    const turno = ++turnoTejido;
    const w = document.documentElement.clientWidth;
    const dosLineas = w < 900;
    const s = dosLineas
      ? Math.max(4, Math.min(11, Math.floor(w / Math.max(58, ...lineasDelSaludo(true).map((g) => g[0].length + 3)))))
      : Math.min(13, Math.floor(w / 106));
    const S = Math.round(s * dpr);
    const paso = s * dpr;
    const { filas, inicioBanda } = filasDelTejido(dosLineas);
    const cols = Math.ceil(w / s) + 2;
    const mitad = Math.floor(cols / 2);
    const x0 = Math.round((w - cols * s) / 2);
    const ctx = tamanio($('tejido'), w, filas.length * s);

    // El mismo punto rojo, repetido, es el fondo de toda la página.
    const baldosa = document.createElement('canvas');
    baldosa.width = baldosa.height = S;
    const bx = baldosa.getContext('2d');
    bx.fillStyle = LANA.R[1];
    bx.fillRect(0, 0, S, S);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) tejer(bx, 'R', i * S, j * S, S);
    document.body.style.setProperty('--tejido',
      `${LANA.R[0]} url(${baldosa.toDataURL()}) ${x0}px ${$('estilos').offsetHeight}px / ${s}px ${s}px`);
    // En pantallas anchas la carta se apoya sobre la guarda de renos.
    $('pagina').style.setProperty('--solape', dosLineas ? '0px' : `${-(filas.length - inicioBanda - 2) * s}px`);

    const puntada = (f, c) => {
      const color = filas[f](c - mitad);
      const x = x0 * dpr + c * paso, y = f * paso;
      ctx.fillStyle = LANA[color][1];
      ctx.fillRect(x, y, paso + 1, paso + 1);
      tejer(ctx, color, x, y, S);
    };
    const total = filas.length * cols;
    let n = 0;
    const tejerHasta = (hasta) => { for (; n < hasta; n++) puntada(Math.floor(n / cols), n % cols); };
    if (!animar) { tejerHasta(total); return; }

    // Entrada: el pulóver se teje fila por fila.
    const inicio = performance.now();
    const cuadro = (ahora) => {
      if (turno !== turnoTejido) return;
      tejerHasta(Math.min(total, Math.ceil(((ahora - inicio) / 1300) * total)));
      if (n < total) requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
  }

  function dibujarNoche() {
    if (!esLana()) return; // la caricatura usa un SVG
    const w = innerWidth, h = innerHeight, s = 14, S = Math.round(s * dpr);
    const ctx = tamanio($('noche'), w, h);
    const cols = Math.ceil(w / s), filas = Math.ceil(h / s);
    const lx = cols * 0.74, ly = filas * 0.36, r = Math.min(9, cols * 0.2);
    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < cols; c++) {
        const colina = filas - 5 - Math.sin(c / 9) * 2 - Math.sin(c / 4 + 1);
        let color = 'N';
        if (f > colina) color = 'W';
        else if ((c - lx) ** 2 + (f - ly) ** 2 < r * r) color = 'M';
        else if ((c * 73 + f * 151 + c * f * 7) % 97 === 0) color = 'Y';
        ctx.fillStyle = LANA[color][1];
        ctx.fillRect(c * s * dpr, f * s * dpr, S + 1, S + 1);
        tejer(ctx, color, c * s * dpr, f * s * dpr, S);
      }
    }
  }

  function dibujarTrineo() {
    const s = innerWidth < 700 ? 5 : 9, S = Math.round(s * dpr);
    const medida = { ancho: 58 * s, s };
    $('trineo').style.width = 58 * s + 'px';
    $('trineo').style.height = 18 * s + 'px';
    if (!esLana()) return medida;
    const ctx = tamanio($('trineo-lana'), 58 * s, 18 * s);
    const poner = (dibujo, x0, y0, color) => dibujo.forEach((fila, f) => [...fila].forEach((p, c) => {
      if (p !== '.') tejer(ctx, color || p, (x0 + c) * S, (y0 + f) * S, S);
    }));
    for (let c = 19; c < 50; c++) tejer(ctx, 'Y', c * S, 9 * S, S); // riendas
    poner(TRINEO, 0, 2);
    poner(CIERVO_VOLANDO, 23, 1, 'C');
    poner(CIERVO_VOLANDO, 41, 1, 'C');
    tejer(ctx, 'R', 55 * S, 6 * S, S); // la nariz de Rodolfo
    return medida;
  }

  /* ---------- Nieve ---------- */
  function nevar() {
    let ctx, copos, w, h;
    const medir = () => {
      w = innerWidth; h = innerHeight;
      ctx = tamanio($('nieve'), w, h);
      ctx.scale(dpr, dpr);
      copos = Array.from({ length: Math.min(90, Math.round(w / 14)) }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: 1.5 + Math.random() * 3, f: Math.random() * 6,
      }));
    };
    medir();
    addEventListener('resize', medir);
    let antes = performance.now();
    const cuadro = (t) => {
      const dt = Math.min(50, t - antes) / 1000;
      antes = t;
      ctx.clearRect(0, 0, w, h);
      if (!sinMovimiento.matches) {
        ctx.fillStyle = 'rgb(255 255 255 / .85)';
        ctx.beginPath();
        for (const c of copos) {
          c.y += c.r * 16 * dt;
          if (c.y > h + 5) { c.y = -5; c.x = Math.random() * w; }
          const x = c.x + Math.sin(t / 1400 + c.f) * 14;
          ctx.moveTo(x + c.r, c.y);
          ctx.arc(x, c.y, c.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
  }

  /* =====================================================
     Datos: localStorage
     ===================================================== */
  const CLAVE = 'cartas-papa-noel';
  function leerCartas() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE));
      return Array.isArray(datos) ? datos.filter((c) => c && c.id && Array.isArray(c.regalos)) : [];
    } catch { return []; }
  }
  function guardarCartas(nuevas) {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(nuevas));
      cartas = nuevas;
      return true;
    } catch { return false; }
  }

  let cartas = leerCartas();
  let regalos = [];
  let editandoId = null;
  let borrador = null; // lo que había escrito antes de ponerse a editar otra carta
  let ocupado = false;

  /* ---------- Formulario ---------- */
  const form = $('carta');
  const MAX_REGALOS = 10;

  const leerFormulario = () => ({
    nombre: form.nombre.value.trim(),
    edad: form.edad.value,
    conducta: form.conducta.value,
    mensaje: form.mensaje.value.trim(),
    regalos: [...regalos],
  });
  function llenarFormulario(c) {
    form.nombre.value = c?.nombre ?? '';
    form.edad.value = c?.edad ?? '';
    form.conducta.value = c?.conducta ?? 'Muy bien';
    form.mensaje.value = c?.mensaje ?? '';
    $('regalo').value = c?.pendiente ?? '';
    regalos = [...(c?.regalos ?? [])];
    pintarRegalos();
    ponerCara();
    ['nombre', 'edad', 'mensaje', 'regalo'].forEach((k) => error(k, ''));
    $('error-general').textContent = '';
  }
  function error(campo, mensaje) {
    $('error-' + campo).textContent = mensaje;
    $(campo).setAttribute('aria-invalid', String(Boolean(mensaje)));
  }

  function pintarRegalos() {
    $('regalos').replaceChildren(...regalos.map((r, i) => {
      const li = crear('li');
      const quitar = crear('button', '', '×');
      quitar.type = 'button';
      quitar.setAttribute('aria-label', T.quitar(r));
      quitar.onclick = () => { Sonido.tocar('quitar'); regalos.splice(i, 1); error('regalo', ''); pintarRegalos(); $('regalo').focus(); };
      li.append(crear('span', '', r), quitar);
      return li;
    }));
  }
  /** Devuelve false solo si no entra otro regalo. */
  function agregarRegalo() {
    const valor = $('regalo').value.trim();
    if (!valor) return true;
    if (regalos.length >= MAX_REGALOS) {
      error('regalo', T.errorRegalos(MAX_REGALOS));
      return false;
    }
    regalos.push(valor);
    Sonido.tocar('pop');
    $('regalo').value = '';
    error('regalo', '');
    error('mensaje', '');
    pintarRegalos();
    if (!sinMovimiento.matches) {
      $('regalos').lastElementChild.animate(
        [{ opacity: 0, transform: 'translateX(-16px)' }, { opacity: 1, transform: 'none' }],
        { duration: 220, easing: SALIDA });
    }
    return true;
  }
  $('agregar').onclick = () => { agregarRegalo(); $('regalo').focus(); };
  $('regalo').onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); agregarRegalo(); }
  };
  ['nombre', 'edad', 'mensaje'].forEach((k) => $(k).addEventListener('input', () => error(k, '')));

  function validar(c) {
    const edad = Number(c.edad);
    error('nombre', c.nombre ? '' : T.errorNombre);
    error('edad', Number.isInteger(edad) && edad >= 1 && edad <= 120 ? '' : T.errorEdad);
    error('mensaje', c.mensaje || c.regalos.length ? '' : T.errorMensaje);
    const malo = form.querySelector('[aria-invalid=true]');
    if (malo) { malo.focus(); Sonido.tocar('error'); }
    return !malo;
  }

  form.onsubmit = async (e) => {
    e.preventDefault();
    if (ocupado || !agregarRegalo()) return;
    const datos = leerFormulario();
    if (!validar(datos)) return;

    const ahora = new Date().toISOString();
    const anterior = cartas.find((c) => c.id === editandoId);
    const carta = anterior
      ? { ...anterior, ...datos, editada: ahora }
      : { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), creada: ahora, ...datos };
    // Primero se guarda; la animación viene después.
    const nuevas = anterior ? cartas.map((c) => (c === anterior ? carta : c)) : [carta, ...cartas];
    if (!guardarCartas(nuevas)) {
      $('error-general').textContent = T.errorGuardar;
      return;
    }
    ocupado = true;
    try {
      await animarEnvio(Boolean(anterior), () => {
        // La página cambia mientras la noche todavía la tapa.
        salirDeEdicion();
        pintarCartas(carta.id);
        irACartas('instant');
      });
    } finally { ocupado = false; }
    Sonido.tocar('colgar');
    anunciar(anterior ? T.cambiosGuardados : T.cartaEnviada);
  };

  function modoEdicion(activo) {
    $('aviso-edicion').hidden = !activo;
    $('cancelar').hidden = !activo;
    $('enviar').textContent = activo ? T.guardar : T.enviar;
  }
  function editar(id) {
    const carta = cartas.find((c) => c.id === id);
    if (ocupado || !carta) return;
    if (!editandoId) borrador = { ...leerFormulario(), pendiente: $('regalo').value };
    editandoId = id;
    llenarFormulario(carta);
    modoEdicion(true);
    marcarEditando();
    Sonido.tocar('abrir');
    scrollTo({ top: Math.max(0, form.getBoundingClientRect().top + scrollY - 24), behavior: 'instant' });
    if (!sinMovimiento.matches) {
      form.animate([
        { transform: 'perspective(1400px) translateY(60vh) rotateX(-50deg) scale(.4)', opacity: 0 },
        { transform: 'perspective(1400px) translateY(0) rotateX(0) scale(1)', opacity: 1 },
      ], { duration: 650, easing: SALIDA });
    }
    form.mensaje.focus({ preventScroll: true });
  }
  function salirDeEdicion() {
    llenarFormulario(editandoId ? borrador : null);
    editandoId = null;
    borrador = null;
    modoEdicion(false);
    marcarEditando();
  }
  $('cancelar').onclick = () => { salirDeEdicion(); irACartas(); };

  function irACartas(behavior = 'smooth') {
    const titulo = $('titulo-guardadas');
    titulo.scrollIntoView({ behavior: sinMovimiento.matches ? 'instant' : behavior, block: 'start' });
    titulo.focus({ preventScroll: true });
  }

  let relojAnuncio;
  function anunciar(mensaje) {
    $('anuncio').textContent = mensaje;
    $('anuncio').classList.add('visible');
    clearTimeout(relojAnuncio);
    relojAnuncio = setTimeout(() => $('anuncio').classList.remove('visible'), 3000);
  }

  /* ---------- Cartas colgadas ---------- */
  const fecha = (d) => new Intl.DateTimeFormat(idioma, { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  function crear(etiqueta, clase, contenido) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (contenido) el.textContent = contenido;
    return el;
  }
  function boton(contenido, clase, accion, etiqueta) {
    const b = crear('button', 'boton ' + clase, contenido);
    b.type = 'button';
    b.onclick = accion;
    if (etiqueta) b.setAttribute('aria-label', etiqueta);
    return b;
  }

  function crearTarjeta(carta, i) {
    const li = crear('li', 'colgada');
    li.dataset.id = carta.id;

    const cuerda = crear('div', 'cuerda');
    ['#ffd24d', '#46d68c', '#ffffff', '#ff8a5c'].forEach((color, n) => {
      const luz = crear('i');
      luz.style.cssText = `left:${[8, 30, 66, 88][n]}%;--c:${color};--d:${-n * 0.7}s`;
      cuerda.append(luz);
    });

    const tarjeta = crear('article', 'tarjeta');
    tarjeta.style.setProperty('--giro', [-1.6, 1.2, -0.7][i % 3] + 'deg');
    const hoja = crear('div', 'tarjeta-hoja');

    const cabeza = crear('header');
    const quien = crear('div');
    const cuando = new Date(carta.editada || carta.creada);
    quien.append(crear('h3', '', T.quien(carta.nombre, Number(carta.edad))));
    if (!isNaN(cuando)) {
      quien.append(crear('time', '', carta.editada ? T.editadaEl(fecha(cuando)) : T.enviadaEl(fecha(cuando))));
    }
    const estampilla = crear('canvas', 'estampilla');
    estampilla.width = 11 * 12;
    estampilla.height = 15 * 12;
    const ctx = estampilla.getContext('2d');
    if (esLana()) {
      ARBOL.forEach((f, y) => [...f].forEach((p, x) => { if (p !== '.') tejer(ctx, p, x * 12, y * 12, 12); }));
    } else {
      ctx.lineWidth = 7;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#2b1b4d';
      [['M54 176V140H78V176Z', '#9a5a34'], ['M6 146Q66 162 126 146L66 60Z', '#17894c'],
        ['M22 102Q66 118 110 102L66 34Z', '#35c274'], ['M66 6L74 26L94 28L79 41L84 60L66 50L48 60L53 41L38 28L58 26Z', '#ffd23f'],
      ].forEach(([d, color]) => {
        const figura = new Path2D(d);
        ctx.fillStyle = color;
        ctx.fill(figura);
        ctx.stroke(figura);
      });
    }
    cabeza.append(quien, estampilla);

    hoja.append(cabeza);
    if (carta.mensaje) hoja.append(crear('p', 'resumen', carta.mensaje));
    if (carta.regalos.length) hoja.append(crear('p', 'pedido', '🎁 ' + carta.regalos.join(', ')));

    const pie = crear('footer');
    const normal = () => pie.replaceChildren(
      boton(T.editar, 'suave', () => editar(carta.id), T.editarAria(carta.nombre)),
      boton(T.eliminar, 'suave', confirmar, T.eliminarAria(carta.nombre)));
    const confirmar = () => {
      const no = boton(T.no, 'suave', () => { normal(); pie.lastElementChild.focus(); });
      pie.replaceChildren(
        crear('p', '', T.confirmar),
        boton(T.si, 'peligro', () => eliminar(carta.id, li)), no);
      no.focus();
    };
    normal();
    hoja.append(pie);
    tarjeta.append(hoja);
    li.append(cuerda, tarjeta);
    return li;
  }

  function pintarCartas(idNueva) {
    $('lista').replaceChildren(...cartas.map(crearTarjeta));
    $('vacio').hidden = cartas.length > 0;
    marcarEditando();
    const nueva = idNueva && [...$('lista').children].find((l) => l.dataset.id === idNueva);
    if (nueva && !sinMovimiento.matches) {
      // Llega y queda hamacándose de la cuerda.
      nueva.querySelector('.tarjeta').animate([
        { transform: 'translateY(-60px) rotate(0deg)', opacity: 0 },
        { transform: 'translateY(0) rotate(9deg)', opacity: 1, offset: 0.25 },
        { transform: 'translateY(0) rotate(-6deg)', offset: 0.45 },
        { transform: 'translateY(0) rotate(3.5deg)', offset: 0.65 },
        { transform: 'translateY(0) rotate(-1.5deg)', offset: 0.83 },
        { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
      ].map((k) => ({ ...k, easing: 'ease-in-out' })), { duration: 1700, delay: 250, fill: 'backwards' });
    }
  }
  function marcarEditando() {
    for (const li of $('lista').children) li.classList.toggle('editando', li.dataset.id === editandoId);
  }

  async function eliminar(id, li) {
    if (ocupado) return;
    if (!guardarCartas(cartas.filter((c) => c.id !== id))) {
      anunciar(T.errorEliminar);
      return;
    }
    if (editandoId === id) salirDeEdicion();
    li.inert = true;
    Sonido.tocar('caer');
    if (!sinMovimiento.matches) {
      // Se suelta del broche y cae.
      li.style.zIndex = 5;
      await esperar(li.querySelector('.tarjeta').animate([
        { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
        { transform: 'translateY(0) rotate(14deg)', opacity: 1, offset: 0.3, easing: 'cubic-bezier(.5,0,.9,.5)' },
        { transform: 'translateY(70vh) rotate(48deg)', opacity: 0 },
      ], { duration: 800, fill: 'forwards' }), 1200);
    }
    pintarCartas();
    $('titulo-guardadas').focus({ preventScroll: true });
    anunciar(T.cartaEliminada);
  }

  // El tope evita que se trabe si la pestaña queda en segundo plano.
  const esperar = (animacion, tope) =>
    Promise.race([animacion.finished.catch(() => {}), new Promise((r) => setTimeout(r, tope))]);

  /* =====================================================
     Salida: sobre, lacre y trineo
     ===================================================== */
  async function animarEnvio(esEdicion, alTerminar) {
    if (sinMovimiento.matches) { alTerminar(); return; }
    const escena = $('escena'), sobre = $('sobre'), trineo = $('trineo');
    const mini = sobre.querySelector('.sobre-carta');
    const solapa = sobre.querySelector('.sobre-solapa');
    const sello = sobre.querySelector('.sobre-sello');
    const animaciones = [];
    let cortado = false;
    const mover = async (el, cuadros, duration, easing = SALIDA) => {
      const a = el.animate(cuadros, { duration, easing, fill: 'both' });
      animaciones.push(a);
      await a.finished;
      if (cortado) throw new Error('animación cortada');
    };
    // Para movimientos en paralelo que nadie espera.
    const aLaVez = (...args) => { mover(...args).catch(() => {}); };

    $('mensaje-escena').textContent = esEdicion ? T.escena1Edicion : T.escena1;
    escena.hidden = false;
    dibujarNoche();
    const t = dibujarTrineo();
    $('nieve').classList.add('en-escena');
    $('saltar').focus({ preventScroll: true });
    $('pagina').inert = true;

    Sonido.enEscena(true);
    const secuencia = async () => {
      const w = innerWidth, h = innerHeight;
      const pos = (x, y, giro = 0) => `translate(${x}px, ${y}px) rotate(${giro}deg)`;
      const fuera = pos(-t.ancho - 40, h * 0.75, -8);
      const px = (w - t.ancho) / 2, py = h * 0.64;

      aLaVez(trineo, [{ transform: fuera }, { transform: fuera }], 1);
      aLaVez(sello, [{ opacity: 0 }, { opacity: 0 }], 1);
      aLaVez(solapa, [{ transform: 'rotateX(180deg)' }, { transform: 'rotateX(180deg)' }], 1);
      aLaVez(form, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.6)', opacity: 0 }], 400);
      aLaVez(escena, [{ opacity: 0 }, { opacity: 1 }], 400);
      aLaVez(sobre, [{ transform: 'translateY(60vh)' }, { transform: 'translateY(0)' }], 700);
      await mover(mini, [
        { transform: 'translateY(-60vh) scale(1.5)' }, { transform: 'translateY(-130px) scale(1)' },
      ], 800);
      Sonido.tocar('sobre');
      await mover(mini, [{ transform: 'translateY(-130px)' }, { transform: 'translateY(0)' }], 500, 'ease-in-out');
      Sonido.tocar('solapa');
      await mover(solapa, [
        { transform: 'rotateX(180deg)', zIndex: 2 }, { transform: 'rotateX(0deg)', zIndex: 2 },
      ], 420, 'ease-in-out');
      await mover(sello, [
        { transform: 'scale(3) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 },
      ], 320, 'cubic-bezier(.6,0,.9,.6)');
      Sonido.tocar('sello');
      aLaVez(sobre, [{ transform: 'scale(1)' }, { transform: 'scale(.94)' }, { transform: 'scale(1)' }], 220);

      $('mensaje-escena').textContent = T.escena2;
      Sonido.tocar('cascabeles', 1.7);
      await mover(trineo, [{ transform: fuera }, { transform: pos(px, py) }], 1100);

      // El sobre salta a la parte de atrás del trineo.
      const dx = px + 2.5 * t.s - (sobre.offsetLeft + sobre.offsetWidth / 2);
      const dy = py + 6 * t.s - (sobre.offsetTop + sobre.offsetHeight / 2);
      const k = (8 * t.s) / sobre.offsetWidth;
      const enTrineo = (x, y) => `${pos(dx + x, dy + y, -8)} scale(${k})`;
      Sonido.tocar('salto');
      await mover(sobre, [
        { transform: `${pos(0, 0)} scale(1)` },
        { transform: `${pos(dx / 2, -90, -14)} scale(${(1 + k) / 2})`, offset: 0.45 },
        { transform: enTrineo(0, 0) },
      ], 700, 'ease-in-out');

      $('mensaje-escena').textContent = T.escena3;
      Sonido.tocar('cascabeles', 1.7);
      Sonido.tocar('vuelo');
      const curva = 'cubic-bezier(.6,-.12,.75,.6)';
      aLaVez(sobre, [{ transform: enTrineo(0, 0) }, { transform: enTrineo(w, -h) }], 1700, curva);
      await mover(trineo, [{ transform: pos(px, py) }, { transform: pos(px + w, py - h) }], 1700, curva);
    };

    await new Promise((fin) => {
      $('saltar').onclick = fin;
      escena.onkeydown = (e) => {
        if (e.key === 'Escape') fin();
        if (e.key === 'Tab') e.preventDefault(); // hay un solo botón
      };
      setTimeout(fin, 12000);
      secuencia().catch(() => {}).then(fin);
    });
    cortado = true;
    Sonido.enEscena(false);
    $('pagina').inert = false;
    alTerminar();
    const cierre = escena.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: 'ease-out', fill: 'forwards' });
    await esperar(cierre, 800);
    escena.hidden = true;
    cierre.cancel();
    animaciones.forEach((a) => a.cancel());
    $('nieve').classList.remove('en-escena');
  }

  /* =====================================================
     Papá Noel de caricatura
     ===================================================== */
  const CARAS = { // valor guardado: [cara, texto que dice]
    'Muy bien': ['feliz', 'diceBien'],
    'Más o menos': ['duda', 'diceDuda'],
    'Hice travesuras': ['susto', 'diceSusto'],
  };
  function ponerCara() {
    $('papa-svg').dataset.cara = (CARAS[form.conducta.value] || CARAS['Muy bien'])[0];
  }
  let relojGlobo;
  function decir(frase) {
    $('globo').textContent = frase;
    $('globo').classList.add('visible');
    clearTimeout(relojGlobo);
    relojGlobo = setTimeout(() => $('globo').classList.remove('visible'), 2200);
  }
  form.addEventListener('change', (e) => {
    if (e.target.name !== 'conducta') return;
    ponerCara();
    decir(T[CARAS[e.target.value][1]]);
    Sonido.tocar({ feliz: 'bien' }[$('papa-svg').dataset.cara] || $('papa-svg').dataset.cara);
  });
  $('papa').onclick = () => {
    decir(T.risa);
    Sonido.tocar('jojojo');
    $('papa').classList.remove('rie');
    void $('papa').offsetWidth; // reinicia la risa si ya se estaba riendo
    $('papa').classList.add('rie');
  };
  function mirar(x, y) {
    if (esLana()) return;
    const r = $('papa').getBoundingClientRect();
    const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * 0.46);
    const lejos = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, lejos / 160);
    $('pupilas').style.transform = `translate(${(dx / lejos) * k * 8}px, ${(dy / lejos) * k * 11}px)`;
  }
  addEventListener('pointermove', (e) => mirar(e.clientX, e.clientY), { passive: true });
  // Lee lo que se va escribiendo.
  form.addEventListener('input', (e) => {
    const r = e.target.getBoundingClientRect();
    mirar(r.left + Math.min(r.width, 20 + (e.target.value.length % 40) * 12), r.top);
  });
  $('titulo').addEventListener('pointerover', (e) => { 
    if (e.target.tagName !== 'I' || e.target.classList.contains('salta')) return;
    e.target.classList.add('salta');
    Sonido.tocar('letra', Number(e.target.style.getPropertyValue('--n'))); // el título es un xilofón
  });
  $('titulo').addEventListener('animationend', (e) => { if (e.animationName === 'saltar') e.target.classList.remove('salta'); });

  /* ---------- Cambio de estilo ---------- */
  function aplicarEstilo(estilo, animar) {
    raiz.dataset.estilo = estilo;
    $('cambio-estilo').setAttribute('aria-checked', String(esLana()));
    document.querySelector('meta[name=theme-color]').content = esLana() ? '#b3122a' : '#3fb4f0';
    if (esLana()) dibujarTejido(animar);
    pintarCartas();
  }
  $('cambio-estilo').onclick = () => {
    if (ocupado) return;
    const b = $('cambio-estilo');
    const estilo = esLana() ? 'caricatura' : 'lana';
    Sonido.tocar('interruptor');
    recordar('estilo-papa-noel', estilo);
    if (!document.startViewTransition || sinMovimiento.matches) { aplicarEstilo(estilo, false); return; }
    // El estilo nuevo se abre en círculo desde el botón, como en los dibujitos.
    const r = b.getBoundingClientRect();
    raiz.style.setProperty('--ix', r.left + r.width / 2 + 'px');
    raiz.style.setProperty('--iy', r.top + r.height / 2 + 'px');
    document.startViewTransition(() => aplicarEstilo(estilo, false));
  };

  /* ---------- Idioma ---------- */
  function traducir() {
    raiz.lang = idioma;
    document.title = T.tituloPagina;
    document.querySelector('meta[name=description]').content = T.descripcion;
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = T[el.dataset.t]; });
    document.querySelectorAll('[data-t-ph]').forEach((el) => { el.placeholder = T[el.dataset.tPh]; });
    document.querySelectorAll('[data-t-aria]').forEach((el) => el.setAttribute('aria-label', T[el.dataset.tAria]));
    $('idioma').value = idioma;
    $('saludo').textContent = T.saludo.join(' ');
    // Título de caricatura: una <i> por letra, para que caigan de a una.
    let n = 0;
    $('titulo').replaceChildren(...T.saludo.join(' ').split(' ').flatMap((palabra) => {
      const b = crear('b');
      b.append(...[...palabra].map((letra) => {
        const i = crear('i', '', letra);
        i.style.setProperty('--n', n++);
        return i;
      }));
      return [b, ' '];
    }));
  }
  $('idioma').onchange = () => {
    idioma = $('idioma').value;
    T = TEXTOS[idioma];
    recordar('idioma-papa-noel', idioma);
    traducir();
    modoEdicion(Boolean(editandoId));
    pintarRegalos();
    ['nombre', 'edad', 'mensaje', 'regalo'].forEach((k) => error(k, ''));
    $('error-general').textContent = '';
    $('globo').classList.remove('visible');
    aplicarEstilo(raiz.dataset.estilo, false);
  };

  /* ---------- Sonido ---------- */
  let quiereSonido = recordado('sonido-papa-noel') !== 'no';
  Sonido.alCambiar(() => {
    if (document.hidden) return;
    const estado = !quiereSonido ? 'no' : Sonido.sonando() ? 'si' : 'espera';
    $('sonido').dataset.sonido = estado;
    $('sonido').setAttribute('aria-pressed', String(estado === 'si'));
  });
  $('sonido').onclick = () => {
    quiereSonido = !Sonido.sonando();
    recordar('sonido-papa-noel', quiereSonido ? 'si' : 'no');
    Sonido.activar(quiereSonido);
  };

  /* ---------- Arranque ---------- */
  Sonido.activar(quiereSonido);
  traducir();
  modoEdicion(false);
  aplicarEstilo(raiz.dataset.estilo, !sinMovimiento.matches);
  ponerCara();
  nevar();
  if (!sinMovimiento.matches && !esLana()) {
    // Papá Noel levanta la carta.
    form.animate([
      { transform: 'translateY(70vh) rotate(-5deg)' }, { transform: 'translateY(0) rotate(0deg)' },
    ], { duration: 750, delay: 950, fill: 'backwards', easing: 'cubic-bezier(.3,1.35,.5,1)' });
  } else if (!sinMovimiento.matches) {
    // La carta se despliega cuando el tejido está casi listo.
    form.animate([
      { transform: 'perspective(1400px) translateY(-40px) rotateX(-88deg)', opacity: 0 },
      { opacity: 1, offset: 0.2 },
      { transform: 'perspective(1400px) translateY(0) rotateX(0deg)', opacity: 1 },
    ], { duration: 900, delay: 900, fill: 'backwards', easing: 'cubic-bezier(.34,1.4,.64,1)' });
  }

  let ancho = document.documentElement.clientWidth;
  addEventListener('resize', () => {
    const nuevo = document.documentElement.clientWidth;
    if (nuevo === ancho) return;
    ancho = nuevo;
    if (esLana()) dibujarTejido(false);
  });
  // Otra pestaña cambió las cartas.
  addEventListener('storage', (e) => {
    if (e.key !== CLAVE && e.key !== null) return;
    cartas = leerCartas();
    if (editandoId && !cartas.some((c) => c.id === editandoId)) salirDeEdicion();
    pintarCartas();
  });
})();
