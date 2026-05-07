# Informe de mejoras - CASO CRITICO 1

## Contexto

El `CASO CRITICO 1` del archivo `PARCIAL-DESARROLLO DE APLICACIONES WEB.md` describe un error en el simulador de prestamos del homebanking: durante 8 meses se calcularon cuotas con una tasa nominal mensual (`TEA / 12`) en lugar de usar la tasa efectiva mensual (`TEM`), que es la formula correcta para este tipo de simulacion.

El impacto de negocio es alto:

- El cliente puede ver una cuota distinta en el simulador frente a la cuota real del proceso interno.
- Se comprometen solicitudes ya derivadas a asesores comerciales.
- La entidad asume riesgo operativo, reputacional y normativo por transparencia de informacion.

## Diagnostico tecnico por capa

El error pertenece a la capa `SERVICE` porque ahi vive la logica financiera del negocio. El `router` solo expone endpoints HTTP, el `controller` coordina la peticion y el `repository` persiste datos. Ninguna de esas capas deberia decidir como se calcula una cuota.

### Responsabilidad de cada capa

| Capa | Archivo | Responsabilidad | Cambio |
| --- | --- | --- | --- |
| Router | `routers/prestamos.py` | Define rutas y metodos HTTP | No se cambio |
| Controller | `controllers/prestamo_controller.py` | Orquesta request/response y delega al service | Ajuste menor de coordinacion |
| Service | `services/prestamo_service.py` | Contiene formula financiera y reglas de negocio | Correccion principal |
| Repository | `repositories/prestamo_repository.py` | Inserta y consulta en Supabase | No se cambio |
| Models/Schemas | `models/schemas.py` | Valida entrada y forma de salida | Se endurecio validacion y respuesta |

Si la formula hubiera estado en el `controller`, la logica quedaria mezclada con la coordinacion HTTP, seria mas dificil de probar, de reutilizar y de mantener consistente entre simulacion y persistencia.

## Error identificado

### Formula incorrecta en produccion

```python
r = (tasa_anual / 100) / 12
factor = (1 + r) ** plazo
cuota = monto * (r * factor) / (factor - 1)
```

### Formula corregida

```python
tem = (1 + tasa_anual / 100) ** (1 / 12) - 1
cuota = monto * tem / (1 - (1 + tem) ** (-plazo))
```

Adicionalmente, el backend ahora recalcula la cuota antes de guardar la solicitud y no confia en un valor calculado previamente por frontend o por otra capa.

## Tabla comparativa TEA/12 vs TEM

Los siguientes escenarios muestran la diferencia entre el calculo nominal mensual y el calculo correcto con TEM:

| TEA | Plazo | Monto | Cuota con TEA/12 | Cuota con TEM | Diferencia |
| --- | --- | ---: | ---: | ---: | ---: |
| 24% | 12 meses | S/ 10,000.00 | S/ 945.60 | S/ 934.53 | S/ 11.07 |
| 28% | 24 meses | S/ 20,000.00 | S/ 1,097.77 | S/ 1,066.85 | S/ 30.92 |
| 32% | 36 meses | S/ 35,000.00 | S/ 1,524.40 | S/ 1,449.37 | S/ 75.04 |

## Mejoras implementadas y por que se hicieron

### 1. Correccion financiera en `services/prestamo_service.py`

Se reemplazo la tasa nominal mensual por la `TEM`, se agrego `tem_pct` a la respuesta, se renombro `total_interes` a `total_intereses` para alinearlo con el caso, y se agrego `itf` como dato de transparencia.

Tambien se modifico `guardar_solicitud()` para recalcular la cuota en backend antes de persistir. Esto evita guardar cuotas manipuladas o desfasadas respecto a la formula oficial.

### 2. Ajuste de validaciones en `models/schemas.py`

Se actualizaron los limites del request de simulacion y solicitud:

- `monto`: entre `500` y `300000`
- `plazo_meses`: entre `6` y `60`
- `tasa_anual`: entre `13.35` y `114.13`

Tambien se amplio el schema de salida para incluir `tem_pct`, `total_intereses` e `itf`. Esto mejora la transparencia y deja la API alineada con el caso planteado.

### 3. Verificacion de coordinacion en `controllers/prestamo_controller.py`

El controller no incorpora calculos financieros nuevos. Se mantuvo como capa de orquestacion y se documentaron mejor sus responsabilidades para dejar claro que:

- `simular()` delega el calculo al service.
- `solicitar()` delega el recalculo y guardado al service.

Esto conserva la separacion correcta de responsabilidades.

### 4. Script de auditoria en `auditoria_caso_critico_1.sql`

Se agrego un SQL para detectar solicitudes de los ultimos 8 meses cuya cuota guardada difiere en mas de `S/ 5` respecto al calculo correcto con `TEM`.

Este archivo sirve para:

- medir el impacto real en base de datos,
- identificar casos que requieren regularizacion,
- priorizar revision comercial y operativa.

## Archivos modificados

- `services/prestamo_service.py`: correccion de formula, inclusion de `TEM`, `ITF` y recalculo antes de guardar.
- `models/schemas.py`: nuevos limites de validacion y nuevos campos de respuesta.
- `controllers/prestamo_controller.py`: verificacion de flujo y documentacion de responsabilidad.
- `auditoria_caso_critico_1.sql`: auditoria de solicitudes afectadas.
- `informe_caso_critico_1.md`: soporte explicativo para defensa y entrega.

## Archivos que no se cambiaron a proposito

- `routers/prestamos.py`: no contiene logica de negocio, solo rutas.
- `repositories/prestamo_repository.py`: no calcula tasas ni cuotas; su responsabilidad sigue siendo acceso a datos.

## Propuesta operativa para mitigacion

1. Ejecutar el SQL de auditoria sobre `solicitudes_prestamo`.
2. Identificar solicitudes pendientes de firma o en evaluacion.
3. Recalcular la cuota correcta con la nueva formula.
4. Informar a asesores que la cuota correcta es la oficial y que, en este caso, favorece al cliente si el valor corregido es menor.
5. Registrar trazabilidad de solicitudes recontactadas.

## Comunicado interno sugerido para el area comercial

> Se identifico una diferencia en el calculo de cuotas del simulador digital de prestamos. El equipo de TI ya aplico la correccion para que las nuevas simulaciones usen la formula oficial vigente. Les pedimos revisar las solicitudes pendientes de firma generadas en los ultimos meses y confirmar la cuota actualizada antes de cerrar la operacion con el cliente. Si el cliente consulta por la diferencia, explicar que se realizo un ajuste tecnico en el simulador para reflejar con mayor precision la cuota oficial del credito. En los casos revisados, la cuota corregida resulta mas favorable para el cliente, por lo que no implica un sobrecargo sino una regularizacion a su favor.
