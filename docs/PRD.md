# PRD — gofundme-sys

**Nombre del producto:** gofundme-sys  
**Tipo de producto:** Aplicación web de gestión de campañas de recaudación de fondos  
**Estado del documento:** Borrador para revisión y aprobación — Sprint 1  
**Versión:** 0.2  

## 1. Resumen del producto

gofundme-sys será una aplicación web que permitirá publicar y administrar campañas de recaudación de fondos, consultar iniciativas disponibles y registrar donaciones asociadas a cada campaña. También ofrecerá herramientas para que los creadores hagan seguimiento de sus campañas y para que los administradores supervisen usuarios y contenido.

El producto toma como referencia el funcionamiento general de las plataformas de crowdfunding, pero tendrá identidad, diseño e implementación propios. Su primera versión se centrará en los flujos esenciales y en demostrar el funcionamiento integrado de la aplicación y su base de datos.

## 2. Problema y oportunidad

Las personas que necesitan apoyo económico para una causa, proyecto o situación pueden tener dificultades para presentar su iniciativa, compartir información clara y llevar un control centralizado de los aportes recibidos. Del lado de los posibles donantes, puede resultar difícil encontrar la información de una campaña y entender cuánto ha recaudado.

El sistema busca reunir estas actividades en un solo espacio: publicación de campañas, consulta de información, registro de aportes y seguimiento de resultados. La plataforma también necesita herramientas administrativas para mantener organizada la información y atender posibles inconvenientes.

## 3. Objetivos del producto

- Permitir que una persona cree una cuenta y acceda de forma segura.
- Facilitar la creación y administración de campañas.
- Mostrar información comprensible sobre cada campaña y su progreso.
- Asociar los aportes registrados con la campaña correspondiente.
- Permitir que los creadores consulten el progreso de sus campañas.
- Proporcionar a los administradores herramientas básicas de supervisión.
- Mantener los datos consistentes entre la aplicación y PostgreSQL.

## 4. Usuarios objetivo y necesidades

### 4.1 Creador de campañas

Persona u organización que desea presentar una causa o iniciativa y solicitar apoyo.

**Necesidades:** registrarse, publicar una campaña, explicar su objetivo, establecer una meta, consultar el monto recaudado y revisar los aportes asociados.

### 4.2 Donante

Persona que desea conocer campañas y contribuir con una iniciativa.

**Necesidades:** explorar campañas, leer sus detalles, conocer su progreso y registrar un aporte mediante un flujo claro y confiable.

### 4.3 Administrador

Persona autorizada para supervisar el uso de la plataforma.

**Necesidades:** consultar usuarios y campañas, revisar contenido, cambiar estados cuando corresponda y dar seguimiento a la actividad.

## 5. Alcance

### 5.1 Alcance previsto para el MVP

- Registro, inicio y cierre de sesión.
- Gestión básica del perfil.
- Listado y consulta de campañas.
- Creación y edición de campañas por parte de su creador.
- Definición de una meta y visualización del progreso.
- Registro de donaciones o aportes vinculados a una campaña.
- Historial o resumen de aportes por campaña y para el creador.
- Panel administrativo básico para consultar y moderar campañas y usuarios.
- Persistencia de la información en PostgreSQL.

### 5.2 Fuera del alcance inicial

- Aplicación móvil nativa.
- Conversión de divisas y pagos internacionales.
- Suscripciones o donaciones recurrentes.
- Recomendaciones personalizadas mediante inteligencia artificial.
- Verificación automatizada de identidad o de organizaciones.
- Integración con múltiples proveedores de pago.
- Funciones avanzadas de impuestos, recibos fiscales o desembolsos bancarios.

**Nota sobre pagos:** el alcance inicial debe aclarar si las donaciones serán registros de prueba o transacciones reales. Hasta que se seleccione y configure un proveedor de pagos y se definan los controles necesarios, el desarrollo debe utilizar datos simulados o un entorno de pruebas. La aplicación no debe almacenar datos completos de tarjetas ni presentar un aporte como pago real confirmado sin una confirmación válida del flujo de pago.

