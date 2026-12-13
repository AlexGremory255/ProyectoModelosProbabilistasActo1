import { prepararEntradaHmm } from './evaluacion.js';

export function decodificarViterbi(modelo, secuencia) {
const indicesObs = prepararEntradaHmm(modelo, secuencia);
const totalEstados = modelo.estados.length;
const largo = indicesObs.length;
const delta = [];
const psi = [];

const deltaInicial = [];
const psiInicial = [];
for (let i = 0; i < totalEstados; i++) {
deltaInicial.push(modelo.pi[i] * modelo.matrizB[i][indicesObs[0]]);
psiInicial.push(-1);}
delta.push(deltaInicial);
psi.push(psiInicial);

for (let t = 1; t < largo; t++) {
const deltaActual = [];
const psiActual = [];
const obsActual = indicesObs[t];
for (let j = 0; j < totalEstados; j++) {
let mejorIndice = 0;
let mejorValor = delta[t - 1][0] * modelo.matrizA[0][j];
for (let i = 1; i < totalEstados; i++) {
const candidato = delta[t - 1][i] * modelo.matrizA[i][j];
if (candidato > mejorValor) {
mejorValor = candidato;
mejorIndice = i;}}
deltaActual.push(mejorValor * modelo.matrizB[j][obsActual]);
psiActual.push(mejorIndice);}
delta.push(deltaActual);
psi.push(psiActual);}

let mejorFinal = 0;
for (let i = 1; i < totalEstados; i++) {
if (delta[largo - 1][i] > delta[largo - 1][mejorFinal]) {
mejorFinal = i;}}
const probabilidadOptima = delta[largo - 1][mejorFinal];

const indicesRuta = new Array(largo);
indicesRuta[largo - 1] = mejorFinal;
for (let t = largo - 2; t >= 0; t--) {
indicesRuta[t] = psi[t + 1][indicesRuta[t + 1]];}

const rutaOptima = indicesRuta.map(indice => modelo.estados[indice]);

return {
algoritmo: 'Viterbi',
problema: 'decodificacion',
estados: modelo.estados,
secuencia,
probabilidadOptima,
indicesRuta,
rutaOptima,
delta,
psi};}
