
# Arquitectura · Screaming Architecture

Este proyecto utiliza **Screaming Architecture**: la estructura del código debe mostrar claramente de qué trata el producto y cuáles son sus funcionalidades principales.

Gofundme-sys es un sistema de gestión de campañas de recaudación de fondos, donaciones y usuarios.

Cada carpeta de primer nivel dentro de `src/` representa una funcionalidad del negocio o un espacio de infraestructura compartida.

## Estructura del proyecto

```text
src/
├── users/                       # Gestión de usuarios y roles
│   └── user.model.ts            # Tipos y validaciones de usuarios
│
├── campaigns/                   # Gestión de campañas
│   └── campaign.model.ts        # Tipos y estados de campañas
│
├── donations/                   # Gestión de donaciones
│   └── donation.model.ts        # Tipos y estados de donaciones
│
├── tasks/                       # Funcionalidad demostrativa temporal
│   ├── task.model.ts
│   ├── task.repository.ts
│   ├── task.routes.ts
│   ├── task.api.ts
│   └── task.view.ts
│
├── shared/                      # Código técnico reutilizable
│   ├── config.ts
│   ├── db.ts
│   ├── logger.ts
│   ├── http-client.ts
│   ├── operation-log.ts
│   ├── structures/
│   └── algorithms/
│
└── app/                         # Arranque y composición de la aplicación
    ├── server.ts
    ├── create-app.ts
    └── web/
        ├── index.html
        ├── main.ts
        └── styles.css
```

La carpeta `tasks/` se conserva temporalmente porque pertenece a la plantilla inicial y todavía está conectada con la aplicación, las pruebas y la base de datos. Se retirará cuando sea sustituida por las funcionalidades definitivas.

## Funcionalidades del producto

### Users (usuarios)

Ubicación: `src/users/`

Responsabilidades:

- Representar a las personas registradas.
- Definir los roles de usuario y administrador.
- Gestionar los estados de las cuentas.
- Proporcionar los tipos y validaciones relacionados con usuarios.

### Campaigns (campañas)

Ubicación: `src/campaigns/`

Responsabilidades:

- Representar las campañas de recaudación.
- Gestionar sus objetivos económicos y monedas.
- Definir sus estados: borrador, revisión, publicada, pausada, completada o rechazada.
- Identificar al usuario creador de cada campaña.

### Donations (donaciones)

Ubicación: `src/donations/`

Responsabilidades:

- Representar los aportes realizados a las campañas.
- Identificar al donante cuando corresponda.
- Gestionar importes, monedas y estados de las donaciones.
- Controlar la visibilidad anónima de los donantes.

### Shared (compartido)

Ubicación: `src/shared/`

Contiene herramientas reutilizables que no pertenecen exclusivamente a una funcionalidad del negocio, como la conexión a PostgreSQL, configuración, registro de operaciones, estructuras de datos y algoritmos.

### App (aplicación)

Ubicación: `src/app/`

Es el punto de composición y arranque del sistema. Conecta las funcionalidades, monta las rutas y pone en funcionamiento la aplicación web.

## Reglas de arquitectura

| Regla | Descripción |
|---|---|
| Organización por funcionalidades | Cada carpeta de primer nivel representa una funcionalidad del producto. |
| Modelos por funcionalidad | Cada funcionalidad debe contener su propio archivo `*.model.ts`. |
| Sin capas técnicas globales | No crear carpetas globales como `controllers/`, `models/`, `services/` o `repositories/` dentro de `src/`. |
| Independencia de shared | `shared/` no debe importar código de las funcionalidades. |
| Dirección de dependencias | Las funcionalidades no deben importar código de `app/`. |
| Responsabilidad de app | `app/` conecta las funcionalidades y configura el arranque. |
| Base de datos | Las migraciones SQL se mantienen en `db/migrations/`. |

## Organización interna de las funcionalidades

Cuando se implemente completamente una funcionalidad, sus archivos se mantendrán dentro de su propia carpeta.

Ejemplo:

```text
src/campaigns/
├── campaign.model.ts
├── campaign.repository.ts
├── campaign.routes.ts
├── campaign.api.ts
└── campaign.view.ts
```

La estructura puede variar según las necesidades de cada funcionalidad, pero no se deben separar sus archivos en carpetas globales organizadas por capas técnicas.

## Pruebas de arquitectura

El archivo `tests/unit/architecture.test.ts` verifica las reglas principales de organización del proyecto.

Estas pruebas permiten detectar:

- Carpetas globales organizadas por capas técnicas.
- Dependencias incorrectas desde `shared/`.
- Dependencias de las funcionalidades hacia `app/`.
- Funcionalidades que no contienen su propio archivo `*.model.ts`.

La arquitectura debe mantenerse válida durante el desarrollo y en las ejecuciones de integración continua (CI).

## Diagrama general

```mermaid
flowchart TD
    USER[Usuarios del sistema]

    USER --> USERS[users/]
    USER --> CAMPAIGNS[campaigns/]
    USER --> DONATIONS[donations/]

    USERS --> APP[app/]
    CAMPAIGNS --> APP
    DONATIONS --> APP

    APP --> SHARED[shared/]
    APP --> DB[(PostgreSQL)]

    SHARED --> DB
```

La arquitectura permite que cada funcionalidad evolucione de manera organizada, manteniendo separadas sus responsabilidades y facilitando el mantenimiento del sistema.