## 6. Requisitos funcionales

| ID | Requisito | Criterio de aceptación inicial |
|---|---|---|
| RF-01 | Registro de usuarios | Una persona puede crear una cuenta con los campos requeridos y recibe un resultado claro si los datos no son válidos. |
| RF-02 | Inicio y cierre de sesión | Un usuario registrado puede iniciar sesión y cerrar su sesión. |
| RF-03 | Control de roles | El sistema distingue como mínimo entre creador/donante y administrador, y protege las operaciones según el rol. |
| RF-04 | Gestión del perfil | El usuario puede consultar y actualizar los datos de perfil permitidos. |
| RF-05 | Crear campaña | Un usuario autorizado puede crear una campaña con título, descripción, meta y los demás campos definidos por el sistema. |
| RF-06 | Editar campaña | El creador puede modificar sus propias campañas conforme a las reglas de estado; no puede modificar campañas de otras personas. |
| RF-07 | Consultar campañas | Los visitantes o usuarios pueden ver el listado de campañas publicadas y abrir su detalle. |
| RF-08 | Mostrar progreso | El detalle de una campaña muestra su meta y el total de aportes confirmados o registrados según el modo de operación. |
| RF-09 | Registrar donación | El sistema permite registrar un aporte asociado a una campaña mediante el flujo de prueba o de pago que se haya configurado. |
| RF-10 | Consultar aportes | El creador puede consultar el resumen de aportes de sus campañas, respetando la privacidad de los donantes. |
| RF-11 | Administrar campañas | El administrador puede revisar campañas y realizar las acciones de moderación autorizadas. |
| RF-12 | Administrar usuarios | El administrador puede consultar cuentas y aplicar las acciones de gestión definidas para el MVP. |

## 7. Requisitos no funcionales

- **Seguridad:** las contraseñas deben tratarse mediante mecanismos de hash seguros; las rutas y operaciones privadas deben verificar autenticación y autorización en el servidor.
- **Privacidad:** solo se mostrarán públicamente los datos necesarios para presentar una campaña. La información personal de los donantes debe limitarse según las reglas de privacidad del producto.
- **Integridad:** las donaciones deben estar asociadas a una campaña válida y sus estados deben distinguir claramente entre pendientes, confirmadas, fallidas o de prueba, según el flujo implementado.
- **Validación:** los datos deben validarse tanto en la interfaz como en el servidor.
- **Usabilidad:** la interfaz debe presentar formularios comprensibles, mensajes de error claros y navegación consistente.
- **Mantenibilidad:** el código debe organizarse por funcionalidades o según la arquitectura ya establecida en el repositorio.
- **Disponibilidad local:** durante el desarrollo, la aplicación y PostgreSQL deben poder iniciarse siguiendo las instrucciones del proyecto y Docker Compose.
- **Configuración:** las credenciales y claves deben gestionarse mediante variables de entorno, nunca mediante valores secretos escritos directamente en el código.

## 8. Flujos principales

### 8.1 Creación de una campaña

1. El usuario se registra o inicia sesión.
2. Selecciona la opción para crear una campaña.
3. Completa la información solicitada y establece una meta.
4. El sistema valida los datos.
5. La campaña se guarda con el estado inicial definido por el producto (por ejemplo, borrador o pendiente de revisión).
6. Cuando corresponda, la campaña se publica y aparece en el listado.

### 8.2 Consulta y aporte a una campaña

1. El visitante abre el listado de campañas.
2. Selecciona una campaña y consulta su descripción, meta y progreso.
3. Selecciona la opción para aportar.
4. El sistema solicita los datos permitidos para el flujo de aporte.
5. El aporte se registra como prueba o se procesa mediante el proveedor seleccionado.
6. El progreso se actualiza únicamente de acuerdo con el estado válido del aporte.

