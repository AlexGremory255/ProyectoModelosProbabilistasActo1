import { prepararEntradaHmm, calcularAlfa, calcularBeta, calcularGamma } from './evaluacion.js';

export function entrenarBaumWelch(modelo, secuencia, opciones = {}) {
const indicesObs = prepararEntradaHmm(modelo, secuencia);
const iterIn = Number(opciones.maxIteraciones ?? 10);
const maxIteraciones = Number.isFinite(iterIn) ? Math.min(200, Math.max(1, Math.trunc(iterIn))) : 10;
const tolerancia = Number(opciones.tolerancia ?? 1e-7);

let piActual = [...modelo.pi];
let aActual = modelo.matrizA.map(f => [...f]);
let bActual = modelo.matrizB.map(f => [...f]);

const n = modelo.estados.length;
const m = modelo.observaciones.length;
const largo = indicesObs.length;
const historial = [];
let convergio = false;
let probabilidadInicial = 0;
let probabilidadFinal = 0;
let alfaFinal = [];
let betaFinal = [];
let gammaFinal = [];
let xiFinal = [];

for (let iteracion = 1; iteracion <= maxIteraciones; iteracion++) {
const actual = { ...modelo, pi: piActual, matrizA: aActual, matrizB: bActual };
const alfa = calcularAlfa(actual, indicesObs);
const beta = calcularBeta(actual, indicesObs);
const gamma = calcularGamma(alfa, beta);
const probAntes = alfa[largo - 1].reduce((a, b) => a + b, 0);

if (iteracion === 1) {
probabilidadInicial = probAntes;
probabilidadFinal = probAntes;}
alfaFinal = alfa;
betaFinal = beta;
gammaFinal = gamma;
if (probAntes <= 0) break;

const xi = [];
for (let t = 0; t < largo - 1; t++) {
const obsSig = indicesObs[t + 1];
let sumaT = 0;
const matT = aActual.map((filaA, i) => filaA.map((valA, j) => {
const v = alfa[t][i] * valA * bActual[j][obsSig] * beta[t + 1][j];
sumaT += v;
return v;}));
xi.push(matT.map(fila => fila.map(v => (sumaT > 0 ? v / sumaT : 0))));}
xiFinal = xi;

const piNueva = [...gamma[0]];
const aNueva = aActual.map((filaA, i) => {
let denom = 0;
for (let t = 0; t < largo - 1; t++) denom += gamma[t][i];
if (denom <= 0) return [...filaA];
return filaA.map((_, j) => {
let num = 0;
for (let t = 0; t < largo - 1; t++) num += xi[t][i][j];
return num / denom;});});

const bNueva = bActual.map((filaB, j) => {
let denom = 0;
for (let t = 0; t < largo; t++) denom += gamma[t][j];
if (denom <= 0) return [...filaB];
return Array.from({ length: m }, (_, k) => {
let num = 0;
for (let t = 0; t < largo; t++) if (indicesObs[t] === k) num += gamma[t][j];
return num / denom;});});

const alfaSig = calcularAlfa({ ...modelo, pi: piNueva, matrizA: aNueva, matrizB: bNueva }, indicesObs);
const probDespues = alfaSig[largo - 1].reduce((a, b) => a + b, 0);
historial.push({ iteracion, probabilidadAntes: probAntes, probabilidadDespues: probDespues });

piActual = piNueva;
aActual = aNueva;
bActual = bNueva;
probabilidadFinal = probDespues;

if (Math.abs(probDespues - probAntes) < tolerancia) {
convergio = true;
break;}}

return {
algoritmo: 'Baum-Welch',
problema: 'aprendizaje',
estados: modelo.estados,
observaciones: modelo.observaciones,
secuencia,
iteracionesEjecutadas: historial.length,
convergio,
probabilidadInicial,
probabilidadFinal,
modeloEntrenado: { ...modelo, pi: piActual, matrizA: aActual, matrizB: bActual },
historial,
alfaFinal,
betaFinal,
gammaFinal,
xiFinal};}
