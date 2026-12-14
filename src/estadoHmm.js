import {
validarModeloHmm,
validarSecuenciaHmm,
minimoEstadosHmm,
maximoEstadosHmm,
minimoObservacionesHmm,
maximoObservacionesHmm,
problemasHmmValidos
} from './logica/hmm/validacionHmm.js';

const redondear = v => Math.round(v * 1e6) / 1e6;
const filaCeros = largo => new Array(largo).fill(0);

function normalizarFila(fila) {
const limpios = fila.map(v => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0));
const suma = limpios.reduce((a, b) => a + b, 0);
if (suma <= 0) return filaUniforme(fila.length);

const norm = limpios.map(v => redondear(v / suma));
let parcial = norm.slice(0, -1).reduce((a, b) => a + b, 0);
if (parcial > 1) {
let idxMax = 0;
for (let i = 1; i < norm.length - 1; i++) if (norm[i] > norm[idxMax]) idxMax = i;
norm[idxMax] = redondear(Math.max(0, norm[idxMax] - (parcial - 1)));
parcial = norm.slice(0, -1).reduce((a, b) => a + b, 0);}
norm[fila.length - 1] = redondear(Math.max(0, 1 - parcial));
return norm;}

const filaUniforme = largo => normalizarFila(new Array(largo).fill(1));
const filaAleatoria = largo => normalizarFila(Array.from({ length: largo }, () => Math.random() * 0.9 + 0.1));

function crearModeloBase(problema = '', nombre = 'HMM nuevo') {
const modelo = {
nombre,
estados: ['S1', 'S2'],
observaciones: ['O1', 'O2'],
pi: filaCeros(2),
matrizA: [filaCeros(2), filaCeros(2)],
matrizB: [filaCeros(2), filaCeros(2)]};
if (problemasHmmValidos.includes(problema)) modelo.problema = problema;
return modelo;}

function calcularErrores(modelo, secuencia) {
const errores = [...validarModeloHmm(modelo).errores];
if (Array.isArray(modelo.observaciones) && modelo.observaciones.length > 0) {
errores.push(...validarSecuenciaHmm(secuencia, modelo.observaciones).errores);}
return errores;}

const estadoHmm = {
modelo: crearModeloBase('', 'HMM nuevo'),
problema: '',
secuencia: ['O1', 'O2'],
maxIteraciones: 10,
resultado: null,
mostrarErrores: false,
errores: []};

estadoHmm.errores = calcularErrores(estadoHmm.modelo, estadoHmm.secuencia);
const suscriptoresHmm = [];

export const obtenerHmm = () => estadoHmm;
export const suscribirHmm = fn => { suscriptoresHmm.push(fn); };

export function actualizarHmm(cambio = {}, origen = null) {
Object.assign(estadoHmm, cambio);
estadoHmm.errores = calcularErrores(estadoHmm.modelo, estadoHmm.secuencia);
if (!estadoHmm.errores.length) estadoHmm.mostrarErrores = false;
suscriptoresHmm.forEach(fn => fn(origen));}

export function marcarErroresHmm(visible) {
estadoHmm.mostrarErrores = Boolean(visible);
suscriptoresHmm.forEach(fn => fn('validacion'));}

export function nuevoModeloHmm(nombre, problema = '') {
const prob = problemasHmmValidos.includes(problema) ? problema : '';
actualizarHmm({
modelo: crearModeloBase(prob, nombre || 'HMM nuevo'),
problema: prob,
secuencia: ['O1', 'O2'],
mostrarErrores: false,
resultado: null});}

export function cambiarProblemaHmm(tipoProblema) {
if (!tipoProblema) {
delete estadoHmm.modelo.problema;
actualizarHmm({ problema: '', resultado: null }, 'problema');
return true;}
if (!problemasHmmValidos.includes(tipoProblema)) return false;
estadoHmm.modelo.problema = tipoProblema;
actualizarHmm({ problema: tipoProblema, resultado: null }, 'problema');
return true;}

export function renombrarModeloHmm(nombre) {
estadoHmm.modelo.nombre = (nombre || '').trim() || 'HMM sin nombre';
actualizarHmm({}, 'nombre');}

function nombreDisponible(lista, prefijo) {
let i = lista.length + 1;
while (lista.includes(`${prefijo}${i}`)) i++;
return `${prefijo}${i}`;}

export function agregarEstadoHmm(nombre) {
const { estados, pi, matrizA, matrizB, observaciones } = estadoHmm.modelo;
if (estados.length >= maximoEstadosHmm) return false;
const etiqueta = nombre ? nombre.trim() : nombreDisponible(estados, 'S');
if (!etiqueta || etiqueta.includes(',') || estados.includes(etiqueta)) return false;

estados.push(etiqueta);
pi.push(0);
matrizA.forEach(fila => fila.push(0));
matrizA.push(filaCeros(estados.length));
matrizB.push(filaCeros(observaciones.length));
actualizarHmm({ resultado: null });
return true;}

