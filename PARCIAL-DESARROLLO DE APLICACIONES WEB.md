\# OPERACIÓN SIMULADOR



\## Historia de las prácticas que evitaron una crisis



```

"El código que nadie revisó estuvo activo 8 meses. En ese tiempo, 2,847 solicitudes de crédito llegaron a los

asesores de negocios con cuotas calculadas de forma incorrecta."

```

\## PRÓLOGO — Lo que nadie vio venir



Era martes por la mañana en la sede central de una importante entidad financiera del Perú.



El Departamento de Operaciones acababa de recibir un reporte inusual. Una asesora de negocios de la agencia



San Juan de Lurigancho en Lima reporto una inconsistencia en el calculo del cronograma de pagos de un



cliente. La gerente del dpto de operaciones, Bertha Bares llamo al Gerente de Tecnologias de Informacion (TI),



Jose Garipal.



\_"Hola Jose, buen dia, tengo un cliente aquí que dice que el simulador del homebanking le mostró una cuota de S/\_



\_946 para un crédito de S/ 10,000 a 12 meses. Yo le calculé la cuota con nuestra herramienta interna y me da S/\_



\_920. El cliente ya firmó la solicitud con la cuota del simulador. ¿Cuanto tiempo te llevara solucinarlo?"\_



\_"Hola Bertha ¿Cuántas solicitudes entraron por homebanking este mes?"\_



\_"317."\_



\_"317?... lo validare! Y lo atiendo a la brevedad!"\_



\_"Ok... te envio los detalles por correo."\_



El gerente de TI, Jose Garipal, colgó. Y llamo al \*\* Ing Waydo Pereyra, jefe del Sub Departamento de Desarrollo



de Software Homebanking\*\*, designandole la importante labor.



\## CAPÍTULO 1 — El equipo



En el piso 4 de la sede central, la \*\*Sub Departamento de Desarrollo de Software Homebanking\*\* tenía ese



mes a \*\*siete practicantes\*\* , todos en los últimos ciclos de Ingeniería de Sistemas e Informatica.



Sus nombres:



\*\*Las cuatro ingenieras:\*\*



```

Nombre Significado

```

```

Qori Oro en quechua

```

```

Sisa Flor en quechua

```

```

Illary Amanecer en quechua

```

```

Wayra Viento en quechua

```



\*\*Los tres ingenieros:\*\*



```

Nombre Significado

```

```

Kuntur Cóndor en quechua

```

```

Rimac El que habla en quechua

```

```

Tupac Noble, brillante en quechua

```

El \*\*Ing. Wardo Peyra\*\* , jefe del Sub Departamento de Desarrollo de Software Homebanking con 14 años en la



entidad, entró a la sala saludando a todos:



\_"Buenos dias señoritas!! jovenes!! Necesito que revisen el módulo de simulación de créditos del homebanking.\_



\_Tengo una denuncia de campo. Tienen 48 horas antes de que esto llegue a Cumplimiento Normativo."\_



Qori Mamani levantó la mano:



\_"¿Qué buscamos exactamente?"\_



\_"Un error en la fórmula de cálculo de cuotas. Si lo hay, necesito saber desde cuándo está activo, cuántas\_



\_solicitudes afectó y cuál es el impacto en soles. Cuando terminen, la economista del área de Riesgos va a venir a\_



\_explicarles por qué esto no es solo un bug de código."\_



Salió. Los siete practicantes se miraron.



\## CAPÍTULO 2 — Lo que encontraron



A las dos horas, Tupac encontró la línea exacta. Estaba en services/prestamo\_service.py:



```

\# Código activo en producción — homebanking

\# services/prestamo\_service.py ← CAPA SERVICE

```

```

def calcular\_cuota(self, monto: float, plazo\_meses: int, tasa\_anual: float) ->

dict:

r = (tasa\_anual / 100 ) / 12 # ← ERROR en línea 47: tasa NOMINAL, no

efectiva

factor = ( 1 + r) \*\* plazo\_meses

cuota = monto \* (r \* factor) / (factor - 1 )

return {

"monto": monto,

"cuota\_mensual": round(cuota, 2 ),

"total\_pagar": round(cuota \* plazo\_meses, 2 ),

"total\_interes": round(cuota \* plazo\_meses - monto, 2 ),

"plazo\_meses": plazo\_meses,

"tasa\_anual": tasa\_anual

}

```

