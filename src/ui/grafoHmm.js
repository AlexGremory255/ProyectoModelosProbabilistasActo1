import { obtenerHmm, suscribirHmm } from '../estadoHmm.js';
import { escapar } from '../estado.js';

const ANCHO_LIENZO = 800;
const ALTO_LIENZO = 480;
const EST_ANCHO = 114;
const EST_ALTO = 46;
const OBS_ALTO = 36;
const NS_SVG = 'http://www.w3.org/2000/svg';

function calcularPosicionesEstados(n) {
if (n === 2) return [[260, 185], [540, 185]];
const rx = n <= 4 ? 225 : 280;
const ry = n <= 4 ? 95 : 92;
return Array.from({ length: n }, (_, i) => {
const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
return [Math.round(400 + rx * Math.cos(a)), Math.round(185 + ry * Math.sin(a))];});}

function calcularPosicionesObs(m) {
const paso = m > 1 ? 660 / (m - 1) : 0;
return Array.from({ length: m }, (_, k) => [m === 1 ? 400 : Math.round(70 + k * paso), 415]);}

const recortar = (t, max) => (t.length > max ? t.slice(0, max - 1) + '…' : t);

function bordeCaja(cx, cy, medioW, medioH, dx, dy) {
if (!dx && !dy) return [cx, cy];
const escala = Math.min(dx ? medioW / Math.abs(dx) : Infinity, dy ? medioH / Math.abs(dy) : Infinity);
return [Math.round(cx + dx * escala), Math.round(cy + dy * escala)];}

function trazarTransicion(p1, p2, igual, val, enRuta, mostrarEtiqueta) {
const marcador = enRuta ? 'puntaHmmRuta' : 'puntaHmm';
const clase = `arista-hmm${enRuta ? ' ruta' : ''}`;

if (igual) {
const dx = p1[0] - 400;
const dy = p1[1] - 180;
const norm = Math.hypot(dx, dy) || 1;
const ux = dx / norm;
const uy = (dy / norm) || -1;
const [bx, by] = bordeCaja(p1[0], p1[1], EST_ANCHO / 2, EST_ALTO / 2, ux, uy);
const tx = -uy * 13;
const ty = ux * 13;
const cx = Math.round(bx + ux * 42);
const cy = Math.round(by + uy * 42);
const d = `M ${Math.round(bx - tx)} ${Math.round(by - ty)} Q ${cx} ${cy} ${Math.round(bx + tx)} ${Math.round(by + ty)}`;
const etq = mostrarEtiqueta ? `<text class="etiqueta-arista-hmm" text-anchor="middle" x="${Math.round(bx + ux * 32)}" y="${Math.round(by + uy * 32)}">${val.toFixed(2)}</text>` : '';
return `<path class="${clase}" d="${d}" marker-end="url(#${marcador})"/>${etq}`;}

const dx = p2[0] - p1[0];
const dy = p2[1] - p1[1];
const dist = Math.hypot(dx, dy) || 1;
const nx = -dy / dist;
const ny = dx / dist;
const [ix, iy] = bordeCaja(p1[0] + nx * 4, p1[1] + ny * 4, EST_ANCHO / 2, EST_ALTO / 2, dx, dy);
const [fx, fy] = bordeCaja(p2[0] + nx * 4, p2[1] + ny * 4, EST_ANCHO / 2, EST_ALTO / 2, -dx, -dy);
const cx = Math.round((ix + fx) / 2 + nx * 20);
const cy = Math.round((iy + fy) / 2 + ny * 20);
const lx = Math.round(0.25 * ix + 0.5 * cx + 0.25 * fx);
const ly = Math.round(0.25 * iy + 0.5 * cy + 0.25 * fy - 4);
const etq = mostrarEtiqueta ? `<text class="etiqueta-arista-hmm" x="${lx}" y="${ly}">${val.toFixed(2)}</text>` : '';
return `<path class="${clase}" d="M ${ix} ${iy} Q ${cx} ${cy} ${fx} ${fy}" marker-end="url(#${marcador})"/>${etq}`;}

