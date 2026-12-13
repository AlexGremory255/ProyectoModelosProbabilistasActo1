# Redes bayesianas y Modelos Ocultos de Markov (HMM)

Aplicación web para construir, visualizar y resolver redes bayesianas y Modelos Ocultos de Markov (HMM). Permite editar redes y matrices desde la pantalla, ejecutar eliminación de variables para redes bayesianas y usar Forward-Backward, Viterbi o Baum-Welch en HMM según el problema que elijas.

## Aplicación

La aplicación está disponible en GitHub Pages:

[Abrir aplicación](https://alexgremory255.github.io/ProyectoModelosProbabilistasActo1/)

## Contenido del repositorio

- `src/`: código fuente de la aplicación.
- `src/logica/`: validación de redes, operaciones con factores, enumeración y eliminación de variables.
- `src/logica/hmm/`: validación de modelos HMM, algoritmos de evaluación, decodificación, aprendizaje y selección automática de algoritmo.
- `src/ui/`: editor, grafo, consultas, diálogos, vistas de HMM e impresión de reportes.
- `ejemplos/`: redes bayesianas y modelos HMM en formato JSON listos para usar.
- `assets/`: logos institucionales de la facultad y de la universidad.
- `index.html`: punto de entrada de la aplicación.
- `css/estilos.css`: estilos de la interfaz.
- `package.json`: metadatos.

## Requisitos para correr en local

- Un navegador de internet.
- Un servidor HTTP local para cargar la aplicación.
NOTA: No se recomienda abrir `index.html` directamente con `file://`, porque los navegadores bloquean la carga de los ejemplos y de los módulos.

## Instalación y ejecución

La aplicación no requiere dependencias externas para ejecutarse en el navegador. Para correrla en local, inicia un servidor con Python:

```bash
cd ProyectoModelosProbabilistasActo1
python3 -m http.server 8000
```

Después, abre `http://localhost:8000` en el navegador.

## Uso de la aplicación

Al abrir la página podremos elegir entre **Redes bayesianas** o **Modelos Ocultos de Markov (HMM)** (que igualmente se puede cambiar desde el selector de la barra superior).

### Redes bayesianas

1. Crea una red nueva o carga uno de los ejemplos disponibles.
2. Agrega nodos, define sus estados y establece sus relaciones de dependencia.
3. Introduce las probabilidades de cada tabla de probabilidad condicional.
4. Selecciona las variables de consulta y, si hace falta, añade evidencia.
5. Ejecuta la consulta para obtener la distribución de probabilidad.
6. Guarda la red como archivo JSON o imprime el reporte.

Acepta redes de 3 a 10 nodos y cada nodo debe tener al menos 2 estados sin formar ciclos.

### Modelos Ocultos de Markov (HMM)

1. Crea un modelo HMM nuevo o carga uno de los ejemplos.
2. Define los estados ocultos y las observaciones posibles.
3. Llena el vector inicial `π`, la matriz de transición `A` y la matriz de emisión `B`.
4. Elige el tipo de problema (`Evaluación`, `Decodificación` o `Aprendizaje`) para que el programa seleccione el algoritmo correspondiente.
5. Arma la secuencia observada `O` y presiona **Calcular**.
6. Guarda el modelo en JSON o imprime el reporte.

Acepta modelos de 2 a 10 estados ocultos y de 2 a 12 símbolos de observación.

## Formato de los archivos JSON

### Redes bayesianas

Una red se representa con un nombre opcional, una lista de nodos y posiciones opcionales para el grafo:

```json
{
  "nombre": "Cadena de 3 nodos",
  "nodos": [
    {
      "id": "A",
      "estados": ["si", "no"],
      "padres": [],
      "cpt": {
        "": [0.3, 0.7]
      }
    },
    {
      "id": "B",
      "estados": ["si", "no"],
      "padres": ["A"],
      "cpt": {
        "si": [0.9, 0.1],
        "no": [0.2, 0.8]
      }
    }
  ],
  "posiciones": {
    "A": [120, 80],
    "B": [120, 200]
  }
}
```

Cada nodo contiene:

- `id`: identificador único del nodo.
- `estados`: estados posibles del nodo (al menos dos, sin repetirse ni contener comas).
- `padres`: identificadores de los nodos padres formando un grafo dirigido acíclico.
- `cpt`: tabla de probabilidades condicionales. Cada fila debe tener una probabilidad por estado y sumar 1.

Las claves de `cpt` representan las combinaciones de estados de los padres (`""` cuando no tiene padres, o los estados separados por comas según el orden de `padres`).

### Modelos Ocultos de Markov (HMM)

Un modelo HMM guarda sus parámetros en un JSON con la siguiente estructura:

```json
{
  "nombre": "HMM de 3 estados",
  "problema": "decodificacion",
  "estados": ["Fluido", "Moderado", "Congestion"],
  "observaciones": ["Verde", "Amarillo", "Rojo"],
  "pi": [0.5, 0.35, 0.15],
  "matrizA": [
    [0.65, 0.25, 0.1],
    [0.2, 0.55, 0.25],
    [0.1, 0.3, 0.6]
  ],
  "matrizB": [
    [0.75, 0.2, 0.05],
    [0.25, 0.5, 0.25],
    [0.05, 0.25, 0.7]
  ],
  "secuencia": ["Verde", "Amarillo", "Rojo", "Rojo", "Amarillo"]
}
```

- `estados` y `observaciones`: listas de nombres sin comas ni duplicados.
- `pi`: vector de probabilidades iniciales (tamaño `N`, suma 1).
- `matrizA`: matriz de transición `N x N` (cada fila suma 1).
- `matrizB`: matriz de emisión `N x M` (cada fila suma 1).
- `secuencia`: lista de observaciones pertenecientes a `observaciones`.
- `problema`: `"evaluacion"`, `"decodificacion"` o `"aprendizaje"`.

### Ejemplos incluidos

Redes bayesianas:
- `ejemplos/cadena-3-nodos.json`
- `ejemplos/aspersor-4-nodos.json`
- `ejemplos/alarma-5-nodos.json`
- `ejemplos/diagnostico-6-nodos.json`
- `ejemplos/vehiculo-10-nodos.json`

Modelos Ocultos de Markov:
- `ejemplos/hmm-trafico-3-estados.json`
- `ejemplos/hmm-sensores-4-estados.json`
- `ejemplos/hmm-actividad-5-estados.json`
- `ejemplos/hmm-voz-6-estados.json`
- `ejemplos/hmm-intrusos-10-estados.json`

## Evidencias de funcionamiento

Las capturas de pantalla, pasos de ejecución y scripts en Google Colab están en el manual de usuario del proyecto. Estas tablas resumen la comparación de resultados entre la aplicación web y Python.

### Redes bayesianas

| Red de ejemplo | Consulta evaluada | Estado / Resultado | Nuestra web | PGMPY |
| :--- | :--- | :--- | :---: | :---: |
| **Cadena (3 nodos)** | `P(A \| C = si)` | `A = si`<br>`A = no`<br>`P(e)` | `0.5549`<br>`0.4451`<br>`0.346000` | `0.5549`<br>`0.4451`<br>`0.346000` |
| **Aspersor (4 nodos)** | `P(Lluvia \| PastoMojado = si)` | `Lluvia = si`<br>`Lluvia = no`<br>`P(e)` | `0.7079`<br>`0.2921`<br>`0.647100` | `0.7079`<br>`0.2921`<br>`0.647100` |
| **Alarma (5 nodos)** | `P(Robo \| JuanLlama = si, MariaLlama = si)` | `Robo = si`<br>`Robo = no`<br>`P(e)` | `0.2842`<br>`0.7158`<br>`0.002084` | `0.2842`<br>`0.7158`<br>`0.002084` |
| **Diagnóstico médico (6 nodos)** | `P(CancerPulmon \| Disnea = si, RayosX = positivo)` | `CancerPulmon = si`<br>`CancerPulmon = no`<br>`P(e)` | `0.1131`<br>`0.8869`<br>`0.069867` | `0.1131`<br>`0.8869`<br>`0.069867` |
| **Diagnóstico de vehículo (10 nodos)** | `P(Bateria, Alternador \| EncendidoMotor = falla, AlertaTablero = encendida)` | `ok, ok`<br>`falla, ok`<br>`ok, falla`<br>`falla, falla`<br>`P(e)` | `0.7177`<br>`0.2212`<br>`0.0480`<br>`0.0131`<br>`0.212841` | `0.7177`<br>`0.2212`<br>`0.0480`<br>`0.0131`<br>`0.212841` |

### Modelos Ocultos de Markov (HMM)

| Modelo de ejemplo | Problema (Algoritmo) | Secuencia `O` | Nuestra web | Python / NumPy (Colab) |
| :--- | :--- | :--- | :---: | :---: |
| **Tráfico urbano (3 estados)** | Decodificación (Viterbi) | `Verde, Amarillo, Rojo, Rojo, Amarillo` | `Fluido -> Moderado -> Congestion -> Congestion -> Moderado`<br>`P* = 0.000517` | `Fluido -> Moderado -> Congestion -> Congestion -> Moderado`<br>`P* = 0.0005168` |
| **Sensores industriales (4 estados)** | Aprendizaje (Baum-Welch, 10 iter.) | `Normal, Normal, Ruido, Fallo, Ruido, Normal` | `P(O\|λ) ini = 0.002014`<br>`P(O\|λ) fin = 0.014594` | `P(O\|λ) ini = 0.002014`<br>`P(O\|λ) fin = 0.014594` |
| **Actividad física (5 estados)** | Evaluación (Forward-Backward) | `O2, O1, O3, O2` | `P(O\|λ) = 0.009098`<br>`t=1: De pie (24.66%)`<br>`t=4: Corriendo (31.41%)` | `P(O\|λ) = 0.009098`<br>`t=1: De pie (24.66%)`<br>`t=4: Corriendo (31.41%)` |
| **Reconocimiento de voz (6 estados)** | Decodificación (Viterbi) | `O3, O1, O4, O2` | `S1 -> S1 -> S1 -> S1`<br>`P* = 0.000112` | `S1 -> S1 -> S1 -> S1`<br>`P* = 0.0001125` |
| **Detección de intrusos (10 estados)** | Evaluación (Forward-Backward) | `O1, O2, O3, O4, O5, O6, O7, O8` | `P(O\|λ) = 6.946369e-07`<br>`t=1: S1 (76.25%)`<br>`t=2: S2 (91.19%)` | `P(O\|λ) = 6.946369e-07`<br>`t=1: S1 (76.25%)`<br>`t=2: S2 (91.19%)` |

## Integrantes y contribuciones

### Integrantes

- Alexis Abraham Corona Meza — 1701450H
- Guillermo Fernández Gonzales — 2201153J

### Contribuciones

Las contribuciones hechas quedan registradas en el historial de commits del repositorio y en la documentación del proyecto:

- Alexis Abraham Corona Meza: desarrollo de la interfaz web, grafo y reportes de impresión, motor de eliminación de variables, algoritmos de HMM (Forward-Backward, Viterbi, Baum-Welch) y su selector de algoritmo, integración de modos y publicación en GitHub Pages.
- Guillermo Fernández Gonzales: validación de redes y modelos HMM, manejo de estado y archivos JSON en HMM, preparación de redes y modelos de ejemplo, pruebas y documentación.