Illary abrió el documento oficial de fórmulas de la entidad. Leyó en voz alta:



\_"TEM = (1 + TEA/100) elevado a 1/12, menos 1. No es TEA dividida entre 12."\_





Silencio.



\_"¿Cuánto es la diferencia?"\_ preguntó Kuntur Apaza.



Corrieron los números:



```

TEA Plazo Monto Cuota simulador Cuota correcta Diferencia

```

```

24% 12 S/ 10,000 S/ 946.40 S/ 920.02 S/ 26.

```

```

28% 24 S/ 20,000 S/ 1,073.22 S/ 1,021.15 S/ 52.

```

```

32% 36 S/ 35,000 S/ 1,474.31 S/ 1,384.96 S/ 89.

```

\_"Esperen"\_ , dijo Wayra. \_"Esto no es solo una diferencia de cuota. Si el cliente ve S/ 946 en el simulador y el asesor\_



\_le presenta S/ 920 en el contrato real... ¿qué pasa?"\_



\_"El cliente desconfía. Cree que le están cambiando las condiciones"\_ , respondió Sisa Quispe.



\_"Y si el contrato real sale más caro que el simulador, el cliente puede reclamar ante la SBS."\_



El Ing. Wardo Peyra entró en ese momento, como si hubiera escuchado desde afuera.



\_"Exacto. Eso es lo que va a explicar la economista."\_



\## CAPÍTULO 3 — La clase que nadie esperaba



La \*\*Eco. Maira Cellalo\*\* , del área de Riesgos, tenía 52 años. Había trabajado en la SBS durante 11 años antes de



pasarse al sector privado. No usó diapositivas. Se sentó en el borde de la mesa y empezó así:



\_"¿Alguno de ustedes ha visto a alguien del gota a gota?"\_



Todos asintieron.



\_"¿Saben por qué la gente les paga a esos prestamistas tasas de 300%, 400% anual, cuando pueden venir aquí y\_



\_pagar 28%?"\_



Nadie respondió.



\_"Porque no entienden cómo se calcula una cuota. Un señor saca S/ 200 del gota a gota un lunes. El viernes tiene\_



\_que devolver S/ 220. Parece poco. Pero eso es 10% en 4 días. Anualizado es más de 1,000%. Él no lo sabe. Solo ve\_



\_S/ 20 de interés y le parece manejable."\_



Hizo una pausa.



\_"Hace semanas salió en los medios el caso de una entidad financiera del norte del país intervenida por la SBS.\_



\_Casi un millón de personas afectadas. Uno de los factores: deterioro acelerado de cartera. ¿Saben qué es deterioro\_



\_de cartera?"\_



\_"Clientes que no pagan"\_ , dijo Rimac Ttito.



\_"Correcto. Y los clientes dejan de pagar cuando la cuota que firmaron no es la que podían pagar realmente.\_



\_Cuando el simulador les dijo una cosa y el contrato dijo otra."\_





Se paró. Fue a la pizarra y escribió:



```

FÓRMULA INCORRECTA — lo que tiene hoy el homebanking

(services/prestamo\_service.py):

```

```

tasa\_mensual = TEA / 12

Cuota = Monto × tasa\_mensual / (1 - (1 + tasa\_mensual)^(-n))

```

```

FÓRMULA CORRECTA — lo que exige la normativa SBS:

```

```

TEM = (1 + TEA/100)^(1/12) - 1

Cuota = Monto × TEM / (1 - (1 + TEM)^(-n))

```

\_"La diferencia entre estas dos líneas"\_ , dijo señalando la pizarra, \_"es la diferencia entre una entidad que informa\_



\_correctamente y una que puede ser sancionada por publicidad engañosa en canales digitales. El artículo 8 del\_



\_Reglamento de Transparencia de Información lo dice claro: el simulador es un canal oficial de información al\_



\_cliente."\_



Qori Mamani preguntó:



\_"¿Y cuánto tiempo lleva activo ese error?"\_



El Ing. Wardo Peyra respondió desde la puerta:



\_"El módulo fue desplegado hace 8 meses. En ese tiempo entraron 2,847 solicitudes por homebanking."\_



Nadie habló por varios segundos.



\_"Esas 2,847 solicitudes fueron asignadas a asesores de negocios de 23 agencias a nivel nacional. Algunos\_