export function eliminarEstadoHmm(indice) {
const { estados, pi, matrizA, matrizB } = estadoHmm.modelo;
if (estados.length <= minimoEstadosHmm || indice < 0 || indice >= estados.length) return false;

estados.splice(indice, 1);
pi.splice(indice, 1);
matrizA.splice(indice, 1);
matrizA.forEach(fila => fila.splice(indice, 1));
matrizB.splice(indice, 1);
actualizarHmm({ resultado: null });
return true;}

function renombrarEnLista(lista, indice, nuevoNombre) {
if (indice < 0 || indice >= lista.length) return null;
const limpio = (nuevoNombre || '').trim();
if (!limpio || limpio.includes(',') || lista.some((actual, pos) => pos !== indice && actual === limpio)) return null;
const anterior = lista[indice];
lista[indice] = limpio;
return { anterior, limpio };}

export function renombrarEstadoHmm(indice, nuevoNombre) {
if (!renombrarEnLista(estadoHmm.modelo.estados, indice, nuevoNombre)) return false;
actualizarHmm({ resultado: null }, 'estados');
return true;}

export function agregarObservacionHmm(nombre) {
const { observaciones, matrizB } = estadoHmm.modelo;
if (observaciones.length >= maximoObservacionesHmm) return false;
const simbolo = nombre ? nombre.trim() : nombreDisponible(observaciones, 'O');
if (!simbolo || simbolo.includes(',') || observaciones.includes(simbolo)) return false;

observaciones.push(simbolo);
matrizB.forEach(fila => fila.push(0));
actualizarHmm({ resultado: null });
return true;}

export function eliminarObservacionHmm(indice) {
const { observaciones, matrizB } = estadoHmm.modelo;
if (observaciones.length <= minimoObservacionesHmm || indice < 0 || indice >= observaciones.length) return false;

const eliminado = observaciones[indice];
observaciones.splice(indice, 1);
matrizB.forEach(fila => fila.splice(indice, 1));
estadoHmm.secuencia = estadoHmm.secuencia.filter(s => s !== eliminado);
actualizarHmm({ resultado: null });
return true;}

export function renombrarObservacionHmm(indice, nuevoNombre) {
const cambio = renombrarEnLista(estadoHmm.modelo.observaciones, indice, nuevoNombre);
if (!cambio) return false;
estadoHmm.secuencia = estadoHmm.secuencia.map(s => (s === cambio.anterior ? cambio.limpio : s));
actualizarHmm({ resultado: null }, 'observaciones');
return true;}

export function cambiarPiHmm(indice, valor) {
if (indice < 0 || indice >= estadoHmm.modelo.pi.length) return;
estadoHmm.modelo.pi[indice] = Number(valor);
actualizarHmm({ resultado: null }, 'matriz');}

export function cambiarAHmm(fila, columna, valor) {
if (!estadoHmm.modelo.matrizA[fila] || columna < 0 || columna >= estadoHmm.modelo.matrizA[fila].length) return;
estadoHmm.modelo.matrizA[fila][columna] = Number(valor);
actualizarHmm({ resultado: null }, 'matriz');}

export function cambiarBHmm(fila, columna, valor) {
if (!estadoHmm.modelo.matrizB[fila] || columna < 0 || columna >= estadoHmm.modelo.matrizB[fila].length) return;
estadoHmm.modelo.matrizB[fila][columna] = Number(valor);
actualizarHmm({ resultado: null }, 'matriz');}

function rellenarMatrices(generadorFila) {
const n = estadoHmm.modelo.estados.length;
const m = estadoHmm.modelo.observaciones.length;
estadoHmm.modelo.pi = generadorFila(n);
estadoHmm.modelo.matrizA = Array.from({ length: n }, () => generadorFila(n));
estadoHmm.modelo.matrizB = Array.from({ length: n }, () => generadorFila(m));
actualizarHmm({ resultado: null });}

export const distribuirIgualHmm = () => rellenarMatrices(filaUniforme);
export const distribuirAleatorioHmm = () => rellenarMatrices(filaAleatoria);

export function normalizarMatricesHmm() {
estadoHmm.modelo.pi = normalizarFila(estadoHmm.modelo.pi);
estadoHmm.modelo.matrizA = estadoHmm.modelo.matrizA.map(normalizarFila);
estadoHmm.modelo.matrizB = estadoHmm.modelo.matrizB.map(normalizarFila);
actualizarHmm({ resultado: null });}

export function cambiarSecuenciaHmm(listaSimbolos) {
actualizarHmm({ secuencia: Array.isArray(listaSimbolos) ? [...listaSimbolos] : [], resultado: null }, 'secuencia');}

export function cambiarMaxIteracionesHmm(cantidad) {
const num = Number(cantidad);
const ajustado = Number.isFinite(num) ? Math.min(200, Math.max(1, Math.trunc(num))) : 10;
actualizarHmm({ maxIteraciones: ajustado, resultado: null }, 'iteraciones');}

export function aplicarModeloEntrenadoHmm() {
const entrenado = estadoHmm.resultado?.modeloEntrenado;
if (!entrenado) return false;
estadoHmm.modelo.pi = normalizarFila(entrenado.pi);
estadoHmm.modelo.matrizA = entrenado.matrizA.map(normalizarFila);
estadoHmm.modelo.matrizB = entrenado.matrizB.map(normalizarFila);
actualizarHmm({ resultado: null });
return true;}
