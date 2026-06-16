import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Permission } from '../entities/permission.entity';
import { Role } from '../entities/role.entity';
import { RolePermission } from '../entities/role-permission.entity';

// ─────────────────────────────────────────────────────────────
// Permission catalog (56 granular permissions, NO wildcards)
// ─────────────────────────────────────────────────────────────
const PERMISSIONS: { key: string; description: string }[] = [
  // COLLABS
  { key: 'collabs:employees:read', description: 'Ver listado y ficha de empleados' },
  { key: 'collabs:employees:write', description: 'Crear y editar empleados' },
  { key: 'collabs:employees:delete', description: 'Dar de baja / eliminar empleados' },
  { key: 'collabs:contracts:read', description: 'Ver contratos laborales' },
  { key: 'collabs:contracts:write', description: 'Crear y modificar contratos' },
  { key: 'collabs:payroll:read', description: 'Ver liquidaciones y remuneraciones' },
  { key: 'collabs:payroll:write', description: 'Generar y modificar liquidaciones' },
  { key: 'collabs:absences:read', description: 'Ver ausencias y licencias' },
  { key: 'collabs:absences:write', description: 'Registrar y gestionar ausencias' },
  { key: 'collabs:documents:read', description: 'Ver documentos de carpeta digital' },
  { key: 'collabs:documents:write', description: 'Subir y editar documentos' },
  { key: 'collabs:performance:read', description: 'Ver evaluaciones de desempeño' },
  { key: 'collabs:performance:write', description: 'Registrar evaluaciones de desempeño' },
  { key: 'collabs:own-folder:read', description: 'Ver propia carpeta digital' },
  { key: 'collabs:own-documents:write', description: 'Firmar y cargar propios documentos (no edición libre)' },
  // SYNC
  { key: 'sync:data:read', description: 'Ver estado de sincronización y datos importados' },
  { key: 'sync:data:sync', description: 'Ejecutar proceso de sincronización con SIGE' },
  { key: 'sync:reports:read', description: 'Ver reportes de sincronización e inconsistencias' },
  { key: 'sync:documents:read', description: 'Ver documentos ministeriales generados' },
  { key: 'sync:documents:upload', description: 'Subir y enviar documentos al Mineduc' },
  // SCHEDULE
  { key: 'schedule:timetables:read', description: 'Ver horarios generados' },
  { key: 'schedule:timetables:write', description: 'Crear y editar horarios' },
  { key: 'schedule:timetables:approve', description: 'Aprobar y publicar horarios oficiales' },
  { key: 'schedule:availability:read', description: 'Ver disponibilidad horaria de docentes' },
  { key: 'schedule:availability:write', description: 'Registrar o modificar disponibilidad' },
  { key: 'schedule:own-timetable:read', description: 'Ver únicamente el propio horario' },
  // CLASSROOM
  { key: 'classroom:grades:read', description: 'Ver calificaciones' },
  { key: 'classroom:grades:write', description: 'Registrar y modificar calificaciones' },
  { key: 'classroom:attendance:read', description: 'Ver registros de asistencia' },
  { key: 'classroom:attendance:write', description: 'Registrar asistencia' },
  { key: 'classroom:lessons:read', description: 'Ver planificaciones de clases' },
  { key: 'classroom:lessons:write', description: 'Crear y editar planificaciones' },
  { key: 'classroom:materials:read', description: 'Ver material didáctico' },
  { key: 'classroom:materials:write', description: 'Subir y gestionar material didáctico' },
  { key: 'classroom:gradebook:read', description: 'Ver libro de clases completo del curso' },
  { key: 'classroom:gradebook:write', description: 'Editar libro de clases (cierre, observaciones)' },
  { key: 'classroom:reports:read', description: 'Ver informes de rendimiento y asistencia' },
  { key: 'classroom:reports:write', description: 'Generar y publicar informes' },
  { key: 'classroom:parent-meetings:read', description: 'Ver reuniones de apoderados' },
  { key: 'classroom:parent-meetings:write', description: 'Crear y gestionar reuniones de apoderados' },
  { key: 'classroom:course-manifest:read', description: 'Ver manifiesto completo del curso' },
  { key: 'classroom:own-student-grades:read', description: 'Ver calificaciones del propio hijo' },
  { key: 'classroom:own-student-attendance:read', description: 'Ver asistencia del propio hijo' },
  { key: 'classroom:own-student-observations:read', description: 'Ver observaciones del hijo con flag de visibilidad apoderado' },
  { key: 'classroom:own-meetings:read', description: 'Ver reuniones de apoderado del propio hijo' },
  // INTEGRA
  { key: 'integra:pie-profiles:read', description: 'Ver perfiles PIE de estudiantes' },
  { key: 'integra:pie-profiles:write', description: 'Crear y editar perfiles PIE' },
  { key: 'integra:paci-plans:read', description: 'Ver planes PACI' },
  { key: 'integra:paci-plans:write', description: 'Crear y editar planes PACI' },
  { key: 'integra:paci-plans:approve', description: 'Aprobar planes PACI' },
  { key: 'integra:pie-team:read', description: 'Ver miembros y estructura del equipo PIE' },
  { key: 'integra:pie-team:write', description: 'Gestionar miembros del equipo PIE' },
  { key: 'integra:pie-meetings:read', description: 'Ver reuniones del equipo PIE' },
  { key: 'integra:pie-meetings:write', description: 'Registrar y gestionar reuniones PIE' },
  { key: 'integra:pie-annual-plan:read', description: 'Ver Plan Anual PIE' },
  { key: 'integra:pie-annual-plan:approve', description: 'Aprobar Plan Anual PIE' },
  { key: 'integra:classroom-sessions:read', description: 'Ver registros de sesiones de aula de recursos' },
  { key: 'integra:classroom-sessions:write', description: 'Registrar sesiones de aula de recursos' },
  { key: 'integra:adaptations:read', description: 'Ver adaptaciones curriculares' },
  { key: 'integra:adaptations:write', description: 'Crear y editar adaptaciones curriculares' },
  { key: 'integra:reports:read', description: 'Ver reportes PIE' },
  // AUTH
  { key: 'auth:users:read', description: 'Ver listado de usuarios del tenant' },
  { key: 'auth:users:write', description: 'Crear e invitar usuarios' },
  { key: 'auth:users:delete', description: 'Desactivar / eliminar usuarios' },
  { key: 'auth:roles:read', description: 'Ver roles del tenant' },
  { key: 'auth:roles:write', description: 'Crear y editar roles personalizados' },
  { key: 'auth:roles:delete', description: 'Eliminar roles personalizados' },
  { key: 'auth:permissions:read', description: 'Ver catálogo de permisos disponibles' },
];

