# Edinapp — Catálogo de Permisos (Borrador para validación)

> **Estado:** Borrador — pendiente aprobación explícita antes de implementar en seed.
> **Formato:** `recurso:subrecurso:acción`
> **Idioma:** Inglés (decisión 2026-06-16)

---

## Nota sobre wildcards y roles de sistema privilegiados

`SUPER_ADMIN` y `ADMIN_ESTABLECIMIENTO` **no tienen un permiso literal `*`** en la tabla
`permissions`. En cambio, el `PermissionsGuard` de `core-auth` cortocircuita la evaluación
antes de consultar permisos granulares:

```typescript
// En PermissionsGuard (core-auth)
if (user.roleCode === 'SUPER_ADMIN') return true;
if (user.roleCode === 'ADMIN_ESTABLECIMIENTO' && ctx.tenantId === user.tenantId) return true;
// → solo entonces evalúa permisos granulares
```

Esto garantiza que un tenant que crea roles personalizados **nunca pueda seleccionar un
wildcard del catálogo** — porque `*` no existe como fila en `permissions`.

---

## Catálogo de permisos granulares (para seed)

### COLLABS — Gestión RRHH

| Permiso | Descripción |
|---------|-------------|
| `collabs:employees:read` | Ver listado y ficha de empleados |
| `collabs:employees:write` | Crear y editar empleados |
| `collabs:employees:delete` | Dar de baja / eliminar empleados |
| `collabs:contracts:read` | Ver contratos laborales |
| `collabs:contracts:write` | Crear y modificar contratos |
| `collabs:payroll:read` | Ver liquidaciones y remuneraciones |
| `collabs:payroll:write` | Generar y modificar liquidaciones |
| `collabs:absences:read` | Ver ausencias y licencias |
| `collabs:absences:write` | Registrar y gestionar ausencias |
| `collabs:documents:read` | Ver documentos de carpeta digital |
| `collabs:documents:write` | Subir / editar documentos |
| `collabs:performance:read` | Ver evaluaciones de desempeño |
| `collabs:performance:write` | Registrar evaluaciones de desempeño |
| `collabs:own-folder:read` | Ver propia carpeta digital (uso: Empleado) |
| `collabs:own-documents:write` | Firmar y cargar documentos propios — no edición libre (uso: Empleado) |

### SYNC — Integración Mineduc / SIGE

| Permiso | Descripción |
|---------|-------------|
| `sync:data:read` | Ver estado de sincronización y datos importados |
| `sync:data:sync` | Ejecutar proceso de sincronización con SIGE |
| `sync:reports:read` | Ver reportes de sincronización e inconsistencias |
| `sync:documents:read` | Ver documentos ministeriales generados |
| `sync:documents:upload` | Subir y enviar documentos al Mineduc |

### SCHEDULE — Generación de Horarios

| Permiso | Descripción |
|---------|-------------|
| `schedule:timetables:read` | Ver horarios generados |
| `schedule:timetables:write` | Crear y editar horarios |
| `schedule:timetables:approve` | Aprobar y publicar horarios oficiales |
| `schedule:availability:read` | Ver disponibilidad horaria de docentes |
| `schedule:availability:write` | Registrar/modificar disponibilidad |
| `schedule:own-timetable:read` | Ver únicamente el propio horario (uso: Docente) |

### CLASSROOM — Libro de Clases Digital

| Permiso | Descripción |
|---------|-------------|
| `classroom:grades:read` | Ver calificaciones |
| `classroom:grades:write` | Registrar y modificar calificaciones |
| `classroom:attendance:read` | Ver registros de asistencia |
| `classroom:attendance:write` | Registrar asistencia |
| `classroom:lessons:read` | Ver planificaciones de clases |
| `classroom:lessons:write` | Crear y editar planificaciones |
| `classroom:materials:read` | Ver material didáctico |
| `classroom:materials:write` | Subir y gestionar material didáctico |
| `classroom:gradebook:read` | Ver libro de clases completo del curso |
| `classroom:gradebook:write` | Editar libro de clases (cierre, observaciones) |
| `classroom:reports:read` | Ver informes de rendimiento y asistencia |
| `classroom:reports:write` | Generar y publicar informes |
| `classroom:parent-meetings:read` | Ver reuniones de apoderados |
| `classroom:parent-meetings:write` | Crear y gestionar reuniones (uso: Profesor Jefe) |
| `classroom:course-manifest:read` | Ver manifiesto completo del curso (uso: Profesor Jefe) |
| `classroom:own-student-grades:read` | Ver calificaciones del propio hijo (uso: Apoderado) |
| `classroom:own-student-attendance:read` | Ver asistencia del propio hijo (uso: Apoderado) |
| `classroom:own-student-observations:read` | Ver observaciones del propio hijo con flag de visibilidad apoderado (uso: Apoderado) |
| `classroom:own-meetings:read` | Ver reuniones de apoderado del propio hijo (uso: Apoderado) |

