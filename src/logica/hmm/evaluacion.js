import { validarModeloHmm, validarSecuenciaHmm } from './validacionHmm.js';

export function prepararEntradaHmm(modelo, secuencia) {
const valM = validarModeloHmm(modelo);
if (!valM.esValido) throw new Error(valM.errores[0]);
const valS = validarSecuenciaHmm(secuencia, modelo.observaciones);
if (!valS.esValida) throw new Error(valS.errores[0]);
return secuencia.map(simbolo => modelo.observaciones.indexOf(simbolo));}

export function calcularAlfa(modelo, indicesObs) {
const n = modelo.estados.length;
const alfa = [modelo.pi.map((p, i) => p * modelo.matrizB[i][indicesObs[0]])];

for (let t = 1; t < indicesObs.length; t++) {
const fila = [];
for (let j = 0; j < n; j++) {
let suma = 0;
for (let i = 0; i < n; i++) suma += alfa[t - 1][i] * modelo.matrizA[i][j];
fila.push(suma * modelo.matrizB[j][indicesObs[t]]);}
alfa.push(fila);}

return alfa;}

export function calcularBeta(modelo, indicesObs) {
const n = modelo.estados.length;
const largo = indicesObs.length;
const beta = new Array(largo);
beta[largo - 1] = new Array(n).fill(1);

for (let t = largo - 2; t >= 0; t--) {
const obsSig = indicesObs[t + 1];
const fila = [];
for (let i = 0; i < n; i++) {
let suma = 0;
for (let j = 0; j < n; j++) suma += modelo.matrizA[i][j] * modelo.matrizB[j][obsSig] * beta[t + 1][j];
fila.push(suma);}
beta[t] = fila;}

return beta;}

export function calcularGamma(alfa, beta) {
return alfa.map((filaAlfa, t) => {
const productos = filaAlfa.map((v, i) => v * beta[t][i]);
const total = productos.reduce((a, b) => a + b, 0);
return productos.map(p => (total > 0 ? p / total : 0));});}

export function evaluarForwardBackward(modelo, secuencia) {
const indicesObs = prepararEntradaHmm(modelo, secuencia);
const alfa = calcularAlfa(modelo, indicesObs);
const beta = calcularBeta(modelo, indicesObs);
const gamma = calcularGamma(alfa, beta);
const probabilidadSecuencia = alfa[alfa.length - 1].reduce((a, b) => a + b, 0);

const estadosMasProbablesPorTiempo = gamma.map((fila, t) => {
let mejor = 0;
for (let i = 1; i < fila.length; i++) if (fila[i] > fila[mejor]) mejor = i;
return { tiempo: t + 1, observacion: secuencia[t], estado: modelo.estados[mejor], probabilidad: fila[mejor] };});

return {
algoritmo: 'Forward-Backward',
problema: 'evaluacion',
estados: modelo.estados,
secuencia,
probabilidadSecuencia,
alfa,
beta,
gamma,
estadosMasProbablesPorTiempo};}
