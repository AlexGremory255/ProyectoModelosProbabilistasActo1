import {
obtenerHmm,
suscribirHmm,
renombrarModeloHmm,
agregarEstadoHmm,
eliminarEstadoHmm,
renombrarEstadoHmm,
agregarObservacionHmm,
eliminarObservacionHmm,
renombrarObservacionHmm,
cambiarPiHmm,
cambiarAHmm,
cambiarBHmm,
distribuirIgualHmm,
distribuirAleatorioHmm
} from '../estadoHmm.js';
import { escapar } from '../estado.js';
import {
minimoEstadosHmm,
maximoEstadosHmm,
minimoObservacionesHmm,
maximoObservacionesHmm,
toleranciaSumaHmm
} from '../logica/hmm/validacionHmm.js';
import { iconos, avisar } from './dialogos.js';

const iconoFlecha = '<svg class="acordeon-flecha" viewBox="0 0 16 16" aria-hidden="true"><path class="trazo-h" d="M3 7.5h10v1H3z"/><path class="trazo-v" d="M7.5 3h1v10h-1z"/></svg>';
const seccionesAbiertas = { estados: true, observaciones: true, matrices: true };

const leerNumero = t => {
const limpio = String(t).trim().replace(',', '.');
return limpio ? Number(limpio) : NaN;};

const formatearNumero = v => (typeof v === 'number' && Number.isFinite(v) ? String(Number(v.toFixed(6))) : '');

function estadoPill(errores, mostrarErrores) {
if (!errores.length) return { clase: '', texto: 'Listo para calcular' };
if (mostrarErrores) return { clase: 'con-errores', texto: 'Requiere correcciones' };
return { clase: 'incompleta', texto: 'Pendiente de llenar' };}

function avisoHtml(errores, mostrarErrores) {
if (!mostrarErrores || !errores.length) return '';
return `
<div class="aviso aviso-error" role="alert">
${iconos.error}
<div>
<p class="aviso-titulo">El modelo tiene ${errores.length === 1 ? 'un problema' : `${errores.length} problemas`}</p>
<ul>${errores.map(m => `<li>${escapar(m)}</li>`).join('')}</ul>
</div>
</div>`;}

function celdaSuma(fila, clave) {
const valida = fila.every(v => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1);
const suma = fila.reduce((a, v) => a + (Number.isFinite(v) ? v : 0), 0);
const ok = valida && Math.abs(suma - 1) <= toleranciaSumaHmm;
return `<td class="suma ${ok ? '' : 'incorrecta'}" data-suma-hmm="${escapar(clave)}">${ok ? '1' : suma.toFixed(3)}</td>`;}

function bloqueEtiquetas(tipo, items, min, max) {
const esEst = tipo === 'estados';
return `
<details class="acordeon" data-seccion="${tipo}" ${seccionesAbiertas[tipo] ? 'open' : ''}>
<summary>${esEst ? 'Estados ocultos' : 'Observaciones'} <span class="acordeon-extra">${items.length} de ${max}</span>${iconoFlecha}</summary>
<div class="acordeon-contenido">
<div class="lista-hmm-elementos">
${items.map((nombre, i) => `
<div class="fila-hmm-item">
<span class="nodo-pastilla" aria-hidden="true">${esEst ? 'S' : 'O'}${i + 1}</span>
<input class="entrada entrada-chica" id="${tipo}-item-${i}" ${esEst ? 'data-estado-idx' : 'data-obs-idx'}="${i}" value="${escapar(nombre)}" autocomplete="off">
<button type="button" class="boton-quitar-hmm" ${esEst ? 'data-eliminar-estado' : 'data-eliminar-obs'}="${i}" ${items.length <= min ? 'disabled' : ''} title="Eliminar" aria-label="Eliminar ${escapar(nombre)}">×</button>
</div>`).join('')}
</div>
<div class="acciones-fila" style="justify-content:flex-start">
<button type="button" id="${esEst ? 'btnAgregarEstadoHmm' : 'btnAgregarObsHmm'}" class="boton boton-terciario boton-chico" ${items.length >= max ? 'disabled' : ''}>
<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8.5 3v4.5H13v1H8.5V13h-1V8.5H3v-1h4.5V3z"/></svg>
${items.length >= max ? `Límite de ${max}` : esEst ? 'Agregar estado' : 'Agregar observación'}
</button>
</div>
</div>
</details>`;}

function tablaMatriz(titulo, columnas, filas, prefijo, tipoMatriz) {
return `
<div class="bloque-matriz">
<p class="etiqueta" style="margin-bottom:6px">${titulo}</p>
<div class="tabla-contenedor">
<table class="tabla tabla-compacta tabla-matriz">
<thead><tr>${prefijo ? '<th></th>' : ''}${columnas.map(c => `<th class="numero">${escapar(c)}</th>`).join('')}<th class="numero">Suma</th></tr></thead>
<tbody>
${filas.map(({ etiqueta, valores, fila }) => `
<tr>
${prefijo ? `<td class="celda-padre">${escapar(etiqueta)}</td>` : ''}
${valores.map((v, col) => `<td class="celda-entrada"><input class="entrada-prob" inputmode="decimal" autocomplete="off" id="hmm-${tipoMatriz}-${fila}-${col}" aria-label="${escapar(titulo)} ${escapar(etiqueta || '')} ${escapar(columnas[col])}" data-matriz="${tipoMatriz}" data-fila="${fila}" data-col="${col}" value="${formatearNumero(v)}"></td>`).join('')}
${celdaSuma(valores, `${tipoMatriz}-${fila}`)}
</tr>`).join('')}
</tbody>
</table>
</div>
</div>`;}