\_contratos ya están firmados."\_



La Eco. Maira Cellalo completó:



\_"Su trabajo ahora no es solo corregir el código. Es entender el impacto completo: financiero, normativo y\_



\_operativo. Para eso se van a dividir en equipos."\_



\## CAPÍTULO 4 — La arquitectura que deben conocer



Antes de repartir los casos, el Ing. Wardo Peyra proyectó la arquitectura del backend en la pantalla:



```

ARQUITECTURA FASTAPI — Sub Depto. Desarrollo de Software Homebanking

Proyecto: devappweb\_s2\_m5\_fastapi\_supabase

```

```

Petición HTTP del cliente homebanking

│

▼

┌─────────────────────┐

│ routers/ │ ← CAPA 1: ROUTER

│ prestamos.py │ Define las URLs y métodos HTTP

│ │ @router.post("/simular")

```



```

│ │ @router.get("/solicitudes/{id}")

└────────┬────────────┘

│ llama a

▼

┌─────────────────────┐

│ controllers/ │ ← CAPA 2: CONTROLLER

│ prestamo\_ │ Recibe la petición validada

│ controller.py │ Extrae datos, llama al Service

│ │ Formatea la respuesta JSON

└────────┬────────────┘

│ llama a

▼

┌─────────────────────┐

│ services/ │ ← CAPA 3: SERVICE ← AQUÍ ESTÁ EL ERROR

│ prestamo\_ │ Lógica de negocio pura

│ service.py │ Fórmulas financieras

│ │ Reglas de validación

│ │ NO accede a BD directamente

└────────┬────────────┘

│ llama a

▼

┌─────────────────────┐

│ repositories/ │ ← CAPA 4: REPOSITORY

│ prestamo\_ │ Único que conoce Supabase

│ repository.py │ INSERT, SELECT, DELETE

│ │ Si cambia la BD, solo cambia aquí

└────────┬────────────┘

│ accede a

▼

┌─────────────────────┐

│ models/ │ ← SCHEMAS (Pydantic)

│ schemas.py │ Valida datos de entrada y salida

│ │ Define tipos y restricciones

│ │ Error 422 automático si falla

└─────────────────────┘

│

▼

SUPABASE (PostgreSQL)

tabla: solicitudes\_prestamo

```

\_"Cada caso que van a resolver"\_ , explicó el Ing. Wardo Peyra, \_"tiene un error en una capa específica. No es lo\_



\_mismo corregir el Service que corregir el Repository. Parte de la evaluación es que identifiquen exactamente en\_



\_qué capa está el problema y por qué."\_



La Eco. Maira Cellalo añadió:



\_"Y recuerden: el error financiero está en el Service porque allí vive la lógica de negocio. El Router no sabe de\_



\_fórmulas. El Repository no sabe de tasas. El Controller no calcula nada. Cada capa tiene una sola\_



\_responsabilidad."\_



\## CAPÍTULO 5 — La asignación





El Ing. Wardo Peyra repartió los casos:



\_"Los casos críticos 1 al 5 los resuelven en grupos de 6. Son los errores directos del simulador: la fórmula, el ITF, las\_



\_solicitudes mal asignadas a asesores, los duplicados y las validaciones. El caso crítico 6 lo resuelven como equipo\_



\_completo — los siete. Es el efecto sistémico: lo que pasó con los datos de cartera después de 8 meses con el error\_



\_activo. Es el caso más complejo porque no es corregir una línea de código. Es entender cómo ese error contaminó\_



\_los reportes que usa el directorio para tomar decisiones."\_



\_"Los casos operativos 7 al 12 los resuelven individualmente."\_



\_"Tienen hasta el viernes. El lunes exponen. Grupos críticos 1-5: 7 minutos. Caso crítico 6 grupo completo: 12\_



\_minutos. Individual: 4 minutos."\_



\_"Una última cosa"\_ , añadió la Eco. Maira Cellalo. \_"En 2024 intervinieron dos entidades financieras en menos de un\_



\_año. El sistema financiero peruano está bajo microscopio. Cada error en un canal digital es combustible para la\_



\_desconfianza. Ustedes no están corrigiendo un bug. Están protegiendo la relación entre esta entidad y sus\_



\_clientes."\_



Salió. Los siete practicantes abrieron sus laptops.



