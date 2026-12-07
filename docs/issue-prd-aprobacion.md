# Sprint 1 — Solicitud de revisión y aprobación del PRD y modelo de datos

## Contexto

Durante el Sprint 1 se realizó la ingeniería inversa de GoFundMe como referencia funcional y se preparó la recreación de tres pantallas con identidad propia bajo la marca **Impulsa**. Este Issue solicita la revisión y aprobación del PRD actualizado y del modelo de datos inicial antes de utilizarlos como base de los siguientes sprints.

## Documentos y evidencias

- `docs/PRD.md` — versión 0.2: alcance del MVP, requisitos, entidades, atributos, relaciones, reglas de integridad e índices propuestos.
- `docs/ingenieria-inversa.md` — 17 hallazgos con evidencia y análisis de estructura, sistema visual, red, estado y Lighthouse.
- `docs/capturas/` — 21 capturas entregadas de GoFundMe y de las mediciones Lighthouse de Impulsa.
- `clon/index.html`, `clon/campana.html`, `clon/donar.html` — recreación de tres pantallas con HTML, CSS y JavaScript puro y marca Impulsa.
- `clon/README.md` — decisiones de implementación y mejoras de rendimiento.

## Modelo de datos propuesto

- **User:** cuentas, perfil, hash de contraseña, rol y estado.
- **Campaign:** creador, título, descripción, meta, moneda, categoría, estado e imagen.
- **Donation:** campaña, donante opcional, monto, moneda, estado, referencia externa opcional y privacidad del nombre.
- **AuditLog:** entidad opcional para registrar acciones administrativas.

Relaciones principales:

- User 1:N Campaign.
- User 1:N Donation (el donante puede ser opcional si se aprueban aportes de invitados).
- Campaign 1:N Donation.
- User 1:N AuditLog (si se incorpora auditoría).

**Importante:** el modelo está propuesto para aprobación, no implementado todavía. En el repositorio actual, `db/migrations/001_init.sql` y `src/tasks/` siguen siendo el ejemplo de la plantilla. La implementación del dominio de campañas y donaciones requerirá nuevas migraciones y funcionalidades.

## Decisiones que requieren revisión

1. ¿Las campañas se publican directamente o pasan por revisión administrativa?
2. ¿El MVP utilizará aportes simulados o un proveedor de pagos en modo de pruebas?
3. ¿Se permitirán aportes de invitados sin cuenta?
4. ¿Qué información del donante será visible públicamente y para el creador?
5. ¿Qué moneda se utilizará inicialmente?
6. ¿Se incluirá AuditLog en el MVP o se pospondrá?

## Criterios de aceptación

- [ ] Se revisó el alcance del MVP y los requisitos funcionales y no funcionales.
- [ ] Se revisaron las entidades User, Campaign y Donation.
- [ ] Se validaron las claves primarias, foráneas y cardinalidades.
- [ ] Se revisaron las reglas de integridad y privacidad de las donaciones.
- [ ] Se respondieron o asignaron las decisiones pendientes.
- [ ] El docente/equipo deja constancia de aprobación o solicita cambios concretos.
- [ ] Las modificaciones acordadas quedan reflejadas en `docs/PRD.md`.

## Resultado esperado

Aprobación del PRD y del modelo de datos inicial para utilizarlos como base de los siguientes sprints. La aprobación del diseño no implica que se encuentre habilitado el procesamiento de pagos reales.
