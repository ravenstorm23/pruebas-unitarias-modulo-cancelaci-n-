export interface Tiquete {
  valorPagado: number;
  salida: Date;
  usado: boolean;
}

export interface Reembolso {
  valor: number;
  bono: number;
  vigenciaBonoDias?: number;
}

const MS_POR_HORA = 3_600_000;
const CARGO_ADMINISTRATIVO = 3000;
const VIGENCIA_BONO_DIAS = 60;

function redondearPesoNoNegativo(monto: number): number {
  return Math.max(0, Math.round(monto));
}

export function calcularReembolso(
  t: Tiquete,
  cancelacion: Date,
  porEmpresa = false
): Reembolso {
  if (t.usado) {
    throw new Error('Tiquete ya usado');
  }

  const diffMs = t.salida.getTime() - cancelacion.getTime();
  if (diffMs < 0) {
    throw new Error('No se puede cancelar después de la hora de salida');
  }

  if (porEmpresa) {
    const valor = redondearPesoNoNegativo(t.valorPagado);
    const bono = redondearPesoNoNegativo((t.valorPagado * 20) / 100);
    return {
      valor,
      bono,
      vigenciaBonoDias: bono > 0 ? VIGENCIA_BONO_DIAS : 0,
    };
  }

  if (diffMs >= 24 * MS_POR_HORA) {
    return {
      valor: redondearPesoNoNegativo(t.valorPagado - CARGO_ADMINISTRATIVO),
      bono: 0,
    };
  }

  if (diffMs >= 2 * MS_POR_HORA) {
    return {
      valor: redondearPesoNoNegativo((t.valorPagado * 50) / 100),
      bono: 0,
    };
  }

  return { valor: 0, bono: 0 };
}
