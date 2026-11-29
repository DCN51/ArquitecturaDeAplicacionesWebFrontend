# MindHealth Frontend
<img width="1010" height="125" alt="image" src="https://github.com/user-attachments/assets/5d890a9e-b4da-49a7-8182-1ac3e5d49526" />

Aplicación web de MindHealth, una plataforma de bienestar emocional que conecta a pacientes y psicólogos mediante herramientas de seguimiento, actividades, sesiones clínicas y recursos de apoyo. Incluye interfaces de administración para gestionar usuarios, roles, planes y reportes.

> MindHealth ofrece herramientas de acompañamiento y no sustituye la atención de profesionales de salud.

## Funcionalidades

- Registro, inicio de sesión y acceso según el rol del usuario.
- Gestión de usuarios y roles para administradores, y edición del perfil propio.
- Catálogo de planes y contratación, historial y cambio de suscripciones.
- Creación e historial de sesiones clínicas, derivaciones y chat de sesión.
- Registro e historial de diagnósticos, con vistas para diagnósticos pendientes y validados.
- Gestión y seguimiento de actividades asignadas a pacientes.
- Registro y seguimiento de casos de emergencia.
- Reportes de suscriptores por plan y suscripciones próximas a vencer.
- Chat de acompañamiento con Gemini, con reintento y modelo de respaldo ante algunos errores del servicio.

## Corrección de MG

Se corrigió la visualización de las actividades recomendadas para facilitar su consulta y gestión por parte de los usuarios.

## Tecnologías

- Angular 21 y TypeScript
- Angular Material y Angular CDK
- RxJS
- Chart.js y ng2-charts
- API REST externa para usuarios, sesiones, actividades, suscripciones y demás datos de la aplicación
- Gemini para el chat de acompañamiento

## Requisitos

- Node.js y npm compatibles con la versión de Angular del proyecto
- El backend REST disponible. En desarrollo, la URL configurada por defecto es `http://localhost:8080`.
- Una clave de Gemini para usar el chat

## Instalación y ejecución

Instala las dependencias:

```bash
npm ci
```

Configura Gemini creando `src/environments/gemini.ts` a partir de `src/environments/gemini.example.ts` y completando `apiKey` y `model`. Este archivo está excluido de Git.

Inicia el servidor de desarrollo:

```bash
npm start
```

La aplicación se sirve con la configuración de desarrollo, que usa `src/environments/environment.development.ts`.

## Comandos

| Comando | Descripción |
| --- | --- |
| `npm start` | Inicia el servidor de desarrollo de Angular. |
| `npm run build` | Genera la compilación de producción en `dist/`. |
| `npm run watch` | Compila en modo de desarrollo y observa cambios. |
| `npm test` | Ejecuta las pruebas del proyecto. |

## Configuración

- **Backend:** cambia `base` en `src/environments/environment.development.ts` para apuntar a otro backend de desarrollo. Antes de compilar para producción, configura también la URL correspondiente en `src/environments/environment.ts`.
- **Gemini:** `src/environments/gemini.ts` debe exportar `apiKey` y `model`, como muestra el archivo de ejemplo. No subas claves al repositorio. Una clave incluida en una aplicación web puede ser visible para sus usuarios; para producción, es preferible realizar las llamadas desde un backend y restringir la clave.

## Rutas principales

| Ruta | Acceso |
| --- | --- |
| `/` | Página de inicio |
| `/iniciar-sesion`, `/registrarse` | Autenticación |
| `/app` | Panel de usuario autenticado |
| `/perfil` | Usuario autenticado |
| `/planes`, `/diagnosticos`, `/casos-emergencia` | Paciente, psicólogo o administrador |
| `/suscripciones` | Paciente |
| `/sesiones`, `/actividades` | Paciente o psicólogo |
| `/roles`, `/usuarios`, `/reportes` | Administrador |

Las rutas protegidas aplican autenticación y, según el caso, autorización por rol.

## Estructura del código

- `src/app/components/`: pantallas y componentes de la aplicación.
- `src/app/services/`: comunicación con la API REST y Gemini.
- `src/app/models/`: tipos de datos usados por la aplicación.
- `src/app/core/`: guards e interceptores de autenticación, además de utilidades compartidas.
- `src/environments/`: configuración por entorno y ejemplo de configuración de Gemini.