\# CASOS CRÍTICOS — GRUPOS DE 6



\## CASO CRÍTICO 1



\### "El simulador miente — 2,847 solicitudes comprometidas"



\*\*Contexto operativo:\*\* El homebanking calcula cuotas con tasa nominal mensual (TEA/12) en lugar de tasa



efectiva mensual (TEM). Error activo 8 meses. 2,847 solicitudes asignadas a asesores en 23 agencias con cuota



incorrecta.



\*\*Síntoma detectado en campo:\*\* Cliente ve S/ 946.40 en el simulador. Contrato del sistema interno refleja S/



920.02 (S/ 10,000 / 24% TEA / 12 meses). Cliente se niega a firmar.



\### Capa afectada: SERVICE



```

routers/prestamos.py ← NO afectado (solo define URLs)

controllers/prestamo\_ctrl.py ← NO afectado (solo coordina)

services/prestamo\_service.py ← AQUÍ ESTÁ EL ERROR

repositories/prestamo\_repo.py ← NO afectado (solo accede a BD)

models/schemas.py ← Revisar límites de validación

```

\### Código en producción con el error



\*\*Archivo:\*\* services/prestamo\_service.py





```

class PrestamoService:

```

```

def \_\_init\_\_(self):

self.repository = PrestamoRepository()

```

```

def calcular\_cuota(self, monto: float, plazo: int, tasa\_anual: float) -> dict:

\# ─────────────────────────────────────────────────────────

\# ERROR FINANCIERO: usa tasa nominal mensual (TEA / 12)

\# La normativa SBS exige Tasa Efectiva Mensual (TEM)

\# ─────────────────────────────────────────────────────────

r = (tasa\_anual / 100 ) / 12 # ← LÍNEA INCORRECTA

factor = ( 1 + r) \*\* plazo

cuota = monto \* (r \* factor) / (factor - 1 )

total = cuota \* plazo

```

```

return {

"monto": round(monto, 2 ),

"cuota\_mensual": round(cuota, 2 ),

"total\_pagar": round(total, 2 ),

"total\_interes": round(total - monto, 2 ),

"plazo\_meses": plazo,

"tasa\_anual": tasa\_anual

}

```

\### Lo que debe entregar el grupo



\*\*Entregable 1 — Diagnóstico técnico por capa\*\*



Explicar con palabras propias:



```

¿Por qué el error está en el Service y no en el Router ni en el Controller?

¿Qué responsabilidad tiene cada capa en la arquitectura FastAPI del proyecto?

Tabla comparativa TEA/12 vs TEM para tres escenarios (24%, 28%, 32%).

```

\*\*Entregable 2 — Corrección del Service\*\*



Archivo: services/prestamo\_service.py



```

class PrestamoService:

```

```

def \_\_init\_\_(self):

self.repository = PrestamoRepository()

```

```

def calcular\_cuota(self, monto: float, plazo: int, tasa\_anual: float) -> dict:

\# ─────────────────────────────────────────────────────────

\# CORRECCIÓN: Tasa Efectiva Mensual según normativa SBS

\# TEM = (1 + TEA/100)^(1/12) - 1

\# ─────────────────────────────────────────────────────────

tem = ( 1 + tasa\_anual / 100 ) \*\* ( 1 / 12 ) - 1 # ← LÍNEA CORREGIDA

cuota = monto \* tem / ( 1 - ( 1 + tem) \*\* -plazo)

```



```

total = cuota \* plazo

itf = round(monto \* 0.00005, 2 ) # ITF 0.005% — Ley 28194

```

```

return {

"monto": round(monto, 2 ),

"tem\_pct": round(tem \* 100 , 4 ),

"cuota\_mensual": round(cuota, 2 ),

"total\_pagar": round(total, 2 ),

"total\_intereses": round(total - monto, 2 ),

"itf": itf,

"plazo\_meses": plazo,

"tasa\_anual": tasa\_anual

}

```

```

async def guardar\_solicitud(self, datos: dict) -> dict:

\# El Service recalcula la cuota antes de guardar

\# No confía en el valor que viene del frontend

calculo = self.calcular\_cuota(

datos\["monto"], datos\["plazo\_meses"], datos\["tasa\_anual"]

)

datos\["cuota\_mensual"] = calculo\["cuota\_mensual"]

return self.repository.insertar\_solicitud(datos)

```

