import {
obtenerHmm,
suscribirHmm,
actualizarHmm,
marcarErroresHmm,
cambiarProblemaHmm,
cambiarSecuenciaHmm,
cambiarMaxIteracionesHmm,
aplicarModeloEntrenadoHmm
} from '../estadoHmm.js';
import { escapar } from '../estado.js';
import { decidirAlgoritmoHmm, resolverProblemaHmm } from '../logica/hmm/selectorAlgoritmo.js';
import { iconos, avisar } from './dialogos.js';

const iconoFlecha = '<svg class="acordeon-flecha" viewBox="0 0 16 16" aria-hidden="true"><path class="trazo-h" d="M3 7.5h10v1H3z"/><path class="trazo-v" d="M7.5 3h1v10h-1z"/></svg>';

function formatearProb(v) {
if (!Number.isFinite(v)) return '—';
if (v === 0) return '0';
return Math.abs(v) < 0.0001 ? v.toExponential(4) : v.toFixed(6);}

function tablaMatrizSoloLectura(titulo, cols, filas, etiquetas, secuencia, fmt) {
return `
<p class="etiqueta" style="margin:12px 0 6px">${titulo}</p>
<div class="tabla-contenedor">
<table class="tabla tabla-compacta">
<thead><tr>${secuencia ? '<th>t</th><th>Obs</th>' : etiquetas ? '<th></th>' : ''}${cols.map(c => `<th class="numero">${escapar(c)}</th>`).join('')}</tr></thead>
<tbody>
${filas.map((fila, idx) => `
<tr>
${secuencia ? `<td class="celda-padre">t=${idx + 1}</td><td class="celda-padre">${escapar(secuencia[idx] || '')}</td>` : etiquetas ? `<td class="celda-padre">${escapar(etiquetas[idx])}</td>` : ''}
${fila.map(v => `<td class="numero">${escapar(String(fmt(v)))}</td>`).join('')}
</tr>`).join('')}
</tbody>
</table>
</div>`;}

