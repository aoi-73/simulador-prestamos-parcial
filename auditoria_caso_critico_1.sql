-- CASO CRITICO 1
-- Identifica solicitudes cuya cuota guardada difiere en mas de S/ 5
-- frente al calculo correcto con tasa efectiva mensual (TEM).

SELECT
    id,
    user_id,
    monto,
    plazo_meses,
    tasa_anual,
    cuota_mensual AS cuota_incorrecta,
    ROUND(
        monto * (
            POWER(1 + tasa_anual / 100, 1.0 / 12) - 1
        ) / (
            1 - POWER(
                1 + (POWER(1 + tasa_anual / 100, 1.0 / 12) - 1),
                -plazo_meses
            )
        ),
        2
    ) AS cuota_correcta,
    ROUND(
        cuota_mensual - (
            monto * (
                POWER(1 + tasa_anual / 100, 1.0 / 12) - 1
            ) / (
                1 - POWER(
                    1 + (POWER(1 + tasa_anual / 100, 1.0 / 12) - 1),
                    -plazo_meses
                )
            )
        ),
        2
    ) AS diferencia,
    estado,
    created_at
FROM solicitudes_prestamo
WHERE created_at >= NOW() - INTERVAL '8 months'
AND ABS(
    cuota_mensual - (
        monto * (
            POWER(1 + tasa_anual / 100, 1.0 / 12) - 1
        ) / (
            1 - POWER(
                1 + (POWER(1 + tasa_anual / 100, 1.0 / 12) - 1),
                -plazo_meses
            )
        )
    )
) > 5
ORDER BY diferencia DESC;
