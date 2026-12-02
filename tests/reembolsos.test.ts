import { calcularReembolso, Reembolso, Tiquete } from '../src/dominio/reembolsos';

const SALIDA = new Date('2026-12-15T12:00:00.000Z');

function fechaRelativa(segundosDesdeSalida: number): Date {
  // Valores negativos indican anticipación antes de la salida; positivos, posteriores a la salida.
  return new Date(SALIDA.getTime() + segundosDesdeSalida * 1000);
}

function crearTiquete(valorPagado: number, usado = false): Tiquete {
  return { valorPagado, salida: SALIDA, usado };
}

describe('Módulo Cancelaciones - calcularReembolso (Grupo 3)', () => {
  describe('1. Reglas de excepción (R1: tiquete usado, R2: posterior a la salida)', () => {
    test('TC-01 [R1]: Tiquete ya usado con parámetro porEmpresa omitido lanza excepción', () => {
      const tiquete = crearTiquete(50000, true);
      expect(() => calcularReembolso(tiquete, fechaRelativa(-48 * 3600))).toThrow(/usado/i);
    });

    test.each([
      { id: 'TC-02', desc: 'R1: Tiquete ya usado incluso cuando cancela la empresa', usado: true, offsetSeg: -10 * 3600, porEmpresa: true, patron: /usado/i },
      { id: 'TC-03', desc: 'R2 [Regresión DEF-001]: Cancelación 1 segundo después de la salida', usado: false, offsetSeg: 1, porEmpresa: false, patron: /salida/i },
      { id: 'TC-04', desc: 'R2 [Regresión DEF-001]: Cancelación 3 horas después de la salida', usado: false, offsetSeg: 3 * 3600, porEmpresa: false, patron: /salida/i },
      { id: 'TC-05', desc: 'R2 [Regresión DEF-001]: Cancelación por empresa 60 segundos después de la salida', usado: false, offsetSeg: 60, porEmpresa: true, patron: /salida/i },
    ])('$id - $desc', ({ usado, offsetSeg, porEmpresa, patron }) => {
      const tiquete = crearTiquete(80000, usado);
      expect(() => calcularReembolso(tiquete, fechaRelativa(offsetSeg), porEmpresa)).toThrow(patron);
    });
  });

  describe('2. Franja >= 24 horas (R3: 100 % menos cargo administrativo de $3.000)', () => {
    test('TC-06 [R3][Regresión DEF-002]: Frontera exacta de 24h 00m 00s (parámetro porEmpresa omitido)', () => {
      const tiquete = crearTiquete(100000);
      expect(calcularReembolso(tiquete, fechaRelativa(-24 * 3600))).toEqual({ valor: 97000, bono: 0 });
    });

    test.each<{
      id: string; desc: string; valorPagado: number; offsetSeg: number; esperado: Reembolso;
    }>([
      { id: 'TC-07', desc: 'R3 BVA +1s: 24h 00m 01s antes de la salida', valorPagado: 60000, offsetSeg: -(24 * 3600 + 1), esperado: { valor: 57000, bono: 0 } },
      { id: 'TC-08', desc: 'R3 Nominal: 72h antes de la salida', valorPagado: 45000, offsetSeg: -72 * 3600, esperado: { valor: 42000, bono: 0 } },
      { id: 'TC-09', desc: 'R3 [Regresión DEF-003]: Valor pagado menor al cargo ($2.000 < $3.000)', valorPagado: 2000, offsetSeg: -30 * 3600, esperado: { valor: 0, bono: 0 } },
      { id: 'TC-10', desc: 'R3 BVA dinero: Valor pagado igual al cargo ($3.000)', valorPagado: 3000, offsetSeg: -30 * 3600, esperado: { valor: 0, bono: 0 } },
      { id: 'TC-11', desc: 'R3 BVA dinero: Valor pagado igual a cargo + $1 ($3.001)', valorPagado: 3001, offsetSeg: -30 * 3600, esperado: { valor: 1, bono: 0 } },
      { id: 'TC-12', desc: 'R3 [Regresión DEF-003]: Valor pagado $0 (cupón del 100 %)', valorPagado: 0, offsetSeg: -48 * 3600, esperado: { valor: 0, bono: 0 } },
    ])('$id - $desc', ({ valorPagado, offsetSeg, esperado }) => {
      const tiquete = crearTiquete(valorPagado);
      expect(calcularReembolso(tiquete, fechaRelativa(offsetSeg), false)).toEqual(esperado);
    });
  });

  describe('3. Franja [2h, 24h) (R4: 50 % del valor pagado, sin cargo administrativo)', () => {
    test.each<{
      id: string; desc: string; valorPagado: number; offsetSeg: number; esperado: Reembolso;
    }>([
      { id: 'TC-13', desc: 'R4 BVA 24h -1s: 23h 59m 59s antes de la salida', valorPagado: 80000, offsetSeg: -(24 * 3600 - 1), esperado: { valor: 40000, bono: 0 } },
      { id: 'TC-14', desc: 'R4 Nominal: 10h antes de la salida', valorPagado: 50000, offsetSeg: -10 * 3600, esperado: { valor: 25000, bono: 0 } },
      { id: 'TC-15', desc: 'R4 BVA 2h exactas: 02h 00m 00s antes de la salida', valorPagado: 70000, offsetSeg: -2 * 3600, esperado: { valor: 35000, bono: 0 } },
      { id: 'TC-16', desc: 'R4 BVA 2h +1s: 02h 00m 01s antes de la salida', valorPagado: 60000, offsetSeg: -(2 * 3600 + 1), esperado: { valor: 30000, bono: 0 } },
      { id: 'TC-17', desc: 'R4 [Regresión DEF-005]: Valor impar $45.351 (50 % = 22675.5 -> redondeo $22.676)', valorPagado: 45351, offsetSeg: -5 * 3600, esperado: { valor: 22676, bono: 0 } },
      { id: 'TC-18', desc: 'R4 [Regresión DEF-005]: Valor impar mínimo $1 (50 % = 0.5 -> redondeo $1)', valorPagado: 1, offsetSeg: -3 * 3600, esperado: { valor: 1, bono: 0 } },
    ])('$id - $desc', ({ valorPagado, offsetSeg, esperado }) => {
      const tiquete = crearTiquete(valorPagado);
      expect(calcularReembolso(tiquete, fechaRelativa(offsetSeg), false)).toEqual(esperado);
    });
  });

  describe('4. Franja [0h, 2h) (R5: sin reembolso)', () => {
    test.each([
      { id: 'TC-19', desc: 'R5 BVA 2h -1s: 01h 59m 59s antes de la salida', valorPagado: 90000, offsetSeg: -(2 * 3600 - 1) },
      { id: 'TC-20', desc: 'R5 Nominal: 30 minutos antes de la salida', valorPagado: 90000, offsetSeg: -30 * 60 },
      { id: 'TC-21', desc: 'R5 BVA 0h +1s: 00h 00m 01s antes de la salida', valorPagado: 90000, offsetSeg: -1 },
      { id: 'TC-22', desc: 'R5 BVA 0h exactas: instante exacto de la hora de salida', valorPagado: 90000, offsetSeg: 0 },
    ])('$id - $desc', ({ valorPagado, offsetSeg }) => {
      const tiquete = crearTiquete(valorPagado);
      expect(calcularReembolso(tiquete, fechaRelativa(offsetSeg), false)).toEqual({ valor: 0, bono: 0 });
    });
  });

  describe('5. Cancelación atribuible a la empresa (R6: 100 % sin cargo + bono 20 % vigente 60 días)', () => {
    test.each<{
      id: string; desc: string; valorPagado: number; offsetSeg: number; esperado: Reembolso;
    }>([
      { id: 'TC-23', desc: 'R6 [Regresión DEF-004/DEF-006]: Empresa cancela 1h antes (franja <2h)', valorPagado: 100000, offsetSeg: -1 * 3600, esperado: { valor: 100000, bono: 20000, vigenciaBonoDias: 60 } },
      { id: 'TC-24', desc: 'R6 [Regresión DEF-004/DEF-005/DEF-006]: Valor impar $25.003 (bono 20 % = 5000.6 -> $5.001)', valorPagado: 25003, offsetSeg: -12 * 3600, esperado: { valor: 25003, bono: 5001, vigenciaBonoDias: 60 } },
      { id: 'TC-25', desc: 'R6 [Regresión DEF-003/DEF-004/DEF-006]: Monto menor al cargo ($2.000)', valorPagado: 2000, offsetSeg: -4 * 3600, esperado: { valor: 2000, bono: 400, vigenciaBonoDias: 60 } },
      { id: 'TC-26', desc: 'R6 [Regresión DEF-004/DEF-006]: Empresa cancela con 30h de anticipación', valorPagado: 50000, offsetSeg: -30 * 3600, esperado: { valor: 50000, bono: 10000, vigenciaBonoDias: 60 } },
      { id: 'TC-27', desc: 'R6 [Regresión DEF-004/DEF-006]: Empresa cancela en frontera exacta de salida (0s)', valorPagado: 40000, offsetSeg: 0, esperado: { valor: 40000, bono: 8000, vigenciaBonoDias: 60 } },
      { id: 'TC-28', desc: 'R6 [Regresión DEF-003/DEF-004]: Empresa cancela tiquete pagado en $0 (cupón 100 %)', valorPagado: 0, offsetSeg: -5 * 3600, esperado: { valor: 0, bono: 0, vigenciaBonoDias: 0 } },
    ])('$id - $desc', ({ valorPagado, offsetSeg, esperado }) => {
      const tiquete = crearTiquete(valorPagado);
      expect(calcularReembolso(tiquete, fechaRelativa(offsetSeg), true)).toEqual(esperado);
    });
  });
});