### INTEGRA — Programa de Integración Escolar (PIE)

| Permiso | Descripción |
|---------|-------------|
| `integra:pie-profiles:read` | Ver perfiles PIE de estudiantes |
| `integra:pie-profiles:write` | Crear y editar perfiles PIE |
| `integra:paci-plans:read` | Ver planes PACI |
| `integra:paci-plans:write` | Crear y editar planes PACI |
| `integra:paci-plans:approve` | Aprobar planes PACI (uso: Coordinador PIE exclusivo) |
| `integra:pie-team:read` | Ver miembros y estructura del equipo PIE |
| `integra:pie-team:write` | Gestionar miembros del equipo PIE (uso: Coordinador PIE) |
| `integra:pie-meetings:read` | Ver reuniones del equipo PIE |
| `integra:pie-meetings:write` | Registrar y gestionar reuniones PIE |
| `integra:pie-annual-plan:read` | Ver Plan Anual PIE |
| `integra:pie-annual-plan:approve` | Aprobar Plan Anual PIE (uso: Coordinador PIE exclusivo) |
| `integra:classroom-sessions:read` | Ver registros de sesiones de aula de recursos |
| `integra:classroom-sessions:write` | Registrar sesiones de aula de recursos (uso: Educador Dif.) |
| `integra:adaptations:read` | Ver adaptaciones curriculares |
| `integra:adaptations:write` | Crear y editar adaptaciones curriculares |
| `integra:reports:read` | Ver reportes PIE |

### AUTH — Gestión de Usuarios y Roles

| Permiso | Descripción |
|---------|-------------|
| `auth:users:read` | Ver listado de usuarios del tenant |
| `auth:users:write` | Crear e invitar usuarios |
| `auth:users:delete` | Desactivar / eliminar usuarios |
| `auth:roles:read` | Ver roles del tenant |
| `auth:roles:write` | Crear y editar roles personalizados |
| `auth:roles:delete` | Eliminar roles personalizados |
| `auth:permissions:read` | Ver catálogo de permisos disponibles |

---

## Distribución de permisos por rol de sistema (seed)

> Los roles `SUPER_ADMIN` y `ADMIN_ESTABLECIMIENTO` son gestionados por lógica
> especial en el guard — **no tienen filas en `role_permissions`**.

### SUPER_ADMIN
Cortocircuito en `PermissionsGuard` — acceso total, todos los tenants.
No tiene filas en `role_permissions`.

### ADMIN_ESTABLECIMIENTO
Cortocircuito en `PermissionsGuard` (scoped a su propio `tenantId`).
No tiene filas en `role_permissions`.

---

### ADMIN_RRHH
```
collabs:employees:read       collabs:employees:write      collabs:employees:delete
collabs:contracts:read       collabs:contracts:write
collabs:payroll:read         collabs:payroll:write
collabs:absences:read        collabs:absences:write
collabs:documents:read       collabs:documents:write
collabs:performance:read     collabs:performance:write
auth:users:read
```

### ADMIN_SYNC  ← nuevo rol
```
sync:data:read
sync:data:sync
sync:reports:read
sync:documents:read
sync:documents:upload
```

### DIRECTOR_SOSTENEDOR
```
collabs:employees:read       collabs:contracts:read       collabs:payroll:read
collabs:absences:read        collabs:documents:read       collabs:performance:read
sync:data:read               sync:reports:read
schedule:timetables:read     schedule:availability:read
classroom:grades:read        classroom:attendance:read    classroom:lessons:read
classroom:materials:read     classroom:gradebook:read     classroom:reports:read
classroom:parent-meetings:read  classroom:course-manifest:read
integra:pie-profiles:read    integra:paci-plans:read      integra:pie-team:read
integra:pie-meetings:read    integra:pie-annual-plan:read integra:classroom-sessions:read
integra:adaptations:read     integra:reports:read
auth:users:read              auth:roles:read              auth:permissions:read
```

### DOCENTE
```
classroom:grades:read        classroom:grades:write
classroom:attendance:read    classroom:attendance:write
classroom:lessons:read       classroom:lessons:write
classroom:materials:read     classroom:materials:write
classroom:reports:read
schedule:own-timetable:read
```

### PROFESOR_JEFE
> ⚠️ **Sin herencia en BD ni en guard.** El seed inserta filas explícitas para
> cada permiso, incluyendo los compartidos con DOCENTE. El guard evalúa
> `role_permissions.includes(permission)` — no conoce relaciones entre roles.
```
classroom:grades:read        classroom:grades:write
classroom:attendance:read    classroom:attendance:write
classroom:lessons:read       classroom:lessons:write
classroom:materials:read     classroom:materials:write
classroom:reports:read
schedule:own-timetable:read
classroom:gradebook:read     classroom:gradebook:write
classroom:parent-meetings:read  classroom:parent-meetings:write
classroom:course-manifest:read
```