export function iniciar(contenedor) {
function refrescarResumen() {
const { modelo, errores, mostrarErrores } = obtenerHmm();
const pill = estadoPill(errores, mostrarErrores);
const ind = contenedor.querySelector('.estado-red');
if (ind) {
ind.className = `estado-red ${pill.clase}`.trim();
ind.textContent = pill.texto;}
const aviso = contenedor.querySelector('#avisoHmm');
if (aviso) aviso.innerHTML = avisoHtml(errores, mostrarErrores);

const fijarSuma = (clave, fila) => {
const el = contenedor.querySelector(`[data-suma-hmm="${clave}"]`);
if (el) el.outerHTML = celdaSuma(fila, clave);};
fijarSuma('pi-0', modelo.pi);
modelo.matrizA.forEach((f, i) => fijarSuma(`A-${i}`, f));
modelo.matrizB.forEach((f, i) => fijarSuma(`B-${i}`, f));}

function dibujar(origen) {
if (origen === 'matriz' || origen === 'nombre' || origen === 'validacion') {
refrescarResumen();
return;}

const { modelo, errores, mostrarErrores } = obtenerHmm();
const pill = estadoPill(errores, mostrarErrores);
const enfocado = document.activeElement && contenedor.contains(document.activeElement) ? document.activeElement.id : null;
const scroll = contenedor.scrollTop;

contenedor.innerHTML = `
<div class="panel-encabezado">
<div>
<h2 class="panel-titulo">Modelo HMM</h2>
<p class="estado-red ${pill.clase}">${pill.texto}</p>
</div>
</div>
<div class="panel-cuerpo">
<div class="campo">
<label class="etiqueta" for="nombreHmm">Nombre del modelo</label>
<input id="nombreHmm" class="entrada" value="${escapar(modelo.nombre || '')}" autocomplete="off">
</div>
<div id="avisoHmm">${avisoHtml(errores, mostrarErrores)}</div>
</div>
${bloqueEtiquetas('estados', modelo.estados, minimoEstadosHmm, maximoEstadosHmm)}
${bloqueEtiquetas('observaciones', modelo.observaciones, minimoObservacionesHmm, maximoObservacionesHmm)}
<details class="acordeon" data-seccion="matrices" ${seccionesAbiertas.matrices ? 'open' : ''}>
<summary>Matrices (π, A, B)${iconoFlecha}</summary>
<div class="acordeon-contenido">
<div class="acciones-fila" style="justify-content:flex-start;flex-wrap:wrap;margin-top:0;margin-bottom:14px">
<button type="button" id="btnIgualHmm" class="boton boton-fantasma boton-chico">Repartir igual</button>
<button type="button" id="btnAleatorioHmm" class="boton boton-fantasma boton-chico">Repartir aleatorio</button>
</div>
${tablaMatriz('Distribución inicial π', modelo.estados, [{ etiqueta: '', valores: modelo.pi, fila: 0 }], false, 'pi')}
${tablaMatriz('Transición A (de fila a columna)', modelo.estados, modelo.matrizA.map((v, i) => ({ etiqueta: modelo.estados[i], valores: v, fila: i })), true, 'A')}
${tablaMatriz('Emisión B (estado → observación)', modelo.observaciones, modelo.matrizB.map((v, i) => ({ etiqueta: modelo.estados[i], valores: v, fila: i })), true, 'B')}
</div>
</details>`;

contenedor.scrollTop = scroll;
if (enfocado) document.getElementById(enfocado)?.focus();
contenedor.querySelectorAll('details[data-seccion]').forEach(d => {
d.addEventListener('toggle', () => { seccionesAbiertas[d.dataset.seccion] = d.open; });});}

contenedor.addEventListener('input', e => {
const el = e.target;
if (el.id === 'nombreHmm') {
renombrarModeloHmm(el.value);
return;}
if (el.dataset.matriz) {
const val = leerNumero(el.value);
const fila = Number(el.dataset.fila);
const col = Number(el.dataset.col);
if (el.dataset.matriz === 'pi') cambiarPiHmm(col, val);
else if (el.dataset.matriz === 'A') cambiarAHmm(fila, col, val);
else cambiarBHmm(fila, col, val);}});

contenedor.addEventListener('change', e => {
const el = e.target;
if (el.dataset.estadoIdx !== undefined) {
const idx = Number(el.dataset.estadoIdx);
if (!renombrarEstadoHmm(idx, el.value)) {
el.value = obtenerHmm().modelo.estados[idx];
avisar('El nombre de estado no puede estar vacío, repetirse ni llevar comas.', 'error');}}
if (el.dataset.obsIdx !== undefined) {
const idx = Number(el.dataset.obsIdx);
if (!renombrarObservacionHmm(idx, el.value)) {
el.value = obtenerHmm().modelo.observaciones[idx];
avisar('La observación no puede estar vacía, repetirse ni llevar comas.', 'error');}}});

contenedor.addEventListener('click', e => {
const btn = e.target.closest('button');
if (!btn) return;
if (btn.dataset.eliminarEstado !== undefined) eliminarEstadoHmm(Number(btn.dataset.eliminarEstado));
else if (btn.dataset.eliminarObs !== undefined) eliminarObservacionHmm(Number(btn.dataset.eliminarObs));
else if (btn.id === 'btnAgregarEstadoHmm') agregarEstadoHmm();
else if (btn.id === 'btnAgregarObsHmm') agregarObservacionHmm();
else if (btn.id === 'btnIgualHmm') distribuirIgualHmm();
else if (btn.id === 'btnAleatorioHmm') distribuirAleatorioHmm();});

suscribirHmm(dibujar);
dibujar();}
