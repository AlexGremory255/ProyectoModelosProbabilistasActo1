import { actualizar, obtener, suscribir, nuevaRed } from './estado.js';
import { guardarArchivo, cargarRed, cargarEjemplo } from './io.js';
import { iniciar as iniciarEditor, enfocarNuevoNodo } from './ui/editor.js';
import { iniciar as iniciarGrafo } from './ui/grafo.js';
import { iniciar as iniciarConsulta } from './ui/consulta.js';
import { iniciar as iniciarImpresion } from './ui/impresion.js';
import { obtenerHmm, suscribirHmm, nuevoModeloHmm } from './estadoHmm.js';
import {
ejemplosBayesCatalogo,
ejemplosHmmCatalogo,
cargarModeloHmm,
guardarArchivoHmm,
cargarEjemploHmm
} from './ioHmm.js';
import { esModeloHmm } from './logica/hmm/validacionHmm.js';
import { iniciar as iniciarEditorHmm } from './ui/editorHmm.js';
import { iniciar as iniciarGrafoHmm } from './ui/grafoHmm.js';
import { iniciar as iniciarConsultaHmm } from './ui/consultaHmm.js';
import { confirmar, avisar } from './ui/dialogos.js';

const buscar = selector => document.querySelector(selector);

const botonIzquierdo = buscar('#alternarIzquierdo');
const botonDerecho = buscar('#alternarDerecho');
const velo = buscar('#velo');
const selectorInicial = buscar('#selectorInicial');
const selectorProblema = buscar('#selectorProblema');
const selectorEjemplo = buscar('#selectorEjemplo');
const botonNueva = buscar('#botonNueva');
const nombreRedBarra = buscar('#nombreRedBarra');

const contenedorEditorBayes = buscar('#editor');
const contenedorGrafoBayes = buscar('#grafo');
const contenedorConsultaBayes = buscar('#consulta');
const contenedorEditorHmm = buscar('#editorHmm');
const contenedorGrafoHmm = buscar('#grafoHmm');
const contenedorConsultaHmm = buscar('#consultaHmm');

const limiteMovil = 960;
let enModoMovil = window.innerWidth <= limiteMovil;
let modoActivo = 'bayes';

if (enModoMovil) {
document.body.classList.add('izquierdo-cerrado', 'derecho-cerrado');}

function actualizarEstadoPaneles() {
const ahoraMovil = window.innerWidth <= limiteMovil;
if (ahoraMovil !== enModoMovil) {
enModoMovil = ahoraMovil;
if (ahoraMovil) {
document.body.classList.add('izquierdo-cerrado', 'derecho-cerrado');
} else {
document.body.classList.remove('izquierdo-cerrado', 'derecho-cerrado');}}

const izquierdoAbierto = !document.body.classList.contains('izquierdo-cerrado');
const derechoAbierto = !document.body.classList.contains('derecho-cerrado');

botonIzquierdo.classList.toggle('activo', izquierdoAbierto);
botonIzquierdo.setAttribute('aria-expanded', String(izquierdoAbierto));

botonDerecho.classList.toggle('activo', derechoAbierto);
botonDerecho.setAttribute('aria-expanded', String(derechoAbierto));

if (velo) {
velo.hidden = !(ahoraMovil && (izquierdoAbierto || derechoAbierto));}}

function actualizarNombreBarra() {
if (!nombreRedBarra) return;
nombreRedBarra.textContent = modoActivo === 'bayes'
? (obtener().red.nombre || 'Red nueva')
: (obtenerHmm().modelo.nombre || 'HMM nuevo');}

function poblarEjemplos(esBayes) {
const lista = esBayes ? ejemplosBayesCatalogo : ejemplosHmmCatalogo;
selectorEjemplo.innerHTML = '<option value="">Ejemplos</option>' +
lista.map(item => `<option value="${item.ruta}">${item.etiqueta}</option>`).join('');}

function cambiarModoActivo(nuevoModo, ocultarInicio = true) {
if (nuevoModo !== 'bayes' && nuevoModo !== 'hmm') return;
const cambioDeModelo = modoActivo !== nuevoModo;
modoActivo = nuevoModo;

const esBayes = nuevoModo === 'bayes';
contenedorEditorBayes.hidden = !esBayes;
contenedorGrafoBayes.hidden = !esBayes;
contenedorConsultaBayes.hidden = !esBayes;
contenedorEditorHmm.hidden = esBayes;
contenedorGrafoHmm.hidden = esBayes;
contenedorConsultaHmm.hidden = esBayes;

if (selectorProblema) selectorProblema.value = nuevoModo;
if (cambioDeModelo || selectorEjemplo.options.length <= 1) {
poblarEjemplos(esBayes);}

const textoBotonNueva = botonNueva.querySelector('.texto');
if (textoBotonNueva) {
textoBotonNueva.textContent = esBayes ? 'Nueva red' : 'Nuevo HMM';}

if (ocultarInicio && selectorInicial) {
selectorInicial.hidden = true;}

actualizarNombreBarra();
impresion?.actualizar?.();}

iniciarEditor(contenedorEditorBayes);
iniciarGrafo(contenedorGrafoBayes, {
alAgregarNodo: () => {
if (window.innerWidth <= limiteMovil) document.body.classList.add('derecho-cerrado');
if (document.body.classList.contains('izquierdo-cerrado')) {
document.body.classList.remove('izquierdo-cerrado');
actualizarEstadoPaneles();}
enfocarNuevoNodo();}});
iniciarConsulta(contenedorConsultaBayes);
const impresion = iniciarImpresion(buscar('#salidaImpresion'), {
obtenerModo: () => modoActivo});