function bloqueResultado(res, pasosAbiertos) {
if (!res) return '';

let cabecera = '';
let cuerpoPasos = '';
let tituloPasos = 'Tablas paso a paso';

if (res.problema === 'evaluacion') {
cabecera = `
<div class="datos">
<div class="dato"><div class="etiqueta">Probabilidad P(O | λ)</div><div class="dato-valor">${formatearProb(res.probabilidadSecuencia)}</div></div>
<div class="dato"><div class="etiqueta">Longitud de secuencia</div><div class="dato-valor">${res.secuencia.length} pasos</div></div>
</div>
<p class="etiqueta" style="margin:16px 0 6px">Estado más probable en cada paso γ_t(i)</p>
<div class="tabla-contenedor">
<table class="tabla tabla-compacta">
<thead><tr><th>t</th><th>Obs</th><th>Estado</th><th class="numero">γ_t(i)</th></tr></thead>
<tbody>${res.estadosMasProbablesPorTiempo.map(f => `<tr><td class="celda-padre">t=${f.tiempo}</td><td>${escapar(f.observacion)}</td><td><strong>${escapar(f.estado)}</strong></td><td class="numero">${(f.probabilidad * 100).toFixed(2)} %</td></tr>`).join('')}</tbody>
</table>
</div>`;
tituloPasos = 'Tablas paso a paso (α, β, γ)';
cuerpoPasos = tablaMatrizSoloLectura('Variables Forward α_t(i)', res.estados, res.alfa, null, res.secuencia, formatearProb) +
tablaMatrizSoloLectura('Variables Backward β_t(i)', res.estados, res.beta, null, res.secuencia, formatearProb) +
tablaMatrizSoloLectura('Probabilidades posteriores γ_t(i)', res.estados, res.gamma, null, res.secuencia, v => v.toFixed(4));
} else if (res.problema === 'decodificacion') {
cabecera = `
<div class="formula" style="margin-bottom:10px">Q* = ${res.rutaOptima.map(escapar).join(' → ')}</div>
<div class="datos">
<div class="dato"><div class="etiqueta">Probabilidad óptima P*</div><div class="dato-valor">${formatearProb(res.probabilidadOptima)}</div></div>
<div class="dato"><div class="etiqueta">Pasos decodificados</div><div class="dato-valor">${res.rutaOptima.length}</div></div>
</div>`;
tituloPasos = 'Tablas paso a paso (δ, ψ)';
cuerpoPasos = tablaMatrizSoloLectura('Probabilidad máxima δ_t(i)', res.estados, res.delta, null, res.secuencia, formatearProb) +
tablaMatrizSoloLectura('Punteros previos ψ_t(i)', res.estados, res.psi, null, res.secuencia, idx => (idx < 0 ? '—' : res.estados[idx]));
} else {
const m = res.modeloEntrenado;
cabecera = `
<div class="datos">
<div class="dato"><div class="etiqueta">P(O | λ) inicial</div><div class="dato-valor">${formatearProb(res.probabilidadInicial)}</div></div>
<div class="dato"><div class="etiqueta">P(O | λ) final</div><div class="dato-valor">${formatearProb(res.probabilidadFinal)}</div></div>
<div class="dato"><div class="etiqueta">Iteraciones</div><div class="dato-valor">${res.iteracionesEjecutadas}</div></div>
<div class="dato"><div class="etiqueta">Convergencia</div><div class="dato-valor">${res.convergio ? 'Alcanzada' : 'Por iteraciones'}</div></div>
</div>
<button type="button" id="btnAplicarEntrenado" class="boton boton-terciario boton-bloque" style="margin-top:12px">Aplicar parámetros entrenados al modelo</button>`;
tituloPasos = 'Historial y parámetros reestimados (π̄, Ā, B̄)';
cuerpoPasos = `
<p class="etiqueta" style="margin:8px 0 6px">Evolución por iteración</p>
<div class="tabla-contenedor">
<table class="tabla tabla-compacta">
<thead><tr><th>Iter</th><th class="numero">Antes</th><th class="numero">Después</th></tr></thead>
<tbody>${res.historial.map(h => `<tr><td class="celda-padre">#${h.iteracion}</td><td class="numero">${formatearProb(h.probabilidadAntes)}</td><td class="numero">${formatearProb(h.probabilidadDespues)}</td></tr>`).join('')}</tbody>
</table>
</div>
${tablaMatrizSoloLectura('Vector reestimado π̄', res.estados, [m.pi], null, null, v => v.toFixed(4))}
${tablaMatrizSoloLectura('Matriz reestimada Ā', res.estados, m.matrizA, res.estados, null, v => v.toFixed(4))}
${tablaMatrizSoloLectura('Matriz reestimada B̄', res.observaciones, m.matrizB, res.estados, null, v => v.toFixed(4))}`;}

return `
<div class="seccion seccion-resultado">
<div class="seccion-encabezado"><h3 class="seccion-titulo">Resultado — ${escapar(res.algoritmo)}</h3></div>
${cabecera}
</div>
<details class="acordeon" id="detallePasosHmm" style="margin:20px -20px 0" ${pasosAbiertos ? 'open' : ''}>
<summary>${tituloPasos}${iconoFlecha}</summary>
<div class="acordeon-contenido">${cuerpoPasos}</div>
</details>`;}

export function iniciar(contenedor) {
let errorEjecucion = null;
let pasosAbiertos = false;

function dibujar(origen) {
if (origen === 'nombre') return;
const { modelo, problema, secuencia, maxIteraciones, resultado, errores } = obtenerHmm();
const info = problema ? decidirAlgoritmoHmm(problema) : { algoritmo: '', titulo: '', descripcion: '' };
const scroll = contenedor.scrollTop;

contenedor.innerHTML = `
<div class="panel-encabezado">
<div><h2 class="panel-titulo">Resolución HMM</h2>${info.algoritmo ? `<span class="panel-subtitulo">${escapar(info.algoritmo)}</span>` : ''}</div>
</div>
<div class="panel-cuerpo">
<div class="campo" style="margin-bottom:12px">
<label class="etiqueta" for="selectorProblemaHmm">¿Qué quieres resolver?</label>
<select id="selectorProblemaHmm" class="lista">
<option value="" ${!problema ? 'selected' : ''}>Elige un problema…</option>
<option value="evaluacion" ${problema === 'evaluacion' ? 'selected' : ''}>Probabilidad de una secuencia (Evaluación)</option>
<option value="decodificacion" ${problema === 'decodificacion' ? 'selected' : ''}>Estados ocultos más probables (Decodificación)</option>
<option value="aprendizaje" ${problema === 'aprendizaje' ? 'selected' : ''}>Ajustar las matrices del modelo (Aprendizaje)</option>
</select>
${info.algoritmo ? `<p class="ayuda" style="margin-top:6px">Método seleccionado: <strong>${escapar(info.algoritmo)}</strong> — ${escapar(info.descripcion)}</p>` : ''}
</div>
<div class="seccion" style="margin-top:16px">
<div class="seccion-encabezado">
<h3 class="seccion-titulo">Secuencia de observaciones</h3>
<button type="button" id="btnLimpiarSeqHmm" class="boton-enlace" ${secuencia.length ? '' : 'hidden'}>Limpiar</button>
</div>
<div class="chips-secuencia">
${secuencia.length
? secuencia.map((s, pos) => `<span class="chip-obs"><span class="ayuda">t=${pos + 1}</span><strong>${escapar(s)}</strong><button type="button" data-quitar-seq="${pos}" title="Quitar" aria-label="Quitar ${escapar(s)} en paso ${pos + 1}">×</button></span>`).join('')
: '<span class="ayuda">Agrega al menos una observación de abajo.</span>'}
</div>
<p class="ayuda" style="margin:10px 0 6px">Añadir símbolo:</p>
<div class="acciones-fila" style="justify-content:flex-start;flex-wrap:wrap;margin-top:0">
${modelo.observaciones.map((s, idx) => `<button type="button" class="boton boton-secundario boton-chico" data-agregar-seq="${idx}">+ ${escapar(s)}</button>`).join('')}
</div>
</div>
${problema === 'aprendizaje' ? `<div class="campo" style="margin-top:16px"><label class="etiqueta" for="maxIteracionesHmm">Máximo de iteraciones (Baum-Welch)</label><input id="maxIteracionesHmm" class="entrada" type="number" min="1" max="200" value="${maxIteraciones}"></div>` : ''}
<button type="button" id="btnCalcularHmm" class="boton boton-primario boton-bloque" style="margin-top:16px"><span>${info.algoritmo ? `Calcular (${escapar(info.algoritmo)})` : 'Calcular'}</span><span aria-hidden="true">→</span></button>
${errorEjecucion ? `<div class="aviso aviso-error" style="margin-top:14px" role="alert">${iconos.error}<p>${escapar(errorEjecucion)}</p></div>` : ''}
${bloqueResultado(resultado, pasosAbiertos)}
</div>`;

contenedor.scrollTop = scroll;
const det = contenedor.querySelector('#detallePasosHmm');
if (det) det.addEventListener('toggle', () => { pasosAbiertos = det.open; });}

contenedor.addEventListener('change', e => {
if (e.target.id === 'selectorProblemaHmm') {
errorEjecucion = null;
cambiarProblemaHmm(e.target.value);
return;}
if (e.target.id === 'maxIteracionesHmm') cambiarMaxIteracionesHmm(e.target.value);});

contenedor.addEventListener('click', e => {
const btn = e.target.closest('button');
if (!btn) return;
if (btn.dataset.agregarSeq !== undefined) {
errorEjecucion = null;
const sim = obtenerHmm().modelo.observaciones[Number(btn.dataset.agregarSeq)];
cambiarSecuenciaHmm([...obtenerHmm().secuencia, sim]);
} else if (btn.dataset.quitarSeq !== undefined) {
errorEjecucion = null;
const pos = Number(btn.dataset.quitarSeq);
cambiarSecuenciaHmm(obtenerHmm().secuencia.filter((_, i) => i !== pos));
} else if (btn.id === 'btnLimpiarSeqHmm') {
errorEjecucion = null;
cambiarSecuenciaHmm([]);
} else if (btn.id === 'btnCalcularHmm') {
errorEjecucion = null;
const { problema, modelo, secuencia, maxIteraciones, errores } = obtenerHmm();
if (!problema) {
errorEjecucion = 'Selecciona primero el tipo de problema.';
dibujar();
return;}
if (errores.length) {
errorEjecucion = errores[0];
marcarErroresHmm(true);
return;}
try {
actualizarHmm({ resultado: resolverProblemaHmm(problema, modelo, secuencia, { maxIteraciones }) });
} catch (err) {
errorEjecucion = err.message;
dibujar();}
} else if (btn.id === 'btnAplicarEntrenado') {
if (aplicarModeloEntrenadoHmm()) avisar('Parámetros reestimados aplicados al modelo actual.', 'exito');}});

suscribirHmm(dibujar);
dibujar();}
