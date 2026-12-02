# RutaSegura - Pruebas Unitarias del Módulo de Cancelaciones (ASCAS12 - Grupo 3)

**Asignatura:** Aseguramiento de la Calidad del Software (ASCAS12) - Unidad 4  
**Integrantes:** Santiago Taborda, Darío Borja, Mateo Rivera  
**Módulo bajo prueba:** `src/dominio/reembolsos.ts` (`calcularReembolso`)

## Estructura del proyecto

```text
.
├── src/
│   └── dominio/
│       └── reembolsos.ts
├── tests/
│   └── reembolsos.test.ts
├── jest.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## Requisitos previos

Node.js 18 o superior y npm 9 o superior.

## Instalación y ejecución

```bash
npm install
npm test
npm run test:coverage
npm run typecheck
```

## Defectos corregidos

**DEF-001:** Rechazo de cancelaciones posteriores a la salida.  
**DEF-002:** Frontera inclusiva de 24 horas.  
**DEF-003:** Prevención de reembolsos negativos.  
**DEF-004:** Eliminación del cargo administrativo cuando cancela la empresa.  
**DEF-005:** Redondeo de importes monetarios al peso.  
**DEF-006:** Inclusión de vigencia de 60 días para el bono.

## Integración

Para integrar en `rutasegura-base`, reemplazar `src/dominio/reembolsos.ts` y agregar `tests/reembolsos.test.ts`. Verificar la propagación opcional de `vigenciaBonoDias` en el servicio de cancelaciones si el endpoint expone el detalle del bono.
