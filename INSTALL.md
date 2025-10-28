# ⚙️ Guía de Instalación y Configuración del Frontend

Sigue estos pasos para configurar y ejecutar la aplicación cliente (`nexo_frontend`).

## 1. Requisitos Previos (Software Esencial)

Asegúrate de tener las siguientes herramientas instaladas.

### 1.1. Node.js y npm

* **¿Qué es?** El entorno de ejecución de JavaScript y su gestor de paquetes.
* **Instalar:**
    * Descarga la versión LTS desde [Node.js Official Website](https://nodejs.org/).
    * Verifica la instalación: `node -v` y `npm -v`.

### 1.2. Servidor Backend Activo

* **Acción Requerida:** El Frontend se comunica con el Backend. Debes tener el servicio `nexo_backend` instalado y ejecutándose en **`http://localhost:3000`** antes de iniciar el Frontend.

## 2. Configuración del Entorno

### Paso 2.1: Instalar Dependencias

Navega a la carpeta del Frontend e instala todos los paquetes requeridos (React, Tailwind, `react-router-dom`, etc.):

```bash
cd biblioteca-proy/nexo_frontend
npm install
```
### Paso 2.2: Configurar Variables de Entorno
>**Nota:**Actualmente, el Frontend no requiere un archivo .env porque asume que la API del Backend está en http://localhost:3000. Si cambias el puerto del Backend, necesitarás actualizar la configuración en nexo_frontend/src/api/api.ts.

## 3. Iniciar la Aplicación
Una vez que las dependencias están instaladas y el Backend está corriendo en http://localhost:3000, puedes iniciar el Frontend:
```bash
npm run dev
```
Vite (la herramienta de construcción) iniciará el servidor de desarrollo y te proporcionará una URL, generalmente en el puerto 5173 o 5174 (si el puerto 5173 está ocupado).
```
VITE v... ready in ... ms
➜ Local: http://localhost:5174/
```
Abre esa dirección en tu navegador para ver la aplicación.
>**Importante:** El número de puerto (**5174** en el ejemplo) puede variar (por ejemplo, 5173, 5175, etc.) si el puerto predeterminado ya está ocupado en tu sistema. Abre la dirección "Local" que te muestre la terminal en tu navegador.