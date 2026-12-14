import { actualizarHmm, obtenerHmm } from './estadoHmm.js';
import { validarModeloHmm, validarSecuenciaHmm } from './logica/hmm/validacionHmm.js';
import { avisar } from './ui/dialogos.js';

export const ejemplosBayesCatalogo = [
{ ruta: 'ejemplos/cadena-3-nodos.json', etiqueta: 'Cadena — 3 nodos' },
{ ruta: 'ejemplos/aspersor-4-nodos.json', etiqueta: 'Aspersor — 4 nodos' },
{ ruta: 'ejemplos/alarma-5-nodos.json', etiqueta: 'Alarma — 5 nodos' },
{ ruta: 'ejemplos/diagnostico-6-nodos.json', etiqueta: 'Diagnóstico médico — 6 nodos' },
{ ruta: 'ejemplos/vehiculo-10-nodos.json', etiqueta: 'Falla de vehículo — 10 nodos' }];

export const ejemplosHmmCatalogo = [
{ ruta: 'ejemplos/hmm-trafico-3-estados.json', etiqueta: 'Tráfico — 3 estados (Decodificación)', problema: 'decodificacion' },
{ ruta: 'ejemplos/hmm-sensores-4-estados.json', etiqueta: 'Sensores — 4 estados (Aprendizaje)', problema: 'aprendizaje' },
{ ruta: 'ejemplos/hmm-actividad-5-estados.json', etiqueta: 'Actividad física — 5 estados (Evaluación)', problema: 'evaluacion' },
{ ruta: 'ejemplos/hmm-voz-6-estados.json', etiqueta: 'Voz / Fonemas — 6 estados (Decodificación)', problema: 'decodificacion' },
{ ruta: 'ejemplos/hmm-intrusos-10-estados.json', etiqueta: 'Intrusos — 10 estados (Evaluación)', problema: 'evaluacion' }];

export function cargarModeloHmm(modelo, alCambiarProblema) {
const validacion = validarModeloHmm(modelo);
if (!validacion.esValido) {
avisar('El archivo no contiene un modelo HMM válido: ' + validacion.errores[0], 'error');
return false;}

if (modelo.secuencia !== undefined) {
const valSec = validarSecuenciaHmm(modelo.secuencia, modelo.observaciones);
if (!valSec.esValida) {
avisar('La secuencia del archivo HMM no es válida: ' + valSec.errores[0], 'error');
return false;}}

const problemaAplicar = modelo.problema || obtenerHmm().problema;
const modeloLimpio = {
nombre: modelo.nombre || 'Modelo HMM',
problema: problemaAplicar,
estados: [...modelo.estados],
observaciones: [...modelo.observaciones],
pi: [...modelo.pi],
matrizA: modelo.matrizA.map(fila => [...fila]),
matrizB: modelo.matrizB.map(fila => [...fila])};
const secuenciaAplicar = Array.isArray(modelo.secuencia) && modelo.secuencia.length > 0
? [...modelo.secuencia]
: [modelo.observaciones[0]];

actualizarHmm({
modelo: modeloLimpio,
problema: problemaAplicar,
secuencia: secuenciaAplicar,
resultado: null});

if (modelo.problema && typeof alCambiarProblema === 'function') {
alCambiarProblema(modelo.problema);}

avisar(`Modelo «${modeloLimpio.nombre}» cargado.`, 'exito');
return true;}

export function guardarArchivoHmm() {
const actual = obtenerHmm();
const modelo = actual.modelo;
if (!modelo.estados || modelo.estados.length === 0 || !modelo.observaciones || modelo.observaciones.length === 0) {
avisar('El modelo HMM no tiene estados ni observaciones para guardar.', 'error');
return;}

const carga = {
nombre: modelo.nombre,
problema: actual.problema,
estados: modelo.estados,
observaciones: modelo.observaciones,
pi: modelo.pi,
matrizA: modelo.matrizA,
matrizB: modelo.matrizB,
secuencia: actual.secuencia};

const nombreArchivo = (modelo.nombre || 'modelo-hmm').toLowerCase().replace(/[^a-z0-9_-]/g, '-') + '.json';
const contenidoArchivo = new Blob([JSON.stringify(carga, null, 2)], { type: 'application/json' });
const enlaceDescarga = document.createElement('a');
enlaceDescarga.href = URL.createObjectURL(contenidoArchivo);
enlaceDescarga.download = nombreArchivo;
enlaceDescarga.click();
URL.revokeObjectURL(enlaceDescarga.href);
avisar('Archivo HMM descargado.', 'exito');}

export async function cargarEjemploHmm(rutaArchivo, alCambiarProblema) {
try {
const respuesta = await fetch(rutaArchivo, { cache: 'no-store' });
if (!respuesta.ok) throw new Error(`Código HTTP ${respuesta.status}`);
const modelo = await respuesta.json();
return cargarModeloHmm(modelo, alCambiarProblema);
} catch (error) {
avisar('No se pudo cargar el ejemplo HMM: ' + error.message, 'error');
return false;}}
