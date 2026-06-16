# Edinapp Ecosystem

Monorepo Nx para la plataforma integral de gestión escolar **Edinapp**, diseñada para
establecimientos educacionales en Chile. Arquitectura de micro frontends y microservicios,
multi-tenant, con SSO centralizado.

---

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Monorepo | Nx 22.7.5 |
| Frontends | Angular 21 (standalone, esbuild) |
| APIs | NestJS 10 |
| IA / Motores | Python 3.9 + FastAPI + uv |
| UI components | PrimeNG 21 (tema Edinapp basado en Aura) |
| Tests | Jest (TS) · pytest + ruff (Python) |
| Linting | ESLint 9 · ruff |

---

## Estructura del monorepo

```
edinapp-ecosystem/
├── apps/
│   ├── collabs/
│   │   ├── collabs-web/         → Angular 21 — Edinapp Collabs (RRHH)
│   │   └── collabs-api/         → NestJS  — API microservice
│   ├── sync/
│   │   ├── sync-web/            → Angular 21 — Edinapp Sync (Mineduc/SIGE)
│   │   ├── sync-api/            → NestJS  — API microservice
│   │   └── sync-ai/             → FastAPI (port 8001) — PDF/IA (fase 2)
│   ├── schedule/
│   │   ├── schedule-web/        → Angular 21 — Edinapp Schedule (horarios)
│   │   ├── schedule-api/        → NestJS  — API microservice
│   │   └── schedule-engine/     → FastAPI (port 8002) — OR-Tools (fase 2)
│   ├── classroom/
│   │   ├── classroom-web/       → Angular 21 — Edinapp ClassRoom (libro digital)
│   │   ├── classroom-api/       → NestJS  — API microservice
│   │   └── classroom-ai/        → FastAPI (port 8003) — generación de contenido
│   └── integra/
│       ├── integra-web/         → Angular 21 — Edinapp Integra (PIE)
│       └── integra-api/         → NestJS  — API microservice
└── libs/
    └── core/
        ├── auth/                → Lib TS — SSO / JWT / RBAC (fase 2)
        ├── tenant/              → Lib TS — contexto multi-tenant (fase 2)
        ├── ui-kit/              → Lib Angular — componentes + tema PrimeNG Edinapp
        └── shared-types/        → Lib TS — DTOs e interfaces cross-app
```

---

## Paleta de marca

| Token | Hex | Uso |
|-------|-----|-----|
| `--edinapp-navy`  | `#202050` | Primario — navy oscuro |
| `--edinapp-red`   | `#F80000` | Peligro / alertas |
| `--edinapp-yellow`| `#E0C818` | Advertencias |
| `--edinapp-green` | `#00D828` | Éxito / confirmación |
| `--edinapp-cyan`  | `#58D8F8` | Acento / modo oscuro |

---

## Levantar proyectos

### Frontends Angular

```bash
nx serve collabs-web     # http://localhost:4200
nx serve sync-web        # http://localhost:4200
nx serve schedule-web    # http://localhost:4200
nx serve classroom-web   # http://localhost:4200
nx serve integra-web     # http://localhost:4200
```

### APIs NestJS

```bash
nx serve collabs-api     # http://localhost:3000  → GET /health
nx serve sync-api        # http://localhost:3000  → GET /health
nx serve schedule-api    # http://localhost:3000  → GET /health
nx serve classroom-api   # http://localhost:3000  → GET /health
nx serve integra-api     # http://localhost:3000  → GET /health
```

### Motores / IA Python (FastAPI + uv)

Instalar dependencias primero:

```bash
nx run sync-ai:install
nx run schedule-engine:install
nx run classroom-ai:install
```

Luego servir:

```bash
nx run sync-ai:serve          # http://localhost:8001  → GET /health
nx run schedule-engine:serve  # http://localhost:8002  → GET /health
nx run classroom-ai:serve     # http://localhost:8003  → GET /health
```

---

## Comandos Nx útiles

```bash
# Ver todos los proyectos
nx show projects

# Dependency graph
nx graph

# Lint de todo el workspace
nx run-many --target=lint --all

# Build de todo
nx run-many --target=build --all

# Tests de todo
nx run-many --target=test --all
```

---

## Configuración de PrimeNG en una app Angular

Importa el proveedor del tema desde la lib compartida:

```typescript
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideEdInappTheme } from 'ui-kit';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter([]),
    provideEdInappTheme(),
  ],
};
```

---

## Requisitos previos

- Node.js >= 20
- npm >= 10
- Python >= 3.9
- uv >= 0.11 (`curl -LsSf https://astral.sh/uv/install.sh | sh`)