### 8.3 Supervisión administrativa

1. El administrador inicia sesión con una cuenta autorizada.
2. Accede al panel administrativo.
3. Consulta campañas y usuarios.
4. Revisa los elementos que requieren atención.
5. Ejecuta únicamente las acciones permitidas y el sistema registra el cambio correspondiente.

## 9. Modelo de datos inicial

El modelo lógico inicial se define para PostgreSQL y organiza la información del producto en cinco tablas principales: **User**, **Campaign**, **Donation**, **Category** y **CampaignCategory**. Estas tablas permiten gestionar usuarios, campañas, donaciones y clasificaciones mediante una relación muchos a muchos (M:N). **AuditLog** se mantiene como entidad opcional para registrar operaciones administrativas si el alcance del MVP lo requiere.

> **Estado de implementación:** este es el modelo propuesto para diseño y revisión en Sprint 2; todavía no está implementado en las migraciones del proyecto. En el repositorio actual, `db/migrations/001_init.sql` crea únicamente la tabla de ejemplo `tasks`, y `src/tasks/` corresponde a la funcionalidad demostrativa de la plantilla. La implementación del modelo de crowdfunding debe realizarse posteriormente mediante nuevas migraciones, sin editar una migración que ya se haya aplicado.

### 9.1 Entidad User

Representa a las personas registradas. Una misma cuenta puede crear campañas y/o realizar donaciones. El rol administrativo se controla mediante el atributo `role`.

| Campo | Tipo PostgreSQL propuesto | Restricciones y finalidad |
|---|---|---|
| `id` | `BIGINT GENERATED ALWAYS AS IDENTITY` | PK; identificador único. |
| `full_name` | `VARCHAR(120)` | NOT NULL; nombre visible. |
| `email` | `VARCHAR(255)` | NOT NULL, UNIQUE; almacenar normalizado a minúsculas. |
| `password_hash` | `TEXT` | NOT NULL; hash seguro, nunca contraseña en texto plano. |
| `role` | `VARCHAR(20)` | NOT NULL; valores iniciales `user` o `admin`. |
| `status` | `VARCHAR(20)` | NOT NULL; valores propuestos `active` o `suspended`. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, DEFAULT `now()`. |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, DEFAULT `now()`. |

### 9.2 Entidad Campaign

Representa una campaña publicada o en preparación y pertenece a un usuario creador.

| Campo | Tipo PostgreSQL propuesto | Restricciones y finalidad |
|---|---|---|
| `id` | `BIGINT GENERATED ALWAYS AS IDENTITY` | PK. |
| `creator_id` | `BIGINT` | NOT NULL, FK → `users.id`. |
| `title` | `VARCHAR(160)` | NOT NULL. |
| `description` | `TEXT` | NOT NULL. |
| `goal_amount` | `NUMERIC(12,2)` | NOT NULL, CHECK `> 0`. |
| `currency_code` | `CHAR(3)` | NOT NULL; código de moneda de tres letras. |
| `status` | `VARCHAR(24)` | NOT NULL; valores propuestos `draft`, `pending_review`, `published`, `paused`, `completed` o `rejected`. |
| `cover_image_url` | `TEXT` | Nullable; URL o ruta de la imagen de portada. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, DEFAULT `now()`. |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, DEFAULT `now()`. |
| `published_at` | `TIMESTAMPTZ` | Nullable; fecha en la que se publica. |

El creador solo puede modificar sus propias campañas. Un administrador podrá realizar acciones de moderación autorizadas. La publicación directa o con revisión administrativa queda como decisión pendiente.

### 9.3 Entidad Donation

Representa un aporte asociado a una campaña. El donante registrado puede ser opcional si se aprueba permitir aportes de invitados.

