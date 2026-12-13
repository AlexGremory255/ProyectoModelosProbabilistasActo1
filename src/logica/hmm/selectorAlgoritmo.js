import { evaluarForwardBackward } from './evaluacion.js';
import { decodificarViterbi } from './decodificacion.js';
import { entrenarBaumWelch } from './aprendizaje.js';

export const catalogoProblemas = {
bayes: {
id: 'bayes',
tipoModelo: 'bayes',
titulo: 'Inferencia en red de dependencias bayesianas',
algoritmo: 'Eliminación de variables',
descripcion: 'Calcula P(Q | E) eliminando variables ocultas sobre un grafo dirigido acíclico.'},
evaluacion: {

id: 'evaluacion',
tipoModelo: 'hmm',
titulo: 'Evaluación de secuencia observada',
algoritmo: 'Forward-Backward',
descripcion: 'Calcula P(O | λ) y la probabilidad posterior γ_t(i) de cada estado en el tiempo.'},
decodificacion: {

id: 'decodificacion',
tipoModelo: 'hmm',
titulo: 'Decodificación de estados ocultos',
algoritmo: 'Viterbi',
descripcion: 'Encuentra la secuencia óptima de estados ocultos Q* que mejor explica las observaciones.'},
aprendizaje: {

id: 'aprendizaje',
tipoModelo: 'hmm',
titulo: 'Aprendizaje y ajuste de parámetros',
algoritmo: 'Baum-Welch',
descripcion: 'Reestima las matrices A, B y el vector inicial π para maximizar P(O | λ).'}};

const ejecutoresHmm = {
evaluacion: evaluarForwardBackward,
decodificacion: decodificarViterbi,
aprendizaje: entrenarBaumWelch};

export function decidirAlgoritmoHmm(tipoProblema) {
const ejecutor = ejecutoresHmm[tipoProblema];
if (!ejecutor) {
throw new Error(`El problema "${tipoProblema}" no corresponde a un algoritmo HMM.`);}
return catalogoProblemas[tipoProblema];}

export function resolverProblemaHmm(tipoProblema, modelo, secuencia, opciones = {}) {
decidirAlgoritmoHmm(tipoProblema);
return ejecutoresHmm[tipoProblema](modelo, secuencia, opciones);}