### UTP
```
classroom:grades:read        classroom:attendance:read    classroom:lessons:read
classroom:materials:read     classroom:gradebook:read     classroom:reports:read
classroom:reports:write
schedule:timetables:read     schedule:timetables:approve
```

### COORDINADOR_PIE
```
integra:pie-profiles:read    integra:pie-profiles:write
integra:paci-plans:read      integra:paci-plans:write     integra:paci-plans:approve
integra:pie-team:read        integra:pie-team:write
integra:pie-meetings:read    integra:pie-meetings:write
integra:pie-annual-plan:read integra:pie-annual-plan:approve
integra:classroom-sessions:read integra:classroom-sessions:write
integra:adaptations:read     integra:adaptations:write
integra:reports:read
```

### EDUCADOR_DIFERENCIAL
```
integra:pie-profiles:read
integra:paci-plans:read      integra:paci-plans:write
integra:pie-meetings:read    integra:pie-meetings:write
integra:classroom-sessions:read integra:classroom-sessions:write
integra:adaptations:read     integra:adaptations:write
integra:reports:read
```
> ⚠️ NO incluye: `integra:paci-plans:approve`, `integra:pie-team:write`, `integra:pie-annual-plan:approve`

### APODERADO
```
classroom:own-student-grades:read
classroom:own-student-attendance:read
classroom:own-student-observations:read
classroom:own-meetings:read
```
> ⚠️ `classroom:own-student-observations:read` respeta el flag de visibilidad apoderado
> del modelo de observaciones de ClassRoom — el guard/service filtra según ese flag,
> no devuelve todas las observaciones del registro.

### EMPLEADO
```
collabs:own-folder:read
collabs:own-documents:write
```
> ⚠️ `collabs:own-documents:write` está acotado a firma/carga de documentos propios.
> No es edición libre de la carpeta — la validación de alcance la aplica collabs-api.

---

## Roles PIE pendientes de seed (fase siguiente)

### PROFESIONAL_PIE — rol transitorio de MVP

Incluido en el seed inicial como puente hasta que se definan los 11 roles
específicos. Permite registrar profesionales PIE operativos (ej: Psicólogo,
Fonoaudiólogo) sin bloquear el arranque del sistema.

> ⚠️ **Marcado como transitorio en el seed** (`description: 'TRANSITORIO — reemplazar
> por rol específico al definir permisos detallados'`). Al crear cada rol específico,
> migrar usuarios con: `UPDATE users SET role_id = <nuevo_id> WHERE role_id = <profesional_pie_id>`.

```
integra:pie-profiles:read
integra:paci-plans:read
integra:pie-meetings:read
integra:reports:read
```

### Los siguientes 11 roles requieren definición de negocio antes de seedear

Psicólogo/a · Fonoaudiólogo/a · Terapeuta Ocupacional · Kinesiólogo/a ·
Asistente Social · Médico/a · Psicopedagogo/a · Técnico en Educación Parvularia (TEP) ·
Inspector/a PIE · Intérprete LSC · Asistente de Aula

---

## Decisiones de implementación confirmadas

| Decisión | Detalle |
|----------|---------|
| Sin herencia de roles en BD ni guard | `role_permissions` tiene filas explícitas para cada permiso de cada rol. PROFESOR_JEFE repite las filas de DOCENTE. |
| Guard solo evalúa `includes()` | `PermissionsGuard` hace `userPermissions.includes(required)`. No conoce relaciones entre roles. |
| Cortocircuito para roles privilegiados | `SUPER_ADMIN` y `ADMIN_ESTABLECIMIENTO` retornan `true` antes de llegar a `includes()`. |
| `PROFESIONAL_PIE` es transitorio | Incluido en el seed con descripción de transitorio. Requiere migración explícita al definir roles específicos. |

---

## Cambios respecto a la versión anterior

| # | Cambio | Motivo |
|---|--------|--------|
| 1 | `classroom:own-student:read` → 4 permisos granulares | Granularidad requerida por visibilidad de observaciones |
| 2 | `collabs:own-folder:write` → `collabs:own-documents:write` | Acotar a firma/carga, no edición libre |
| 3 | UTP mantiene `classroom:reports:write` | Confirmado |
| 4 | Director/Sostenedor: eliminado `sync:data:sync` | Solo lectura; ejecución es operativa |
| 5 | Nuevo rol `ADMIN_SYNC` | Rol operativo para sincronización SIGE |
| 6 | Admin RRHH: solo `auth:users:read` | Sin acceso a gestión de roles/permisos |
| 7 | Eliminado `global:tenant:admin` | No tiene uso real en el guard; genera confusión |