| Campo | Tipo PostgreSQL propuesto | Restricciones y finalidad |
|---|---|---|
| `id` | `BIGINT GENERATED ALWAYS AS IDENTITY` | PK. |
| `campaign_id` | `BIGINT` | NOT NULL, FK → `campaigns.id`. |
| `donor_user_id` | `BIGINT` | Nullable, FK → `users.id`; permite identificar al donante registrado. |
| `donor_name` | `VARCHAR(120)` | Nullable; nombre para aportes de invitados, si se habilitan. |
| `donor_email` | `VARCHAR(255)` | Nullable; dato privado, no público. |
| `amount` | `NUMERIC(12,2)` | NOT NULL, CHECK `> 0`. |
| `currency_code` | `CHAR(3)` | NOT NULL; en el MVP debe coincidir con la moneda de la campaña. |
| `status` | `VARCHAR(20)` | NOT NULL; valores propuestos `pending`, `confirmed`, `failed` o `test`. |
| `payment_reference` | `VARCHAR(255)` | Nullable; referencia del proveedor, nunca datos de tarjeta. |
| `is_anonymous` | `BOOLEAN` | NOT NULL, DEFAULT `false`; controla la visibilidad pública del nombre. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, DEFAULT `now()`. |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, DEFAULT `now()`. |

Las donaciones pendientes o fallidas no deben incrementar el total recaudado. Los aportes de prueba deben distinguirse claramente de los fondos reales. Mientras no exista un proveedor de pagos aprobado y configurado, el MVP utilizará registros simulados o un entorno de pruebas; no se almacenarán números completos de tarjetas ni códigos de seguridad.

### 9.4 Entidad opcional AuditLog

Se propone para registrar acciones relevantes de administración y facilitar la trazabilidad. Su inclusión en el MVP requiere aprobación.

| Campo | Tipo PostgreSQL propuesto | Restricciones y finalidad |
|---|---|---|
| `id` | `BIGINT GENERATED ALWAYS AS IDENTITY` | PK. |
| `actor_user_id` | `BIGINT` | FK → `users.id`; usuario que realizó la acción. |
| `action` | `VARCHAR(80)` | NOT NULL; nombre de la acción. |
| `entity_type` | `VARCHAR(40)` | NOT NULL; entidad afectada. |
| `entity_id` | `BIGINT` | Nullable; identificador del registro afectado. |
| `details` | `JSONB` | Nullable; metadatos no sensibles. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, DEFAULT `now()`. |

No se deben registrar contraseñas, tokens, datos completos de tarjetas ni otros secretos en `details`.

### 9.5 Entidad Category

Representa las categorías disponibles para clasificar las campañas de recaudación.

| Campo | Tipo PostgreSQL propuesto | Restricciones y finalidad |
|---|---|---|
| `id` | `BIGINT GENERATED ALWAYS AS IDENTITY` | PK; identificador único. |
| `name` | `VARCHAR(80)` | NOT NULL, UNIQUE; nombre de la categoría. |
| `slug` | `VARCHAR(100)` | NOT NULL, UNIQUE; identificador legible para URLs. |
| `description` | `TEXT` | Nullable; descripción de la categoría. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, DEFAULT `now()`. |

### 9.6 Entidad CampaignCategory

Relaciona las campañas con las categorías disponibles. Permite que una campaña pertenezca a varias categorías y que una categoría esté asociada a varias campañas.

| Campo | Tipo PostgreSQL propuesto | Restricciones y finalidad |
|---|---|---|
| `campaign_id` | `BIGINT` | NOT NULL, PK compuesta, FK → `campaigns.id`. |
| `category_id` | `BIGINT` | NOT NULL, PK compuesta, FK → `categories.id`. |

La clave primaria compuesta será `PRIMARY KEY (campaign_id, category_id)`. Esta restricción evita que una misma categoría se asigne más de una vez a una campaña.

### 9.7 Relaciones y cardinalidades

