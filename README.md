# hhuu · Calculadora de habilitaciones urbanas

Herramienta web para verificar, desde el cuadro de áreas, una habilitación urbana residencial en el Perú: aportes reglamentarios, estándares de lotes y manzanas, e indicadores cuantitativos de habitabilidad, con contraste frente a normas de la región.

**Uso en línea:** https://carloxmd.github.io/rne-hhuu/

## Qué calcula

- **Aportes reglamentarios** por tipo de habilitación (recreación pública, parques zonales, educación, otros fines), con forma de entrega: en terreno, permuta o redención en dinero.
- **Vías y lotes**: área disponible para lotes tras aportes y vías, número máximo de lotes, área de lotes empleada, remanente sin lotizar (con opción de absorberlo en un aporte o en vías) y lotes para vivienda de interés social (VIS).
- **Estándares**: lote y frente mínimos, fondo de lote, lado mayor de manzana, distancia a un parque, área concentrada de recreación (> 10 ha).
- **Edificación** (1 vivienda por lote): área techada por vivienda según área libre y número de pisos.
- **Indicadores**: población, densidad poblacional y habitacional bruta y neta, coeficiente de edificabilidad bruto y neto, espacio público por habitante y reparto del suelo.
- **Contraste regional**: Colombia, Chile, Argentina, Ecuador y ONU-Hábitat.

## Normas consideradas

| Norma | Uso en la herramienta |
|---|---|
| RNE TH.010 (2006), Art. 9 y 10 | Tipos de habilitación, lote y frente mínimos, porcentajes de aportes |
| RNE GH.020 (DS 006-2011-VIVIENDA), Art. 27 a 30 | Área mínima de recreación pública (800 m²), ancho 25 m, distancia 300 m, área concentrada |
| Ley 31313, Art. 49 y 61 (mod. DL 1674) | VIS ≥ 10 %; aporte en terreno, permuta o redención en dinero |
| Colombia: Dec. 1504/1998 y DUR 1077/2015 | Espacio público efectivo ≥ 15 m²/hab |
| Chile: OGUC 2.2.5 y CNDU/SIEDU | Cesiones según densidad; ≥ 10 m²/hab de plazas y parques |
| Argentina: DL 8912/77 (Buenos Aires) | Áreas verdes y equipamiento por población; FOT |
| Ecuador: COOTAD Art. 424 | Cesión de 15–25 % del área útil |

### Por cotejar

- Asignación de porcentajes de aportes de los tipos 1, 2 y 4 con el texto oficial de la TH.010.
- Módulos de secciones viales de la GH.020 (la verificación de secciones aún no está activa).

## Estructura

```
index.html          página
css/estilos.css     estilos
data/normas.json    parámetros normativos (editar aquí si cambia la norma)
js/motor.js         funciones puras de cálculo, sin DOM
js/ui.js            interfaz
```

`data/normas.json` se carga con `fetch`, por lo que la página debe abrirse desde un servidor web (GitHub Pages o, en local, `python -m http.server`).

## Aviso

Los resultados son orientativos. No reemplazan el certificado de parámetros urbanísticos y edificatorios, el plan urbano aplicable ni la revisión municipal.

## Licencia

MIT