iniciarEditorHmm(contenedorEditorHmm);
iniciarGrafoHmm(contenedorGrafoHmm);
iniciarConsultaHmm(contenedorConsultaHmm);

botonIzquierdo.onclick = () => {
const abrirIzquierdo = document.body.classList.contains('izquierdo-cerrado');
if (abrirIzquierdo && window.innerWidth <= limiteMovil) document.body.classList.add('derecho-cerrado');
document.body.classList.toggle('izquierdo-cerrado');
actualizarEstadoPaneles();};

botonDerecho.onclick = () => {
const abrirDerecho = document.body.classList.contains('derecho-cerrado');
if (abrirDerecho && window.innerWidth <= limiteMovil) document.body.classList.add('izquierdo-cerrado');
document.body.classList.toggle('derecho-cerrado');
actualizarEstadoPaneles();};

if (velo) {
velo.onclick = () => {
document.body.classList.add('izquierdo-cerrado', 'derecho-cerrado');
actualizarEstadoPaneles();};}

actualizarEstadoPaneles();
window.addEventListener('resize', actualizarEstadoPaneles);

document.querySelectorAll('#selectorInicial [data-modo]').forEach(boton => {
boton.onclick = () => {
const elegido = boton.dataset.modo;
cambiarModoActivo(elegido, true);
avisar(
elegido === 'bayes'
? 'Modo activo: Red Bayesiana (Eliminación de variables).'
: 'Modo activo: Modelo HMM. Elige el problema a resolver en el panel derecho.',
'info');};});

if (selectorProblema) {
selectorProblema.onchange = evento => {
const elegido = evento.target.value;
cambiarModoActivo(elegido, true);
avisar(elegido === 'bayes' ? 'Cambiado a Redes Bayesianas.' : 'Cambiado a Modelos HMM.', 'info');};}

botonNueva.onclick = async () => {
if (modoActivo === 'bayes') {
const { red } = obtener();
if (red.nodos.length > 0) {
const confirmado = await confirmar({
etiqueta: 'Nueva red',
titulo: '¿Crear una nueva red bayesiana?',
mensaje: 'Se limpiará el grafo actual para comenzar un modelo desde cero.',
aceptar: 'Crear nueva red',
cancelar: 'Cancelar',
peligro: false});
if (!confirmado) return;}

nuevaRed('Red nueva');
selectorEjemplo.value = '';
avisar('Nueva red creada. Agrega el primer nodo en el panel izquierdo.', 'exito');
if (window.innerWidth <= limiteMovil) document.body.classList.add('derecho-cerrado');
if (document.body.classList.contains('izquierdo-cerrado')) document.body.classList.remove('izquierdo-cerrado');
actualizarEstadoPaneles();
enfocarNuevoNodo();
return;}

const confirmadoHmm = await confirmar({
etiqueta: 'Nuevo HMM',
titulo: '¿Reiniciar el modelo HMM?',
mensaje: 'Se creará un modelo base de 2 estados y 2 observaciones en ceros.',
aceptar: 'Crear nuevo HMM',
cancelar: 'Cancelar',
peligro: false});
if (!confirmadoHmm) return;

nuevoModeloHmm('HMM nuevo', obtenerHmm().problema);
selectorEjemplo.value = '';
avisar('Nuevo HMM creado. Configura sus estados y matrices en el panel izquierdo.', 'exito');
if (window.innerWidth <= limiteMovil) document.body.classList.add('derecho-cerrado');
if (document.body.classList.contains('izquierdo-cerrado')) document.body.classList.remove('izquierdo-cerrado');
actualizarEstadoPaneles();};

buscar('#botonGuardar').onclick = () => {
if (modoActivo === 'bayes') guardarArchivo(obtener().red);
else guardarArchivoHmm();};

buscar('#archivoRed').onchange = evento => {
const archivo = evento.target.files[0];
if (!archivo) return;

const lector = new FileReader();
lector.onload = () => {
try {
const datos = JSON.parse(lector.result);
if (esModeloHmm(datos)) {
cambiarModoActivo('hmm', true);
cargarModeloHmm(datos);
} else {
cambiarModoActivo('bayes', true);
cargarRed(datos);}
selectorEjemplo.value = '';
if (window.innerWidth <= limiteMovil) {
document.body.classList.add('izquierdo-cerrado', 'derecho-cerrado');
actualizarEstadoPaneles();}
} catch (error) {
avisar('Error al procesar el archivo JSON: ' + error.message, 'error');}};
lector.readAsText(archivo);
evento.target.value = '';};

selectorEjemplo.onchange = evento => {
const ruta = evento.target.value;
if (!ruta) return;

if (modoActivo === 'bayes') cargarEjemplo(ruta);
else cargarEjemploHmm(ruta);

if (window.innerWidth <= limiteMovil) {
document.body.classList.add('izquierdo-cerrado', 'derecho-cerrado');
actualizarEstadoPaneles();}};

buscar('#botonImprimir').onclick = () => window.print();

suscribir(actualizarNombreBarra);
suscribirHmm(actualizarNombreBarra);

poblarEjemplos(true);
cambiarModoActivo('bayes', false);
actualizar();
requestAnimationFrame(() => document.body.classList.add('listo'));