- **User 1:N Campaign:** un usuario puede crear varias campañas; cada campaña pertenece a un solo creador.
- **User 1:N Donation:** un usuario registrado puede realizar varias donaciones; una donación puede no tener `donor_user_id` si se habilitan aportes de invitados.
- **Campaign 1:N Donation:** una campaña puede recibir muchas donaciones; cada donación pertenece a una sola campaña.
- **User 1:N AuditLog:** un usuario autorizado puede originar varios registros de auditoría; cada registro corresponde a un actor.
- **Campaign 1:N CampaignCategory:** una campaña puede tener varias asociaciones con categorías.
- **Category 1:N CampaignCategory:** una categoría puede estar asociada a varias campañas.
- **Campaign M:N Category:** una campaña puede pertenecer a varias categorías y una categoría puede clasificar varias campañas. Esta relación se implementa mediante la tabla intermedia `campaign_categories`.

### 9.8 Diagrama entidad-relación

```mermaid
erDiagram
    USERS ||--o{ CAMPAIGNS : creates
    USERS o|--o{ DONATIONS : makes
    CAMPAIGNS ||--o{ DONATIONS : receives
    CAMPAIGNS ||--o{ CAMPAIGN_CATEGORIES : has
    CATEGORIES ||--o{ CAMPAIGN_CATEGORIES : classifies
    USERS ||--o{ AUDIT_LOGS : performs

    USERS {
        bigint id PK
        varchar full_name
        varchar email UK
        text password_hash
        varchar role
        varchar status
        timestamptz created_at
        timestamptz updated_at
    }

    CAMPAIGNS {
        bigint id PK
        bigint creator_id FK
        varchar title
        text description
        numeric goal_amount
        char currency_code
        varchar status
        text cover_image_url
        timestamptz created_at
        timestamptz updated_at
        timestamptz published_at
    }

    DONATIONS {
        bigint id PK
        bigint campaign_id FK
        bigint donor_user_id FK
        varchar donor_name
        varchar donor_email
        numeric amount
        char currency_code
        varchar status
        varchar payment_reference
        boolean is_anonymous
        timestamptz created_at
        timestamptz updated_at
    }

    CATEGORIES {
        bigint id PK
        varchar name UK
        varchar slug UK
        text description
        timestamptz created_at
    }

    CAMPAIGN_CATEGORIES {
        bigint campaign_id PK, FK
        bigint category_id PK, FK
    }

    AUDIT_LOGS {
        bigint id PK
        bigint actor_user_id FK
        varchar action
        varchar entity_type
        bigint entity_id
        jsonb details
        timestamptz created_at
    }
```

### 9.9 Reglas de integridad iniciales

1. `users.email` debe ser único y normalizado.
2. `campaigns.creator_id` debe referenciar un usuario existente.
3. `campaigns.goal_amount` debe ser mayor que cero.
4. `donations.campaign_id` debe referenciar una campaña existente.
5. `donations.amount` debe ser mayor que cero.
6. `donations.donor_user_id` puede ser NULL únicamente si se aprueban aportes de invitados.
7. La moneda de la donación debe coincidir con la moneda de la campaña en la primera versión.
8. El total recaudado se calcula en el servidor a partir de las donaciones contabilizables; no se acepta como confiable una cifra enviada por el navegador.
9. Las donaciones `pending` y `failed` no se contabilizan como recaudación confirmada.
10. Las operaciones administrativas deben validar permisos en el servidor.
11. No se almacenan datos completos de tarjetas ni códigos de seguridad.
12. `categories.name` debe ser único.
13. `categories.slug` debe ser único.
14. `campaign_categories.campaign_id` debe referenciar una campaña existente.
15. `campaign_categories.category_id` debe referenciar una categoría existente.
16. La combinación de `campaign_id` y `category_id` debe ser única mediante una clave primaria compuesta.

### 9.10 Índices recomendados

- Índice único sobre `users.email`.
- Índice sobre `campaigns.creator_id`.
- Índice compuesto sobre `campaigns.status` y `campaigns.created_at` para listados.
- Índice compuesto sobre `donations.campaign_id` y `donations.status` para consultar los aportes contabilizables.
- Índice sobre `donations.donor_user_id` para consultar el historial de un donante.