\*\*Entregable 3 — Verificar el Controller\*\*



El Controller no debe cambiar la lógica, pero debe verificar que pasa los parámetros correctamente al Service.



Archivo: controllers/prestamo\_controller.py



```

class PrestamoController:

```

```

async def simular(self, datos: PrestamoSimularRequest) -> dict:

\# El Controller solo coordina: extrae datos y llama al Service

\# No calcula, no accede a BD, no valida reglas financieras

resultado = service.calcular\_cuota(

datos.monto,

datos.plazo\_meses,

datos.tasa\_anual

)

return {"success": True, "data": resultado}

```

```

async def solicitar(self, datos: PrestamoSolicitudRequest) -> dict:

\# El Controller llama al Service pasando los datos del request

\# El Service se encarga de recalcular la cuota antes de guardar

calculo = service.calcular\_cuota(datos.monto, datos.plazo\_meses,

datos.tasa\_anual)

solicitud = await service.guardar\_solicitud({\*\*datos.dict(), \*\*calculo})

return {"success": True, "data": solicitud}

```

\*\*Entregable 4 — Corrección del Schema (models)\*\*





Archivo: models/schemas.py



```

from pydantic import BaseModel, Field, validator

```

```

class PrestamoSimularRequest(BaseModel):

monto: float = Field(ge= 500 , le= 300000 , description="Entre S/ 500 y S/

300,000")

plazo\_meses: int = Field(ge= 6 , le= 60 , description="Entre 6 y 60

meses")

tasa\_anual: float = Field(ge=13.35, le=114.13, description="TEA según

tarifario vigente")

```

```

\# Validación adicional: la TEA mínima varía por producto

\# Para el simulador general usamos el mínimo absoluto del tarifario

```

```

class PrestamoSimularResponse(BaseModel):

monto: float

tem\_pct: float # TEM calculada — nuevo campo informativo

cuota\_mensual: float

total\_pagar: float

total\_intereses: float

itf: float # ITF — nuevo campo requerido por transparencia

plazo\_meses: int

tasa\_anual: float

```

\*\*Entregable 5 — Script de auditoría SQL\*\*



```

\-- Identificar solicitudes con cuota calculada incorrectamente

\-- Diferencia mayor a S/ 5 respecto al cálculo correcto con TEM

```

```

SELECT

id,

user\_id,

monto,

plazo\_meses,

tasa\_anual,

cuota\_mensual AS cuota\_incorrecta,

ROUND(

monto \* (

POWER( 1 + tasa\_anual/ 100 , 1.0/ 12 ) - 1

) / (

1 - POWER( 1 + (POWER( 1 + tasa\_anual/ 100 , 1.0/ 12 ) - 1 ), -plazo\_meses)

)

, 2 ) AS cuota\_correcta,

ROUND(

cuota\_mensual - (

monto \* (POWER( 1 + tasa\_anual/ 100 , 1.0/ 12 ) - 1 ) /

( 1 - POWER( 1 + (POWER( 1 + tasa\_anual/ 100 , 1.0/ 12 ) - 1 ), -plazo\_meses))

)

, 2 ) AS diferencia,

estado,

```



```

created\_at

FROM solicitudes\_prestamo

WHERE created\_at >= NOW() - INTERVAL '8 months'

AND ABS(

cuota\_mensual - (

monto \* (POWER( 1 + tasa\_anual/ 100 , 1.0/ 12 ) - 1 ) /

( 1 - POWER( 1 + (POWER( 1 + tasa\_anual/ 100 , 1.0/ 12 ) - 1 ), -plazo\_meses))

)

) > 5

ORDER BY diferencia DESC;

```

\*\*Entregable 6 — Comunicado interno al área comercial\*\*



Redactar el mensaje que TI envía a los 23 asesores explicando:



```

Qué ocurrió (en términos que entienda un asesor, no un desarrollador)

Qué deben hacer con solicitudes pendientes de firma

Cómo explicarlo al cliente sin generar pánico

Que la cuota correcta es más baja (esto es favorable para el cliente)

```

\*\*Pregunta de defensa del Ing. Wardo Peyra:\*\*



```

"¿Por qué el error no está en el Router ni en el Repository? ¿Qué hubiera pasado si la fórmula incorrecta

estuviera en el Controller en lugar del Service?"

```