from pydantic import BaseModel, Field, validator
from uuid import UUID

class PrestamoSimularRequest(BaseModel):
    """Datos necesarios para simular un prestamo (sin guardar en BD)."""
    monto: float = Field(
        ge=500,
        le=300000,
        description="Monto del prestamo entre S/ 500 y S/ 300,000",
    )
    plazo_meses: int = Field(
        ge=6,
        le=60,
        description="Plazo del prestamo entre 6 y 60 meses",
    )
    tasa_anual: float = Field(
        ge=13.35,
        le=114.13,
        description="Tasa efectiva anual (TEA) segun tarifario vigente",
    )

class PrestamoSolicitudRequest(BaseModel):
    """Datos necesarios para solicitar un prestamo (se guarda en BD)."""
    user_id:            UUID
    monto: float = Field(
        ge=500,
        le=300000,
        description="Monto del prestamo entre S/ 500 y S/ 300,000",
    )
    plazo_meses: int = Field(
        ge=6,
        le=60,
        description="Plazo del prestamo entre 6 y 60 meses",
    )
    tasa_anual: float = Field(
        ge=13.35,
        le=114.13,
        description="Tasa efectiva anual (TEA) segun tarifario vigente",
    )
    proposito:          str
    ingresos_mensuales: float

    @validator("proposito")
    def validar_proposito(cls, v):
        opciones = ["consumo", "educacion", "salud", "vivienda", "negocio"]
        if v not in opciones:
            raise ValueError(f"Proposito debe ser uno de: {opciones}")
        return v

class PrestamoSimularResponse(BaseModel):
    """Resultado de la simulacion que se envia al usuario."""
    monto: float
    tem_pct: float
    cuota_mensual: float
    total_pagar: float
    total_intereses: float
    itf: float
    plazo_meses: int
    tasa_anual: float
