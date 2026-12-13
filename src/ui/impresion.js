import { obtener, suscribir, escapar } from '../estado.js';
import { obtenerHmm, suscribirHmm } from '../estadoHmm.js';
import { decidirAlgoritmoHmm } from '../logica/hmm/selectorAlgoritmo.js';
import { descripcionConsulta } from './consulta.js';

const anchoNodo = 160;
const altoNodo = 58;

function puntoBordeImpresion(centro, destino) {
  const distanciaHorizontal = destino[0] - centro[0];
  const distanciaVertical = destino[1] - centro[1];
  if (Math.abs(distanciaHorizontal) < 1e-4 && Math.abs(distanciaVertical) < 1e-4) return centro;
  const factorEscala = Math.min(
    Math.abs(anchoNodo / 2 / distanciaHorizontal) || Infinity,
    Math.abs(altoNodo / 2 / distanciaVertical) || Infinity);
  return [centro[0] + distanciaHorizontal * factorEscala, centro[1] + distanciaVertical * factorEscala];}

const recortarTexto = (texto, longitudMaxima) =>
  texto.length > longitudMaxima ? texto.slice(0, longitudMaxima - 1) + '…' : texto;

function renderizarGrafoImpresion(red, consulta, evidencia) {
  const listaNodos = red.nodos;
  if (!listaNodos.length) {
    return `<div style="padding: 32px; border: 1px dashed #c8c3b8; text-align: center; color: #706d65; font-size: 12px;">La red no contiene nodos para graficar.</div>`;}

  const posicionesNodos = {};
  listaNodos.forEach((nodo, posicionNodo) => {
    const coordenadas = red.posiciones?.[nodo.id];
    if (Array.isArray(coordenadas) && coordenadas.length >= 2) {
      posicionesNodos[nodo.id] = [Number(coordenadas[0]) || 400, Number(coordenadas[1]) || 240];
    } else {
      const angulo = (posicionNodo * 2 * Math.PI) / listaNodos.length;
      posicionesNodos[nodo.id] = [
        Math.round(400 + 250 * Math.cos(angulo)),
        Math.round(240 + 150 * Math.sin(angulo))];}});

  const coordenadasHorizontales = listaNodos.map(nodo => posicionesNodos[nodo.id][0]);
  const coordenadasVerticales = listaNodos.map(nodo => posicionesNodos[nodo.id][1]);
  const minimoHorizontal = Math.min(...coordenadasHorizontales) - anchoNodo / 2 - 48;
  const maximoHorizontal = Math.max(...coordenadasHorizontales) + anchoNodo / 2 + 48;
  const minimoVertical = Math.min(...coordenadasVerticales) - altoNodo / 2 - 48;
  const maximoVertical = Math.max(...coordenadasVerticales) + altoNodo / 2 + 48;

  const vistaX = Math.min(0, minimoHorizontal);
  const vistaY = Math.min(0, minimoVertical);
  const anchoVista = Math.max(800, maximoHorizontal - vistaX);
  const altoVista = Math.max(460, maximoVertical - vistaY);

  const conjuntoConsulta = new Set(consulta);

  const aristasGrafico = listaNodos
    .flatMap(nodo =>
      (nodo.padres || [])
        .filter(nombrePadre => posicionesNodos[nombrePadre])
        .map(nombrePadre => {
          const posicionHijo = posicionesNodos[nodo.id];
          const posicionPadre = posicionesNodos[nombrePadre];
          const [inicioX, inicioY] = puntoBordeImpresion(posicionPadre, posicionHijo);
          const [finX, finY] = puntoBordeImpresion(posicionHijo, posicionPadre);
          return `<line x1="${inicioX.toFixed(1)}" y1="${inicioY.toFixed(1)}" x2="${finX.toFixed(1)}" y2="${finY.toFixed(1)}" stroke="#4a4843" stroke-width="1.6" marker-end="url(#punta-impresion)"/>`;})
    )
    .join('');

  const nodosGrafico = listaNodos
    .map(nodo => {
      const [centroX, centroY] = posicionesNodos[nodo.id];
      const esConsulta = conjuntoConsulta.has(nodo.id);
      const esEvidencia = nodo.id in evidencia;

      const colorBorde = esConsulta ? '#6d28d9' : esEvidencia ? '#0f766e' : '#262523';
      const colorFondo = esConsulta ? '#f5f3ff' : esEvidencia ? '#f0fdfa' : '#ffffff';
      const colorFranja = esConsulta ? '#6d28d9' : esEvidencia ? '#0f766e' : '#1d4ed8';
      const colorDetalle = esConsulta ? '#6d28d9' : esEvidencia ? '#0f766e' : '#52525b';

      const textoDetalle = esConsulta
        ? 'Consulta (Q)'
        : esEvidencia
        ? `Evidencia = ${evidencia[nodo.id]}`
        : nodo.estados.join(' / ');

      const esquinaX = centroX - anchoNodo / 2;
      const esquinaY = centroY - altoNodo / 2;

      return `
        <g transform="translate(${esquinaX}, ${esquinaY})">
          <rect width="${anchoNodo}" height="${altoNodo}" rx="8" fill="${colorFondo}" stroke="${colorBorde}" stroke-width="${esConsulta || esEvidencia ? '1.8' : '1.2'}"/>
          <rect x="8" y="12" width="3.5" height="${altoNodo - 24}" rx="1.75" fill="${colorFranja}"/>
          <text x="20" y="24" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" font-weight="700" fill="#141413">${escapar(recortarTexto(nodo.id, 17))}</text>
          <text x="20" y="42" font-family="'IBM Plex Mono', monospace" font-size="10.5" font-weight="${esConsulta || esEvidencia ? '600' : '400'}" fill="${colorDetalle}">${escapar(recortarTexto(textoDetalle, 21))}</text>
        </g>`;})
    .join('');

  return `
    <div style="border: 1px solid #c8c3b8; border-radius: 8px; background: #faf9f6; padding: 16px; margin-bottom: 16px;">
      <svg viewBox="${vistaX} ${vistaY} ${anchoVista} ${altoVista}" style="width: 100%; height: auto; max-height: 460px; display: block; background: #ffffff; border: 1px solid #e5e2da; border-radius: 6px;" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="rejilla-impresion" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.8" fill="#d8d4ca"/>
          </pattern>
          <marker id="punta-impresion" viewBox="0 0 10 10" refX="9.2" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M0 1.2 9.5 5 0 8.8z" fill="#4a4843"/>
          </marker>
        </defs>
        <rect x="${vistaX}" y="${vistaY}" width="${anchoVista}" height="${altoVista}" fill="url(#rejilla-impresion)"/>
        <g>${aristasGrafico}</g>
        <g>${nodosGrafico}</g>
      </svg>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px; font-size: 11px; color: #4a4843; font-family: 'IBM Plex Mono', monospace;">
        <div style="display: flex; gap: 18px;">
          <span><b style="color: #1d4ed8;">■</b> Variable estándar / oculta</span>
          <span><b style="color: #6d28d9;">■</b> Variable de consulta (Q)</span>
          <span><b style="color: #0f766e;">■</b> Evidencia observada (e)</span>
        </div>
        <div>Grafo dirigido acíclico · ${listaNodos.length} nodos</div>
      </div>
    </div>`;}