export function iniciar(contenedor) {
contenedor.innerHTML = `
<div class="grafo-encabezado">
<div class="panel-titulo">Diagrama HMM <span id="grafoHmmResumen" class="acordeon-extra" style="margin-left:8px"></span></div>
<button id="btnOrdenarHmm" type="button" class="boton boton-fantasma boton-chico" title="Restablecer distribución del diagrama">
<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 1h4v3H6zM1 12h4v3H1zm10 0h4v3h-4zM7.5 4h1v3.5H13V12h-1V8.5H4V12H3V7.5h4.5z"/></svg>
Ordenar
</button>
<button id="btnCentrarHmm" type="button" class="boton boton-fantasma boton-chico" title="Centrar el diagrama">
<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM7.5 0h1v3h-1zm0 13h1v3h-1zM0 7.5h3v1H0zm13 0h3v1h-3z"/></svg>
Centrar
</button>
</div>
<div class="grafo-area">
<div id="tiraRutaHmm"></div>
<svg id="svgGrafoHmm" viewBox="0 0 ${ANCHO_LIENZO} ${ALTO_LIENZO}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Diagrama de estados ocultos y observaciones">
<defs>
<pattern id="rejillaHmm" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.9" fill="#24242c"/></pattern>
<marker id="puntaHmm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1.5 9 5 0 8.5z" fill="#52525b"/></marker>
<marker id="puntaHmmRuta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0 1.5 9 5 0 8.5z" fill="#a78bfa"/></marker>
</defs>
<rect x="-2000" y="-2000" width="4800" height="4480" fill="url(#rejillaHmm)"/>
<g id="capaAristasHmm"></g>
<g id="capaNodosHmm"></g>
</svg>
<div id="leyendaHmm" class="leyenda"></div>
</div>`;

const svg = contenedor.querySelector('#svgGrafoHmm');
const capaAristas = svg.querySelector('#capaAristasHmm');
const capaNodos = svg.querySelector('#capaNodosHmm');
const resumen = contenedor.querySelector('#grafoHmmResumen');
const tiraRuta = contenedor.querySelector('#tiraRutaHmm');
const leyenda = contenedor.querySelector('#leyendaHmm');

let modeloPrevio = null;
let posEstados = [];
let posObs = [];
let arrastre = null;
let idAnimacion = null;

function crearGrupoNodo(atributo, idx) {
const g = document.createElementNS(NS_SVG, 'g');
g.dataset[atributo] = String(idx);
g.setAttribute('tabindex', '0');
g.setAttribute('role', 'button');
if (atributo === 'hmmEstado') {
g.innerHTML = `<title></title><rect class="nodo-hmm-caja" width="${EST_ANCHO}" height="${EST_ALTO}" rx="10"/><rect class="nodo-hmm-franja" x="9" y="10" width="3.5" height="26" rx="2"/><text class="nodo-hmm-titulo" x="20" y="21"></text><text class="nodo-hmm-detalle" x="20" y="36"></text>`;
} else {
g.innerHTML = `<title></title><rect class="obs-hmm-caja" height="${OBS_ALTO}" rx="8"/><rect class="obs-hmm-franja" x="8" y="8" width="3" height="20" rx="1.5"/><text class="obs-hmm-texto" x="18" y="22"></text>`;}
return g;}

function sincronizarPosiciones(modelo) {
const n = modelo.estados.length;
const m = modelo.observaciones.length;
if (modelo !== modeloPrevio || posEstados.length !== n || posObs.length !== m) {
modeloPrevio = modelo;
posEstados = calcularPosicionesEstados(n);
posObs = calcularPosicionesObs(m);}}

function ajustarVistaSvg(obsAncho) {
if (arrastre || !posEstados.length || window.innerWidth > 960) {
svg.setAttribute('viewBox', `0 0 ${ANCHO_LIENZO} ${ALTO_LIENZO}`);
return;}
const xs = [...posEstados.map(p => p[0] - EST_ANCHO / 2), ...posEstados.map(p => p[0] + EST_ANCHO / 2), ...posObs.map(p => p[0] - obsAncho / 2), ...posObs.map(p => p[0] + obsAncho / 2)];
const ys = [...posEstados.map(p => p[1] - EST_ALTO / 2), ...posEstados.map(p => p[1] + EST_ALTO / 2), ...posObs.map(p => p[1] - OBS_ALTO / 2), ...posObs.map(p => p[1] + OBS_ALTO / 2)];
const minX = Math.min(...xs) - 24;
const maxX = Math.max(...xs) + 24;
const minY = Math.min(...ys) - 24;
const maxY = Math.max(...ys) + 24;
const w = Math.max(420, maxX - minX);
const h = Math.max(340, maxY - minY);
const cx = (minX + maxX) / 2;
const cy = (minY + maxY) / 2;
svg.setAttribute('viewBox', `${Math.round(cx - w / 2)} ${Math.round(cy - h / 2)} ${Math.round(w)} ${Math.round(h)}`);}

function dibujar(origen) {
if (origen === 'nombre' || origen === 'secuencia' || origen === 'iteraciones') return;
const { modelo, resultado } = obtenerHmm();
sincronizarPosiciones(modelo);

const n = modelo.estados.length;
const m = modelo.observaciones.length;
const obsAncho = m > 7 ? 66 : 92;
ajustarVistaSvg(obsAncho);

resumen.textContent = `${n} estados · ${m} observaciones`;

const rutaPares = new Set();
const estadosRuta = new Set();
let estadoFinalEv = null;

if (resultado?.problema === 'decodificacion' && Array.isArray(resultado.indicesRuta)) {
resultado.indicesRuta.forEach((idx, t) => {
estadosRuta.add(idx);
if (t > 0) rutaPares.add(`${resultado.indicesRuta[t - 1]}->${idx}`);});}

if (resultado?.problema === 'evaluacion' && Array.isArray(resultado.estadosMasProbablesPorTiempo)) {
const ult = resultado.estadosMasProbablesPorTiempo[resultado.estadosMasProbablesPorTiempo.length - 1];
if (ult) estadoFinalEv = modelo.estados.indexOf(ult.estado);}

tiraRuta.innerHTML = resultado?.problema === 'decodificacion' && Array.isArray(resultado.rutaOptima)
? `<div class="ruta-viterbi"><span class="ruta-etiqueta">Ruta óptima Q*:</span> ${resultado.rutaOptima.map(e => `<span class="chip-ruta">${escapar(e)}</span>`).join('<span class="tenue">→</span>')}</div>`
: '';

const aristas = [];
for (let i = 0; i < n; i++) {
for (let j = 0; j < n; j++) {
const val = modelo.matrizA[i]?.[j];
if (!(val > 0)) continue;
const enRuta = rutaPares.has(`${i}->${j}`);
aristas.push(trazarTransicion(posEstados[i], posEstados[j], i === j, val, enRuta, n <= 3 || enRuta));}

const filaB = modelo.matrizB[i] || [];
let mejorK = 0;
for (let k = 1; k < m; k++) if ((filaB[k] || 0) > (filaB[mejorK] || 0)) mejorK = k;
if ((filaB[mejorK] || 0) > 0) {
const [x1, y1] = posEstados[i];
const [x2, y2] = posObs[mejorK];
const [ex1, ey1] = bordeCaja(x1, y1, EST_ANCHO / 2, EST_ALTO / 2, x2 - x1, y2 - y1);
const [ex2, ey2] = bordeCaja(x2, y2, obsAncho / 2, OBS_ALTO / 2, x1 - x2, y1 - y2);
aristas.push(`<line class="emision-hmm" x1="${ex1}" y1="${ey1}" x2="${ex2}" y2="${ey2}"/>`);}}

capaAristas.innerHTML = aristas.join('');

[...capaNodos.querySelectorAll('[data-hmm-estado]')].forEach(el => {
if (Number(el.dataset.hmmEstado) >= n) el.remove();});
[...capaNodos.querySelectorAll('[data-hmm-obs]')].forEach(el => {
if (Number(el.dataset.hmmObs) >= m) el.remove();});

modelo.estados.forEach((nombre, i) => {
const [x, y] = posEstados[i];
const piVal = Number.isFinite(modelo.pi[i]) ? modelo.pi[i].toFixed(2) : '—';
const cls = `nodo-hmm${estadosRuta.has(i) || estadoFinalEv === i ? ' ruta' : ''}`;
let g = capaNodos.querySelector(`[data-hmm-estado="${i}"]`);
if (!g) {
g = crearGrupoNodo('hmmEstado', i);
capaNodos.appendChild(g);}
g.setAttribute('class', cls);
g.setAttribute('aria-label', `Mover estado ${nombre}`);
g.setAttribute('transform', `translate(${x - EST_ANCHO / 2}, ${y - EST_ALTO / 2})`);
g.querySelector('title').textContent = `${nombre} (π = ${piVal})`;
g.querySelector('.nodo-hmm-titulo').textContent = recortar(nombre, 12);
g.querySelector('.nodo-hmm-detalle').textContent = `π = ${piVal}`;});

modelo.observaciones.forEach((simbolo, k) => {
const [x, y] = posObs[k];
let g = capaNodos.querySelector(`[data-hmm-obs="${k}"]`);
if (!g) {
g = crearGrupoNodo('hmmObs', k);
capaNodos.appendChild(g);}
g.setAttribute('class', 'obs-hmm');
g.setAttribute('aria-label', `Mover observación ${simbolo}`);
g.setAttribute('transform', `translate(${x - obsAncho / 2}, ${y - OBS_ALTO / 2})`);
g.querySelector('title').textContent = simbolo;
g.querySelector('.obs-hmm-caja').setAttribute('width', String(obsAncho));
g.querySelector('.obs-hmm-texto').textContent = recortar(simbolo, m > 7 ? 6 : 9);});

leyenda.innerHTML = `
<span><i style="background:#60a5fa"></i>Estado oculto</span>
<span><i style="background:#34d399"></i>Observación</span>
${resultado?.problema === 'decodificacion' ? '<span><i style="background:#a78bfa"></i>Ruta Viterbi Q*</span>' : ''}`;}

function animarPosiciones(calcularDestino) {
if (!posEstados.length) return;
if (idAnimacion) cancelAnimationFrame(idAnimacion);
const iniE = posEstados.map(p => [...p]);
const iniO = posObs.map(p => [...p]);
calcularDestino();
const finE = posEstados.map(p => [...p]);
const finO = posObs.map(p => [...p]);
const duracion = 260;
const inicio = performance.now();

function paso(ahora) {
const p = Math.min(1, (ahora - inicio) / duracion);
const s = 1 - Math.pow(1 - p, 3);
posEstados = iniE.map((pt, i) => [pt[0] + (finE[i][0] - pt[0]) * s, pt[1] + (finE[i][1] - pt[1]) * s]);
posObs = iniO.map((pt, i) => [pt[0] + (finO[i][0] - pt[0]) * s, pt[1] + (finO[i][1] - pt[1]) * s]);
dibujar();
if (p < 1) {
idAnimacion = requestAnimationFrame(paso);
} else {
posEstados = finE.map(pt => [Math.round(pt[0]), Math.round(pt[1])]);
posObs = finO.map(pt => [Math.round(pt[0]), Math.round(pt[1])]);
idAnimacion = null;
dibujar();}}

idAnimacion = requestAnimationFrame(paso);}

function convertirCoordenadasSvg(e) {
const pt = svg.createSVGPoint();
pt.x = e.clientX;
pt.y = e.clientY;
const tr = pt.matrixTransform(svg.getScreenCTM().inverse());
return [tr.x, tr.y];}

svg.addEventListener('pointerdown', e => {
const nodoEst = e.target.closest('[data-hmm-estado]');
const nodoObs = e.target.closest('[data-hmm-obs]');
const objetivo = nodoEst || nodoObs;
if (!objetivo) return;
if (idAnimacion) {
cancelAnimationFrame(idAnimacion);
idAnimacion = null;}
const tipo = nodoEst ? 'estado' : 'obs';
const indice = Number(nodoEst ? nodoEst.dataset.hmmEstado : nodoObs.dataset.hmmObs);
const [nx, ny] = tipo === 'estado' ? posEstados[indice] : posObs[indice];
const [cx, cy] = convertirCoordenadasSvg(e);
arrastre = { tipo, indice, desfaseX: cx - nx, desfaseY: cy - ny };
if (e.isTrusted) svg.setPointerCapture(e.pointerId);});

svg.addEventListener('pointermove', e => {
if (!arrastre) return;
const [cx, cy] = convertirCoordenadasSvg(e);
const obsAncho = posObs.length > 7 ? 66 : 92;
const halfW = arrastre.tipo === 'estado' ? EST_ANCHO / 2 : obsAncho / 2;
const halfH = arrastre.tipo === 'estado' ? EST_ALTO / 2 : OBS_ALTO / 2;
const px = Math.max(halfW + 4, Math.min(ANCHO_LIENZO - halfW - 4, cx - arrastre.desfaseX));
const py = Math.max(halfH + 4, Math.min(ALTO_LIENZO - halfH - 4, cy - arrastre.desfaseY));
if (arrastre.tipo === 'estado') posEstados[arrastre.indice] = [Math.round(px), Math.round(py)];
else posObs[arrastre.indice] = [Math.round(px), Math.round(py)];
dibujar();});

const finalizarArrastre = () => {
arrastre = null;};

svg.addEventListener('pointerup', finalizarArrastre);
svg.addEventListener('pointercancel', finalizarArrastre);

contenedor.querySelector('#btnOrdenarHmm').onclick = () => {
animarPosiciones(() => {
posEstados = calcularPosicionesEstados(posEstados.length);
posObs = calcularPosicionesObs(posObs.length);});};

contenedor.querySelector('#btnCentrarHmm').onclick = () => {
animarPosiciones(() => {
const xs = [...posEstados.map(p => p[0]), ...posObs.map(p => p[0])];
const ys = [...posEstados.map(p => p[1]), ...posObs.map(p => p[1])];
const dx = ANCHO_LIENZO / 2 - (Math.min(...xs) + Math.max(...xs)) / 2;
const dy = ALTO_LIENZO / 2 - (Math.min(...ys) + Math.max(...ys)) / 2;
posEstados = posEstados.map(p => [Math.round(p[0] + dx), Math.round(p[1] + dy)]);
posObs = posObs.map(p => [Math.round(p[0] + dx), Math.round(p[1] + dy)]);});};

window.addEventListener('resize', () => {
if (!posEstados.length) return;
ajustarVistaSvg(posObs.length > 7 ? 66 : 92);});

suscribirHmm(dibujar);
dibujar();}
