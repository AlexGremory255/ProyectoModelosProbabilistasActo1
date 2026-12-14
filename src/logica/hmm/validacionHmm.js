export const minimoEstadosHmm = 2;
export const maximoEstadosHmm = 10;
export const minimoObservacionesHmm = 2;
export const maximoObservacionesHmm = 12;
export const toleranciaSumaHmm = 1e-6;
export const problemasHmmValidos = ['evaluacion', 'decodificacion', 'aprendizaje'];

function revisarFila(fila, largo, nombre, errores) {
if (!Array.isArray(fila) || fila.length !== largo) {
errores.push('La fila ' + nombre + ' debe tener ' + largo + ' probabilidades.');
return;}

let suma = 0;

for (let i = 0; i < fila.length; i++) {
const valor = fila[i];
if (typeof valor !== 'number' || isNaN(valor) || !isFinite(valor) || valor < 0 || valor > 1) {
errores.push('La fila ' + nombre + ' tiene un valor inválido.');
return;}
suma += valor;}

if (Math.abs(suma - 1) > toleranciaSumaHmm) {
errores.push('La fila ' + nombre + ' suma ' + suma + ' y debe sumar 1.');}}

export function esModeloHmm(objeto) {
if (!objeto || typeof objeto !== 'object') return false;
return Array.isArray(objeto.estados) && Array.isArray(objeto.observaciones) && Array.isArray(objeto.pi) && Array.isArray(objeto.matrizA) && Array.isArray(objeto.matrizB);}

export function validarSecuenciaHmm(secuencia, observaciones) {
const errores = [];

if (!Array.isArray(secuencia) || secuencia.length === 0) {
errores.push('La secuencia debe tener al menos una observación.');
return { esValida: false, errores };}

if (!Array.isArray(observaciones) || observaciones.length === 0) {
errores.push('No hay símbolos de observación definidos.');
return { esValida: false, errores };}

for (let i = 0; i < secuencia.length; i++) {
const simbolo = secuencia[i];
if (typeof simbolo !== 'string' || simbolo.trim() === '' || observaciones.indexOf(simbolo) === -1) {
errores.push('El símbolo "' + simbolo + '" en la posición ' + (i + 1) + ' no existe en las observaciones.');}}

return { esValida: errores.length === 0, errores };}

export function validarModeloHmm(modelo) {
if (!modelo || typeof modelo !== 'object' || Array.isArray(modelo)) {
return { esValido: false, errores: ['El modelo HMM no es válido.'] };}

const errores = [];
let estadosBien = false;
let observacionesBien = false;

if (!Array.isArray(modelo.estados)) {
errores.push('Falta la lista de estados ocultos.');
} else {
const erroresAntes = errores.length;
if (modelo.estados.length < minimoEstadosHmm || modelo.estados.length > maximoEstadosHmm) {
errores.push('Los estados ocultos deben ser entre ' + minimoEstadosHmm + ' y ' + maximoEstadosHmm + '.');}

for (let i = 0; i < modelo.estados.length; i++) {
const estado = modelo.estados[i];
if (typeof estado !== 'string' || estado.trim() === '' || estado.indexOf(',') !== -1) {
errores.push('Hay un estado oculto vacío o con comas.');
} else if (modelo.estados.indexOf(estado) !== i) {
errores.push('El estado "' + estado + '" está repetido.');}}

estadosBien = errores.length === erroresAntes;}

if (!Array.isArray(modelo.observaciones)) {
errores.push('Falta la lista de observaciones.');
} else {
const erroresAntes = errores.length;
if (modelo.observaciones.length < minimoObservacionesHmm || modelo.observaciones.length > maximoObservacionesHmm) {
errores.push('Las observaciones deben ser entre ' + minimoObservacionesHmm + ' y ' + maximoObservacionesHmm + '.');}
for (let i = 0; i < modelo.observaciones.length; i++) {
const observacion = modelo.observaciones[i];
if (typeof observacion !== 'string' || observacion.trim() === '' || observacion.indexOf(',') !== -1) {
errores.push('Hay una observación vacía o con comas.');
} else if (modelo.observaciones.indexOf(observacion) !== i) {
errores.push('La observación "' + observacion + '" está repetida.');}}
observacionesBien = errores.length === erroresAntes;}

if (modelo.problema !== undefined && problemasHmmValidos.indexOf(modelo.problema) === -1) {
errores.push('El tipo de problema "' + modelo.problema + '" no es válido.');}

if (estadosBien) {
const totalEstados = modelo.estados.length;
revisarFila(modelo.pi, totalEstados, 'pi', errores);

if (!Array.isArray(modelo.matrizA) || modelo.matrizA.length !== totalEstados) {
errores.push('La matriz A debe tener ' + totalEstados + ' filas.');
} else {
for (let i = 0; i < totalEstados; i++) {
revisarFila(modelo.matrizA[i], totalEstados, 'matrizA[' + modelo.estados[i] + ']', errores);}}

if (observacionesBien) {
if (!Array.isArray(modelo.matrizB) || modelo.matrizB.length !== totalEstados) {
errores.push('La matriz B debe tener ' + totalEstados + ' filas.');
} else {
for (let i = 0; i < totalEstados; i++) {
revisarFila(modelo.matrizB[i], modelo.observaciones.length, 'matrizB[' + modelo.estados[i] + ']', errores);}}}}

if (modelo.secuencia !== undefined && observacionesBien) {
const resultadoSecuencia = validarSecuenciaHmm(modelo.secuencia, modelo.observaciones);
for (let i = 0; i < resultadoSecuencia.errores.length; i++) {
errores.push(resultadoSecuencia.errores[i]);}}

return { esValido: errores.length === 0, errores };}