function formatearProbImpresion(valor) {
  if (!Number.isFinite(valor)) return '—';
  if (valor === 0) return '0';
  if (Math.abs(valor) < 0.0001) return valor.toExponential(4);
  return valor.toFixed(6);}

function renderizarTablaHmmImpresion(titulo, columnas, filas, nombresFilas, formateador = v => Number(v).toFixed(4)) {
  return `
    <div style="margin-bottom: 14px; page-break-inside: avoid;">
      <h3 style="margin: 8px 0 4px 0; font-size: 12.5px; font-weight: 600; color: #141413;">${escapar(titulo)}</h3>
      <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
        <thead>
          <tr style="background: #f3f1ec;">
            ${nombresFilas ? '<th style="border: 1px solid #c8c3b8; padding: 4px 8px; text-align: left;"></th>' : ''}
            ${columnas.map(col => `<th style="border: 1px solid #c8c3b8; padding: 4px 8px; text-align: right; font-family: monospace;">${escapar(col)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${filas.map((fila, idx) => `
            <tr>
              ${nombresFilas ? `<td style="border: 1px solid #dcd8cf; padding: 3px 8px; font-family: monospace; color: #4a4843; font-weight: 600;">${escapar(nombresFilas[idx])}</td>` : ''}
              ${fila.map(val => `<td style="border: 1px solid #dcd8cf; padding: 3px 8px; text-align: right; font-family: monospace;">${escapar(String(formateador(val)))}</td>`).join('')}
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;}

function bordeCajaImpresion(cx, cy, medioW, medioH, dx, dy) {
if (!dx && !dy) return [cx, cy];
const escala = Math.min(dx ? medioW / Math.abs(dx) : Infinity, dy ? medioH / Math.abs(dy) : Infinity);
return [cx + dx * escala, cy + dy * escala];}

function renderizarDiagramaHmmImpresion(modelo, resultado) {
const n = modelo.estados.length;
const m = modelo.observaciones.length;
const estW = 124;
const estH = 50;
const obsW = m > 7 ? 68 : 88;
const obsH = 34;
const posE = n === 2
? [[260, 185], [540, 185]]
: Array.from({ length: n }, (_, i) => {
const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
return [Math.round(400 + (n <= 4 ? 225 : 280) * Math.cos(a)), Math.round(185 + (n <= 4 ? 95 : 92) * Math.sin(a))];});
const pasoObs = m > 1 ? 660 / (m - 1) : 0;
const posO = Array.from({ length: m }, (_, k) => [m === 1 ? 400 : Math.round(70 + k * pasoObs), 415]);

const rutaPares = new Set();
const estadosRuta = new Set();
if (resultado?.problema === 'decodificacion' && Array.isArray(resultado.indicesRuta)) {
resultado.indicesRuta.forEach((idx, t) => {
estadosRuta.add(idx);
if (t > 0) rutaPares.add(`${resultado.indicesRuta[t - 1]}->${idx}`);});}

const aristas = [];
for (let i = 0; i < n; i++) {
for (let j = 0; j < n; j++) {
const val = modelo.matrizA[i]?.[j];
if (!(val > 0)) continue;
const enRuta = rutaPares.has(`${i}->${j}`);
if (!enRuta && n > 5 && val < 0.15) continue;
const p1 = posE[i];
const p2 = posE[j];
const attr = `fill="none" stroke="${enRuta ? '#6d28d9' : '#4a4843'}" stroke-width="${enRuta ? '2.1' : '1.3'}" marker-end="url(#${enRuta ? 'punta-hmm-ruta-imp' : 'punta-hmm-imp'})"`;
if (i === j) {
const dx = p1[0] - 400;
const dy = p1[1] - 185;
const norm = Math.hypot(dx, dy) || 1;
const ux = dx / norm;
const uy = (dy / norm) || -1;
const [bx, by] = bordeCajaImpresion(p1[0], p1[1], estW / 2, estH / 2, ux, uy);
const tx = -uy * 13;
const ty = ux * 13;
aristas.push(`<path d="M ${(bx - tx).toFixed(1)} ${(by - ty).toFixed(1)} Q ${(bx + ux * 42).toFixed(1)} ${(by + uy * 42).toFixed(1)} ${(bx + tx).toFixed(1)} ${(by + ty).toFixed(1)}" ${attr}/>`);
} else {
const dx = p2[0] - p1[0];
const dy = p2[1] - p1[1];
const dist = Math.hypot(dx, dy) || 1;
const nx = -dy / dist;
const ny = dx / dist;
const [ix, iy] = bordeCajaImpresion(p1[0] + nx * 4, p1[1] + ny * 4, estW / 2, estH / 2, dx, dy);
const [fx, fy] = bordeCajaImpresion(p2[0] + nx * 4, p2[1] + ny * 4, estW / 2, estH / 2, -dx, -dy);
const cx = (ix + fx) / 2 + nx * 20;
const cy = (iy + fy) / 2 + ny * 20;
aristas.push(`<path d="M ${ix.toFixed(1)} ${iy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${fx.toFixed(1)} ${fy.toFixed(1)}" ${attr}/>`);}}

const filaB = modelo.matrizB[i] || [];
let mejorK = 0;
for (let k = 1; k < m; k++) if ((filaB[k] || 0) > (filaB[mejorK] || 0)) mejorK = k;
if ((filaB[mejorK] || 0) > 0) {
const [x1, y1] = posE[i];
const [x2, y2] = posO[mejorK];
const [ex1, ey1] = bordeCajaImpresion(x1, y1, estW / 2, estH / 2, x2 - x1, y2 - y1);
const [ex2, ey2] = bordeCajaImpresion(x2, y2, obsW / 2, obsH / 2, x1 - x2, y1 - y2);
aristas.push(`<line x1="${ex1.toFixed(1)}" y1="${ey1.toFixed(1)}" x2="${ex2.toFixed(1)}" y2="${ey2.toFixed(1)}" stroke="#0f766e" stroke-width="1.15" stroke-dasharray="4 4"/>`);}}

const nodosSvg = modelo.estados.map((nombre, i) => {
const [x, y] = posE[i];
const enRuta = estadosRuta.has(i);
const borde = enRuta ? '#6d28d9' : '#262523';
const fondo = enRuta ? '#f5f3ff' : '#ffffff';
const franja = enRuta ? '#6d28d9' : '#1d4ed8';
const detalle = enRuta ? '#6d28d9' : '#52525b';
return `<g transform="translate(${x - estW / 2}, ${y - estH / 2})"><rect width="${estW}" height="${estH}" rx="8" fill="${fondo}" stroke="${borde}" stroke-width="${enRuta ? '1.8' : '1.2'}"/><rect x="8" y="10" width="3.5" height="30" rx="1.75" fill="${franja}"/><text x="19" y="22" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="12.5" font-weight="700" fill="#141413">${escapar(recortarTexto(nombre, 13))}</text><text x="19" y="38" font-family="'IBM Plex Mono', monospace" font-size="10.5" font-weight="${enRuta ? '600' : '400'}" fill="${detalle}">π = ${(modelo.pi[i] || 0).toFixed(2)}</text></g>`;}).join('');

const obsSvg = modelo.observaciones.map((simbolo, k) => {
const [x, y] = posO[k];
return `<g transform="translate(${x - obsW / 2}, ${y - obsH / 2})"><rect width="${obsW}" height="${obsH}" rx="7" fill="#f0fdfa" stroke="#0f766e" stroke-width="1.25"/><rect x="7" y="8" width="3" height="18" rx="1.5" fill="#0f766e"/><text x="16" y="21" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="11.5" font-weight="600" fill="#141413">${escapar(recortarTexto(simbolo, m > 7 ? 6 : 9))}</text></g>`;}).join('');

return `
<div style="border: 1px solid #c8c3b8; border-radius: 8px; background: #faf9f6; padding: 16px; margin-bottom: 16px;">
<svg viewBox="0 0 800 480" style="width: 100%; height: auto; max-height: 460px; display: block; background: #ffffff; border: 1px solid #e5e2da; border-radius: 6px;" xmlns="http://www.w3.org/2000/svg">
<defs>
<pattern id="rejilla-hmm-imp" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="#d8d4ca"/></pattern>
<marker id="punta-hmm-imp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0 1.2 9.5 5 0 8.8z" fill="#4a4843"/></marker>
<marker id="punta-hmm-ruta-imp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0 1.2 9.5 5 0 8.8z" fill="#6d28d9"/></marker>
</defs>
<rect x="0" y="0" width="800" height="480" fill="url(#rejilla-hmm-imp)"/>
<g>${aristas.join('')}</g>
<g>${nodosSvg}${obsSvg}</g>
</svg>
<div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px; font-size: 11px; color: #4a4843; font-family: 'IBM Plex Mono', monospace;">
<div style="display: flex; gap: 18px;">
<span><b style="color: #1d4ed8;">■</b> Estado oculto</span>
<span><b style="color: #0f766e;">■</b> Observación</span>
${resultado?.problema === 'decodificacion' ? '<span><b style="color: #6d28d9;">■</b> Ruta Viterbi (Q*)</span>' : ''}
</div>
<div>Modelo Oculto de Markov · ${n} estados · ${m} observaciones</div>
</div>
</div>`;}

function dibujarReporteHmm(contenedor) {
  const { modelo, problema, secuencia, resultado } = obtenerHmm();
  const infoAlgoritmo = problema ? decidirAlgoritmoHmm(problema) : { titulo: 'Sin problema asignado', algoritmo: 'Sin seleccionar' };
  const fechaGeneracion = new Date().toLocaleString('es-ES', { dateStyle: 'full', timeStyle: 'short' });

  let html = `
    <div style="border-bottom: 1.5px solid #141413; padding-bottom: 12px; margin-bottom: 20px;">
      <div style="display: flex; justify-content: space-between; align-items: flex-end;">
        <div>
          <h1 style="margin: 0; font-size: 22px; font-weight: 600; color: #141413;">${escapar(modelo.nombre || 'Modelo HMM')}</h1>
          <div style="color: #4a4843; font-size: 12.5px; margin-top: 4px;">
            Modelo Oculto de Markov · ${escapar(infoAlgoritmo.titulo)} (${escapar(infoAlgoritmo.algoritmo)})
          </div>
        </div>
        <div style="text-align: right; font-size: 11px; color: #4a4843; font-family: 'IBM Plex Mono', monospace;">
          Generado: ${escapar(fechaGeneracion)}<br>
          Estados ocultos: <b>${modelo.estados.length}</b> &nbsp;|&nbsp; Observaciones: <b>${modelo.observaciones.length}</b>
        </div>
      </div>
    </div>

    <h2 style="font-size: 14px; letter-spacing: 0.02em; margin: 16px 0 10px 0; border-bottom: 1px solid #dcd8cf; padding-bottom: 4px;">
      1. Parámetros del modelo HMM (π, A, B)
    </h2>
    <p style="font-size: 11.5px; color: #4a4843; margin-bottom: 10px;">
      <b>Estados ocultos:</b> [${escapar(modelo.estados.join(', '))}] &nbsp;|&nbsp;
      <b>Símbolos de observación:</b> [${escapar(modelo.observaciones.join(', '))}]
    </p>
    ${renderizarTablaHmmImpresion('Vector de distribución inicial (π)', modelo.estados, [modelo.pi], null)}
    ${renderizarTablaHmmImpresion('Matriz de transición de estados (A)', modelo.estados, modelo.matrizA, modelo.estados)}
    ${renderizarTablaHmmImpresion('Matriz de emisión (B)', modelo.observaciones, modelo.matrizB, modelo.estados)}`;

  if (resultado) {
    html += `
      <h2 style="font-size: 14px; letter-spacing: 0.02em; margin: 22px 0 10px 0; border-bottom: 1px solid #dcd8cf; padding-bottom: 4px;">
        2. Resultado — ${escapar(resultado.algoritmo)}
      </h2>
      <div style="background: #faf9f6; border: 1px solid #dcd8cf; border-left: 2.5px solid #141413; padding: 10px 12px; margin-bottom: 14px; font-family: monospace; font-size: 12px;">
        <b>Secuencia observada O:</b> (${escapar(secuencia.join(', '))})
      </div>`;

    if (resultado.problema === 'evaluacion') {
      html += `
        <p style="font-size: 13px; margin: 6px 0 12px 0;">
          <b>Probabilidad total P(O | λ):</b> <span style="font-family: monospace;">${formatearProbImpresion(resultado.probabilidadSecuencia)}</span>
        </p>
        ${renderizarTablaHmmImpresion('Variables Forward α_t(i)', resultado.estados, resultado.alfa, resultado.secuencia.map((o, t) => `t=${t + 1} (${o})`), formatearProbImpresion)}
        ${renderizarTablaHmmImpresion('Variables Backward β_t(i)', resultado.estados, resultado.beta, resultado.secuencia.map((o, t) => `t=${t + 1} (${o})`), formatearProbImpresion)}
        ${renderizarTablaHmmImpresion('Probabilidades posteriores γ_t(i)', resultado.estados, resultado.gamma, resultado.secuencia.map((o, t) => `t=${t + 1} (${o})`), v => v.toFixed(4))}`;
    } else if (resultado.problema === 'decodificacion') {
      html += `
        <p style="font-size: 13px; margin: 6px 0 6px 0;">
          <b>Secuencia óptima de estados ocultos Q*:</b> <span style="font-family: monospace;">${escapar(resultado.rutaOptima.join(' → '))}</span>
        </p>
        <p style="font-size: 12.5px; margin: 0 0 12px 0;">
          <b>Probabilidad máxima P*:</b> <span style="font-family: monospace;">${formatearProbImpresion(resultado.probabilidadOptima)}</span>
        </p>
        ${renderizarTablaHmmImpresion('Valores δ_t(i)', resultado.estados, resultado.delta, resultado.secuencia.map((o, t) => `t=${t + 1} (${o})`), formatearProbImpresion)}`;
    } else {
      const m = resultado.modeloEntrenado;
      html += `
        <p style="font-size: 12.5px; margin: 6px 0 12px 0;">
          <b>P(O | λ) inicial:</b> <span style="font-family: monospace;">${formatearProbImpresion(resultado.probabilidadInicial)}</span> &nbsp;|&nbsp;
          <b>P(O | λ) final:</b> <span style="font-family: monospace;">${formatearProbImpresion(resultado.probabilidadFinal)}</span> &nbsp;|&nbsp;
          <b>Iteraciones:</b> ${resultado.iteracionesEjecutadas} (${resultado.convergio ? 'convergió' : 'límite alcanzado'})
        </p>
        ${renderizarTablaHmmImpresion('Vector reestimado π̄', resultado.estados, [m.pi], null)}
        ${renderizarTablaHmmImpresion('Matriz reestimada Ā', resultado.estados, m.matrizA, resultado.estados)}
        ${renderizarTablaHmmImpresion('Matriz reestimada B̄', resultado.observaciones, m.matrizB, resultado.estados)}`;}}

  const numSeccionGrafo = resultado ? 3 : 2;
  const tablaResumenHmm = modelo.estados.map((nombre, i) => {
    const filaA = modelo.matrizA[i] || [];
    const filaB = modelo.matrizB[i] || [];
    let bestJ = 0;
    for (let j = 1; j < modelo.estados.length; j++) if ((filaA[j] || 0) > (filaA[bestJ] || 0)) bestJ = j;
    let bestK = 0;
    for (let k = 1; k < modelo.observaciones.length; k++) if ((filaB[k] || 0) > (filaB[bestK] || 0)) bestK = k;
    return `
      <tr>
        <td style="border: 1px solid #dcd8cf; padding: 4px 8px; font-family: monospace; color: #4a4843;">${String(i + 1).padStart(2, '0')}</td>
        <td style="border: 1px solid #dcd8cf; padding: 4px 8px;"><b>${escapar(nombre)}</b></td>
        <td style="border: 1px solid #dcd8cf; padding: 4px 8px; font-family: monospace; text-align: right;">${Number(modelo.pi[i] || 0).toFixed(4)}</td>
        <td style="border: 1px solid #dcd8cf; padding: 4px 8px;">${escapar(modelo.estados[bestJ] || '—')} (${Number(filaA[bestJ] || 0).toFixed(2)})</td>
        <td style="border: 1px solid #dcd8cf; padding: 4px 8px;">${escapar(modelo.observaciones[bestK] || '—')} (${Number(filaB[bestK] || 0).toFixed(2)})</td>
      </tr>`;}).join('');

  html += `
    <div style="page-break-before: always; break-before: page; page-break-inside: avoid;">
      <div style="border-bottom: 1.5px solid #141413; padding-bottom: 10px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: flex-end;">
        <div>
          <h2 style="margin: 0; font-size: 16px; font-weight: 600; letter-spacing: 0.02em; color: #141413;">
            ${numSeccionGrafo}. Diagrama de Estados Ocultos y Observaciones
          </h2>
          <div style="color: #4a4843; font-size: 12px; margin-top: 3px;">
            Transiciones de estado y emisiones principales de «${escapar(modelo.nombre || 'Modelo HMM')}»
          </div>
        </div>
        <div style="font-size: 11px; color: #4a4843; font-family: 'IBM Plex Mono', monospace;">
          Estados: <b>${modelo.estados.length}</b> &nbsp;|&nbsp; Observaciones: <b>${modelo.observaciones.length}</b>
        </div>
      </div>

      ${renderizarDiagramaHmmImpresion(modelo, resultado)}

      <h3 style="font-size: 12.5px; letter-spacing: 0.02em; margin: 18px 0 8px 0; color: #141413;">
        Resumen de estados ocultos y emisiones principales
      </h3>
      <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
        <thead>
          <tr style="background: #f3f1ec;">
            <th style="border: 1px solid #c8c3b8; padding: 5px 8px; text-align: left; width: 6%;">#</th>
            <th style="border: 1px solid #c8c3b8; padding: 5px 8px; text-align: left; width: 24%;">Estado oculto</th>
            <th style="border: 1px solid #c8c3b8; padding: 5px 8px; text-align: right; width: 16%;">Prob. inicial (π)</th>
            <th style="border: 1px solid #c8c3b8; padding: 5px 8px; text-align: left; width: 27%;">Transición más probable</th>
            <th style="border: 1px solid #c8c3b8; padding: 5px 8px; text-align: left; width: 27%;">Emisión más probable</th>
          </tr>
        </thead>
        <tbody>${tablaResumenHmm}</tbody>
      </table>
    </div>`;

  contenedor.innerHTML = html;}

export function iniciar(contenedor, { obtenerModo } = {}) {
  function dibujar() {
    if (obtenerModo && obtenerModo() === 'hmm') {
      dibujarReporteHmm(contenedor);
      return;}

    const { red, consulta, evidencia, resultado } = obtener();
    const fechaGeneracion = new Date().toLocaleString('es-ES', { dateStyle: 'full', timeStyle: 'short' });
    const totalArcos = red.nodos.reduce((acumulado, nodo) => acumulado + (nodo.padres?.length || 0), 0);

    let contenidoImpresion = `
      <div style="border-bottom: 1.5px solid #141413; padding-bottom: 12px; margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-end;">
          <div>
            <h1 style="margin: 0; font-size: 22px; font-weight: 600; letter-spacing: -0.02em; color: #141413;">
              ${escapar(red.nombre || 'Red Bayesiana')}
            </h1>
            <div style="color: #4a4843; font-size: 12.5px; margin-top: 4px;">
              Reporte de Estructura e Inferencia Probabilística por Eliminación de Variables
            </div>
          </div>
          <div style="text-align: right; font-size: 11px; color: #4a4843; font-family: 'IBM Plex Mono', monospace;">
            Generado: ${escapar(fechaGeneracion)}<br>
            Total Nodos: <b>${red.nodos.length}</b> &nbsp;|&nbsp; Arcos: <b>${totalArcos}</b>
          </div>
        </div>
      </div>

      <h2 style="font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; margin: 16px 0 10px 0; border-bottom: 1px solid #dcd8cf; padding-bottom: 4px;">
        1. Definición de Nodos y Tablas de Probabilidad Condicional (CPT)
      </h2>`;

    for (const nodo of red.nodos) {
      const textoPadres = nodo.padres.length > 0 ? nodo.padres.join(', ') : '(Ninguno - Variable Raíz)';
      contenidoImpresion += `
        <div style="margin-bottom: 16px; page-break-inside: avoid;">
          <h3 style="margin: 6px 0 2px 0; font-size: 13.5px; color: #1d4ed8;">
            Nodo: ${escapar(nodo.id)}
          </h3>
          <div style="font-size: 11.5px; color: #4a4843; margin-bottom: 6px;">
            <b>Estados:</b> [${escapar(nodo.estados.join(', '))}] &nbsp;|&nbsp;
            <b>Padres:</b> ${escapar(textoPadres)}
          </div>

          <table style="width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 8px;">
            <thead>
              <tr style="background: #f3f1ec;">
                ${nodo.padres.map(nombrePadre => `<th style="border: 1px solid #c8c3b8; padding: 4px 8px; text-align: left; font-family: monospace;">${escapar(nombrePadre)}</th>`).join('')}
                ${nodo.estados.map(estadoNodo => `<th style="border: 1px solid #c8c3b8; padding: 4px 8px; text-align: right; font-family: monospace;">P(${escapar(estadoNodo)})</th>`).join('')}
              </tr>
            </thead>
            <tbody>`;

      for (const clave of Object.keys(nodo.cpt)) {
        const valoresPadres = nodo.padres.length ? clave.split(',') : [];
        contenidoImpresion += '<tr>';
        valoresPadres.forEach(valorPadre => {
          contenidoImpresion += `<td style="border: 1px solid #dcd8cf; padding: 3px 8px; font-family: monospace; color: #4a4843;">${escapar(valorPadre)}</td>`;});
        nodo.cpt[clave].forEach(probabilidad => {
          contenidoImpresion += `<td style="border: 1px solid #dcd8cf; padding: 3px 8px; text-align: right; font-family: monospace;">${Number(probabilidad).toFixed(4)}</td>`;});
        contenidoImpresion += '</tr>';}

      contenidoImpresion += `
            </tbody>
          </table>
        </div>`;}

    if (resultado) {
      contenidoImpresion += `
        <h2 style="font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; margin: 24px 0 10px 0; border-bottom: 1px solid #dcd8cf; padding-bottom: 4px; page-break-before: auto;">
          2. Consulta de Inferencia Probabilística
        </h2>

        <div style="background: #faf9f6; border: 1px solid #dcd8cf; border-left: 2.5px solid #1d4ed8; padding: 10px 12px; margin-bottom: 14px;">
          <div style="font-size: 14px; font-weight: 600; font-family: monospace; color: #1d4ed8;">
            ${escapar(descripcionConsulta(resultado))}
          </div>
          <div style="font-size: 11.5px; color: #4a4843; margin-top: 6px; font-family: monospace;">
            <b>P(Evidencia):</b> ${resultado.probabilidadEvidencia.toFixed(6)} &nbsp;|&nbsp;
            <b>Variables Ocultas Eliminadas:</b> [${escapar(resultado.ordenDeEliminacion.join(', ') || 'ninguna')}]
          </div>
        </div>

        <h3 style="font-size: 13px; margin: 8px 0;">Distribución Posterior Calculada</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 16px;">
          <thead>
            <tr style="background: #f3f1ec;">
              <th style="border: 1px solid #c8c3b8; padding: 6px 10px; text-align: left;">Asignación de Consulta</th>
              <th style="border: 1px solid #c8c3b8; padding: 6px 10px; text-align: right;">Probabilidad Posterior</th>
              <th style="border: 1px solid #c8c3b8; padding: 6px 10px; text-align: right;">Porcentaje</th>
            </tr>
          </thead>
          <tbody>
            ${resultado.distribucion
              .map(fila => {
                const textoAsignacion = Object.entries(fila.asignacion)
                  .map(([nombreVariable, valorEstado]) => `${nombreVariable} = ${valorEstado}`)
                  .join(', ');
                return `
                  <tr>
                    <td style="border: 1px solid #dcd8cf; padding: 5px 10px;"><b>${escapar(textoAsignacion)}</b></td>
                    <td style="border: 1px solid #dcd8cf; padding: 5px 10px; text-align: right; font-family: monospace;">${fila.probabilidad.toFixed(6)}</td>
                    <td style="border: 1px solid #dcd8cf; padding: 5px 10px; text-align: right; font-family: monospace;">${(fila.probabilidad * 100).toFixed(2)}%</td>
                  </tr>`;})
              .join('')}
          </tbody>
        </table>

        ${
          resultado.pasos.length > 0
            ? `
          <h3 style="font-size: 13px; margin: 8px 0;">Traza de Factores (Eliminación de Variables)</h3>
          <ol style="font-size: 11px; line-height: 1.6; color: #444; padding-left: 20px;">
            ${resultado.pasos
              .map(
                paso => `
              <li>
                Eliminación de variable oculta <b>${escapar(paso.variable)}</b>:
                Multiplica ${paso.factoresMultiplicados.map(variablesFactor => `f(${escapar(variablesFactor.join(','))})`).join(' · ')}
                y suma sobre ${escapar(paso.variable)} &rarr; Factor resultante: <b>f(${escapar(paso.factorResultante.variables.join(','))})</b>
              </li>`)
              .join('')}
          </ol>`
            : ''}`;}

    const numeroSeccionGrafo = resultado ? 3 : 2;
    contenidoImpresion += `
      <div style="page-break-before: always; break-before: page; page-break-inside: avoid;">
        <div style="border-bottom: 1.5px solid #141413; padding-bottom: 10px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: flex-end;">
          <div>
            <h2 style="margin: 0; font-size: 16px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; color: #141413;">
              ${numeroSeccionGrafo}. Distribución Gráfica de la Red Bayesiana
            </h2>
            <div style="color: #4a4843; font-size: 12px; margin-top: 3px;">
              Topología dirigida acíclica y estados de variables de «${escapar(red.nombre || 'Red Bayesiana')}»
            </div>
          </div>
          <div style="font-size: 11px; color: #4a4843; font-family: 'IBM Plex Mono', monospace;">
            Nodos: <b>${red.nodos.length}</b> &nbsp;|&nbsp; Relaciones: <b>${totalArcos}</b>
          </div>
        </div>

        ${renderizarGrafoImpresion(red, consulta, evidencia)}

        <h3 style="font-size: 12.5px; text-transform: uppercase; letter-spacing: 0.04em; margin: 18px 0 8px 0; color: #141413;">
          Resumen de Relaciones de Dependencia
        </h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
          <thead>
            <tr style="background: #f3f1ec;">
              <th style="border: 1px solid #c8c3b8; padding: 5px 8px; text-align: left; width: 6%;">#</th>
              <th style="border: 1px solid #c8c3b8; padding: 5px 8px; text-align: left; width: 22%;">Nodo</th>
              <th style="border: 1px solid #c8c3b8; padding: 5px 8px; text-align: left; width: 26%;">Estados Posibles</th>
              <th style="border: 1px solid #c8c3b8; padding: 5px 8px; text-align: left; width: 26%;">Depende de (Padres)</th>
              <th style="border: 1px solid #c8c3b8; padding: 5px 8px; text-align: left; width: 20%;">Papel en Consulta</th>
            </tr>
          </thead>
          <tbody>
            ${red.nodos
              .map((nodo, posicionNodo) => {
                const papelEnConsulta = consulta.includes(nodo.id)
                  ? 'Consulta (Q)'
                  : nodo.id in evidencia
                  ? `Evidencia (${nodo.id} = ${evidencia[nodo.id]})`
                  : 'Oculta / No observada';
                return `
                  <tr>
                    <td style="border: 1px solid #dcd8cf; padding: 4px 8px; font-family: monospace; color: #4a4843;">${String(posicionNodo + 1).padStart(2, '0')}</td>
                    <td style="border: 1px solid #dcd8cf; padding: 4px 8px; font-weight: 600;">${escapar(nodo.id)}</td>
                    <td style="border: 1px solid #dcd8cf; padding: 4px 8px; font-family: monospace;">${escapar(nodo.estados.join(', '))}</td>
                    <td style="border: 1px solid #dcd8cf; padding: 4px 8px;">${nodo.padres.length ? escapar(nodo.padres.join(', ')) : '<span style="color:#706d65">Raíz (sin padres)</span>'}</td>
                    <td style="border: 1px solid #dcd8cf; padding: 4px 8px; font-family: monospace;">${escapar(papelEnConsulta)}</td>
                  </tr>`;})
              .join('')}
          </tbody>
        </table>
      </div>`;

    contenedor.innerHTML = contenidoImpresion;}

  suscribir(dibujar);
  suscribirHmm(dibujar);
  window.addEventListener('beforeprint', dibujar);
  dibujar();
  return { actualizar: dibujar };}
