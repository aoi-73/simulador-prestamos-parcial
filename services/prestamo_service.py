from repositories.prestamo_repository import PrestamoRepository

class PrestamoService:
    def __init__(self):
        self.repository = PrestamoRepository()

    def calcular_cuota(self, monto: float, plazo: int, tasa_anual: float) -> dict:
        """
        Calcula la cuota usando la tasa efectiva mensual (TEM) exigida
        por la normativa SBS.
        """
        tem = (1 + tasa_anual / 100) ** (1 / 12) - 1
        cuota = monto * tem / (1 - (1 + tem) ** (-plazo))
        total = cuota * plazo
        itf = round(monto * 0.00005, 2)
        return {
            "monto": round(monto, 2),
            "tem_pct": round(tem * 100, 4),
            "cuota_mensual": round(cuota, 2),
            "total_pagar": round(total, 2),
            "total_intereses": round(total - monto, 2),
            "itf": itf,
            "plazo_meses": plazo,
            "tasa_anual": tasa_anual,
        }

    async def guardar_solicitud(self, datos: dict) -> dict:
        """Recalcula la cuota en backend y delega la persistencia al Repository."""
        calculo = self.calcular_cuota(
            datos["monto"],
            datos["plazo_meses"],
            datos["tasa_anual"],
        )
        datos["cuota_mensual"] = calculo["cuota_mensual"]
        return self.repository.insertar_solicitud(datos)

    def obtener_solicitudes(self, user_id: str) -> list:
        """Obtiene todas las solicitudes de un usuario."""
        return self.repository.obtener_solicitudes_por_usuario(user_id)

    def obtener_solicitud(self, solicitud_id: str) -> dict:
        """Obtiene una solicitud especifica."""
        return self.repository.obtener_solicitud_por_id(solicitud_id)

    def eliminar_solicitud(self, solicitud_id: str) -> bool:
        """Elimina una solicitud pendiente."""
        return self.repository.eliminar_solicitud(solicitud_id)
