# 🌐 nexo_frontend: Aplicación Web de la Biblioteca

Este directorio contiene la aplicación cliente (Frontend) del proyecto, desarrollada como una **Single Page Application (SPA)** reactiva y moderna.

## 🚀 1. Stack Tecnológico

| Componente | Tecnología | Propósito |
| :--- | :--- | :--- |
| **Framework** | React + TypeScript | Construcción de la interfaz de usuario con tipado estricto. |
| **Bundler** | Vite | Herramienta de construcción rápida para desarrollo y producción. |
| **Estilos** | Tailwind CSS | Framework CSS utilitario y totalmente responsivo. |
| **Rutas** | `react-router-dom` | Manejo de la navegación entre páginas (`/login`, `/registro`, `/inicio`). |
| **Llamadas API**| Axios (Configurado) | Cliente HTTP para comunicarse con `nexo_backend`. |

## 🛠️ 2. Configuración y Ejecución

Para poner en marcha la interfaz de usuario, sigue la guía de instalación detallada:

👉 **[Guía de Instalación y Configuración de Frontend (INSTALL.md)](./INSTALL.md)**

## 🧠 3. Estructura y Componentes Clave

El frontend está estructurado en módulos claros para facilitar la localización y el mantenimiento:

| Directorio | Propósito | Archivos Clave |
| :--- | :--- | :--- |
| `src/pages/` | Define las vistas principales de la aplicación. | `Inicio.tsx`, `Login.tsx`, `Registro.tsx` |
| `src/components/` | Componentes reusables de la UI y lógica específica. | `LoginForm.tsx`, `Sidebar.tsx`, `LibrosTable.tsx`, `UsuariosTable.tsx` |
| `src/api/` | Lógica de comunicación con el Backend. | `api.ts` (Configuración de Axios e interceptores). |
| `src/assets/` | Archivos estáticos como imágenes o fuentes. | - |

## 🔑 4. Funcionalidades Implementadas

La aplicación se centra en la gestión y el flujo de autenticación:

* **Autenticación:** Flujo completo de **Registro** y **Login**, manejando tokens JWT.
* **Rutas Privadas:** Protección de la ruta `/inicio` (solo accesible si el usuario está autenticado).
* **Dashboard (`/inicio`):** Permite navegar entre la **Bandeja de Libros** y la **Bandeja de Usuarios**
* **Gestión de Libros:** Muestra la lista de libros y permite el acceso a las funciones **CRUD** (Crear, Leer, Actualizar, Eliminar) a través de `LibrosTable.tsx`.