// ─────────────────────────────────────────────────────────────
// System roles and their permission keys
// SUPER_ADMIN and ADMIN_ESTABLECIMIENTO have NO rows here —
// the PermissionsGuard handles them via short-circuit.
// ─────────────────────────────────────────────────────────────
const SYSTEM_ROLES: {
  code: string;
  name: string;
  description: string;
  permissions: string[];
}[] = [
  {
    code: 'SUPER_ADMIN',
    name: 'Super Administrador',
    description: 'Acceso total a todos los tenants. Manejado por cortocircuito en el guard.',
    permissions: [],
  },
  {
    code: 'ADMIN_ESTABLECIMIENTO',
    name: 'Administrador de Establecimiento',
    description: 'Acceso total dentro de su tenant. Manejado por cortocircuito en el guard.',
    permissions: [],
  },
  {
    code: 'ADMIN_RRHH',
    name: 'Administrador RRHH',
    description: 'Gestión completa de Collabs (RRHH).',
    permissions: [
      'collabs:employees:read', 'collabs:employees:write', 'collabs:employees:delete',
      'collabs:contracts:read', 'collabs:contracts:write',
      'collabs:payroll:read', 'collabs:payroll:write',
      'collabs:absences:read', 'collabs:absences:write',
      'collabs:documents:read', 'collabs:documents:write',
      'collabs:performance:read', 'collabs:performance:write',
      'auth:users:read',
    ],
  },
  {
    code: 'ADMIN_SYNC',
    name: 'Administrador Sync',
    description: 'Operación y monitoreo de sincronización con Mineduc / SIGE.',
    permissions: [
      'sync:data:read', 'sync:data:sync',
      'sync:reports:read',
      'sync:documents:read', 'sync:documents:upload',
    ],
  },
  {
    code: 'DIRECTOR_SOSTENEDOR',
    name: 'Director / Sostenedor',
    description: 'Lectura ejecutiva en todas las apps del ecosistema.',
    permissions: [
      'collabs:employees:read', 'collabs:contracts:read', 'collabs:payroll:read',
      'collabs:absences:read', 'collabs:documents:read', 'collabs:performance:read',
      'sync:data:read', 'sync:reports:read',
      'schedule:timetables:read', 'schedule:availability:read',
      'classroom:grades:read', 'classroom:attendance:read', 'classroom:lessons:read',
      'classroom:materials:read', 'classroom:gradebook:read', 'classroom:reports:read',
      'classroom:parent-meetings:read', 'classroom:course-manifest:read',
      'integra:pie-profiles:read', 'integra:paci-plans:read', 'integra:pie-team:read',
      'integra:pie-meetings:read', 'integra:pie-annual-plan:read',
      'integra:classroom-sessions:read', 'integra:adaptations:read', 'integra:reports:read',
      'auth:users:read', 'auth:roles:read', 'auth:permissions:read',
    ],
  },
  {
    code: 'DOCENTE',
    name: 'Docente',
    description: 'Gestión de su propio libro de clases y lectura de su horario.',
    permissions: [
      'classroom:grades:read', 'classroom:grades:write',
      'classroom:attendance:read', 'classroom:attendance:write',
      'classroom:lessons:read', 'classroom:lessons:write',
      'classroom:materials:read', 'classroom:materials:write',
      'classroom:reports:read',
      'schedule:own-timetable:read',
    ],
  },
  {
    code: 'PROFESOR_JEFE',
    name: 'Profesor Jefe',
    description: 'Docente con jefatura de curso: acceso al libro de clases completo, reuniones y manifiesto.',
    // Explicit rows — no inheritance from DOCENTE in the guard
    permissions: [
      'classroom:grades:read', 'classroom:grades:write',
      'classroom:attendance:read', 'classroom:attendance:write',
      'classroom:lessons:read', 'classroom:lessons:write',
      'classroom:materials:read', 'classroom:materials:write',
      'classroom:reports:read',
      'schedule:own-timetable:read',
      'classroom:gradebook:read', 'classroom:gradebook:write',
      'classroom:parent-meetings:read', 'classroom:parent-meetings:write',
      'classroom:course-manifest:read',
    ],
  },
  {
    code: 'UTP',
    name: 'Jefe UTP',
    description: 'Supervisión académica y aprobación de horarios.',
    permissions: [
      'classroom:grades:read', 'classroom:attendance:read', 'classroom:lessons:read',
      'classroom:materials:read', 'classroom:gradebook:read',
      'classroom:reports:read', 'classroom:reports:write',
      'schedule:timetables:read', 'schedule:timetables:approve',
    ],
  },
  {
    code: 'COORDINADOR_PIE',
    name: 'Coordinador PIE',
    description: 'Gestión completa del Programa de Integración Escolar, incluyendo aprobación.',
    permissions: [
      'integra:pie-profiles:read', 'integra:pie-profiles:write',
      'integra:paci-plans:read', 'integra:paci-plans:write', 'integra:paci-plans:approve',
      'integra:pie-team:read', 'integra:pie-team:write',
      'integra:pie-meetings:read', 'integra:pie-meetings:write',
      'integra:pie-annual-plan:read', 'integra:pie-annual-plan:approve',
      'integra:classroom-sessions:read', 'integra:classroom-sessions:write',
      'integra:adaptations:read', 'integra:adaptations:write',
      'integra:reports:read',
    ],
  },
  {
    code: 'EDUCADOR_DIFERENCIAL',
    name: 'Educador Diferencial',
    description: 'Escritura de PACI y registro de sesiones. Sin aprobación ni gestión de equipo.',
    permissions: [
      'integra:pie-profiles:read',
      'integra:paci-plans:read', 'integra:paci-plans:write',
      'integra:pie-meetings:read', 'integra:pie-meetings:write',
      'integra:classroom-sessions:read', 'integra:classroom-sessions:write',
      'integra:adaptations:read', 'integra:adaptations:write',
      'integra:reports:read',
    ],
  },
  {
    code: 'PROFESIONAL_PIE',
    name: 'Profesional PIE',
    description: 'TRANSITORIO — reemplazar por rol específico al definir permisos detallados. Lectura mínima PIE.',
    permissions: [
      'integra:pie-profiles:read',
      'integra:paci-plans:read',
      'integra:pie-meetings:read',
      'integra:reports:read',
    ],
  },
  {
    code: 'APODERADO',
    name: 'Apoderado',
    description: 'Solo lectura de datos de sus propios estudiantes en ClassRoom.',
    permissions: [
      'classroom:own-student-grades:read',
      'classroom:own-student-attendance:read',
      'classroom:own-student-observations:read',
      'classroom:own-meetings:read',
    ],
  },
  {
    code: 'EMPLEADO',
    name: 'Empleado',
    description: 'Solo lectura y carga de documentos de su propia carpeta en Collabs.',
    permissions: [
      'collabs:own-folder:read',
      'collabs:own-documents:write',
    ],
  },
];

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    @InjectRepository(Permission) private readonly permRepo: Repository<Permission>,
    @InjectRepository(Role) private readonly roleRepo: Repository<Role>,
    @InjectRepository(RolePermission) private readonly rpRepo: Repository<RolePermission>,
  ) {}

  async onModuleInit() {
    await this.createSchema();
    await this.syncSchema();
    await this.seedPermissions();
    await this.seedRoles();
  }

  private async createSchema() {
    await this.dataSource.query('CREATE SCHEMA IF NOT EXISTS auth');
    this.logger.log('Schema auth ready');
  }

  private async syncSchema() {
    await this.dataSource.synchronize();
    this.logger.log('Schema synchronized');
  }

  private async seedPermissions() {
    for (const p of PERMISSIONS) {
      const existing = await this.permRepo.findOne({ where: { key: p.key } });
      if (!existing) {
        await this.permRepo.save(this.permRepo.create(p));
      }
    }
    this.logger.log(`Permissions seeded: ${PERMISSIONS.length}`);
  }

  private async seedRoles() {
    const allPermissions = await this.permRepo.find();
    const permMap = new Map(allPermissions.map((p) => [p.key, p]));

    for (const rd of SYSTEM_ROLES) {
      let role = await this.roleRepo.findOne({ where: { code: rd.code, isSystem: true } });
      if (!role) {
        role = await this.roleRepo.save(
          this.roleRepo.create({
            code: rd.code,
            name: rd.name,
            description: rd.description,
            isSystem: true,
            tenantId: undefined,
          }),
        );
        this.logger.log(`Role created: ${rd.code}`);
      }

      for (const permKey of rd.permissions) {
        const perm = permMap.get(permKey);
        if (!perm) {
          this.logger.warn(`Permission not found in catalog: ${permKey}`);
          continue;
        }
        const existing = await this.rpRepo.findOne({
          where: { roleId: role.id, permissionId: perm.id },
        });
        if (!existing) {
          await this.rpRepo.save(this.rpRepo.create({ roleId: role.id, permissionId: perm.id }));
        }
      }
    }
    this.logger.log(`System roles seeded: ${SYSTEM_ROLES.length}`);
  }
}