## 10. Organización propuesta según la arquitectura del repositorio

El repositorio documenta una arquitectura orientada a funcionalidades (*screaming architecture*) en `docs/arquitectura.md`. La implementación futura debe seguir esa convención y no crear carpetas organizadas por capas técnicas.

| Funcionalidad | Responsabilidad | Ubicación propuesta |
|---|---|---|
| Usuarios | Registro, autenticación, perfiles y roles | `src/users/` |
| Campañas | Creación, edición, listado, detalle y estados | `src/campaigns/` |
| Donaciones | Registro de aportes, estados e historial | `src/donations/` |
| Administración | Moderación y supervisión, si se mantiene como funcionalidad independiente | `src/admin/` |
| Elementos compartidos | Configuración, conexión a DB, logger y utilidades compartidas | `src/shared/` |
| Arranque de la aplicación | Montaje de rutas y servidor | `src/app/` |

Cada funcionalidad nueva debe organizarse siguiendo los patrones del proyecto (`*.model.ts`, `*.repository.ts`, `*.routes.ts`, `*.api.ts`, `*.view.ts`, según aplique). Las migraciones de PostgreSQL deben ubicarse en `db/migrations/` y añadirse como nuevos archivos numerados; no se debe editar una migración que ya se haya aplicado.

**Estado actual del repositorio:** `src/tasks/` y `db/migrations/001_init.sql` todavía contienen la funcionalidad de ejemplo de la plantilla. Este Sprint define el modelo conceptual del producto; no afirma que las funcionalidades de usuarios, campañas y donaciones ya estén implementadas.

## 11. Indicadores iniciales de éxito

- Un usuario puede completar el registro y acceder a su cuenta.
- Un creador puede crear una campaña y consultarla posteriormente.
- Una campaña publicada aparece en el listado y muestra su información.
- Un aporte de prueba puede asociarse correctamente a una campaña.
- El progreso de la campaña coincide con los aportes válidos según las reglas definidas.
- Un administrador puede acceder a las herramientas de supervisión sin conceder esos permisos a usuarios normales.
- Las comprobaciones y pruebas disponibles del proyecto se ejecutan sin errores conocidos.

## 12. Suposiciones y decisiones pendientes

Antes de cerrar el PRD y desarrollar funcionalidades relacionadas, el equipo debe confirmar:

1. Si las campañas se publican inmediatamente o requieren aprobación administrativa.
2. Si los aportes del MVP serán simulados o se integrará un proveedor de pagos en modo de pruebas.
3. Si los donantes podrán aportar sin crear una cuenta.
4. Qué datos de los donantes serán visibles para el creador y para el público.
5. Qué categorías, estados y campos serán obligatorios para una campaña.
6. Qué framework y estructura concreta utiliza actualmente el repositorio.
7. Qué acciones administrativas estarán disponibles en la primera versión.

Estas decisiones deben documentarse antes de considerarlas requisitos definitivos.

## 13. Prioridad sugerida para el MVP

1. Configuración del proyecto y conexión con PostgreSQL.
2. Registro, inicio de sesión y roles.
3. Creación y consulta de campañas.
4. Registro de aportes de prueba y actualización del progreso.
5. Panel del creador.
6. Panel administrativo básico.
7. Pruebas, validaciones y documentación.


## 14. Historial de versiones

| Versión | Sprint | Cambios |
|---|---|---|
| 0.1 | Sprint 0 | Resumen, problema, objetivos, usuarios, alcance, requisitos y datos principales conceptuales. |
| 0.2 | Sprint 1 | Modelo de datos inicial detallado, tipos PostgreSQL propuestos, claves, cardinalidades, reglas de integridad, índices y decisiones pendientes de aprobación. |
| 0.3 | Sprint 2 | Se agregan las entidades Category y CampaignCategory para representar la relación M:N entre campañas y categorías; se actualizan relaciones, diagrama ER y reglas de integridad. |

