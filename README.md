https://linamacaicedo.atlassian.net/jira/software/projects/UH/boards/34/backlog?atlOrigin=eyJpIjoiYTdmZWRhN2Y4NDcxNGVjYWJkZTA4MjdhMGEzMzZhNGEiLCJwIjoiaiJ9
https://www.figma.com/design/J5klbFvMOpNHp825gWUcwA
Frontend desplegado (Vercel): https://front-uhome2.vercel.app/
Backend desplegado (Render): https://backuhome.onrender.com
# UHome - Frontend

Plataforma web para consultar propiedades y encontrar opciones de alojamiento cerca del campus universitario.

## Tecnologías

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Zustand
- Leaflet y React Leaflet
- Playwright

## Requisitos

- Node.js
- npm
- Backend de UHome en ejecución o desplegado.

## Instalación

Desde la carpeta frontend:

```bash
npm install
```

## Variables de entorno

Configura el archivo `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Para usar el backend desplegado:

```env
NEXT_PUBLIC_API_URL=https://backuhome.onrender.com
```

El proyecto también incluye `.env.example` como referencia.

No subas `.env.local` a GitHub.

## Ejecución local

```bash
npm run dev
```

Abre:

```text
http://localhost:3000
```

## Compilación

```bash
npm run build
```

## Backend

- Local: `http://localhost:3001`
- Producción: `https://backuhome.onrender.com`

## Despliegue en Vercel

1. Importa el repositorio desde GitHub.
2. Configura `frontend` como Root Directory si aplica según la estructura del repositorio.
3. Agrega `NEXT_PUBLIC_API_URL` con la URL del backend de producción.
4. Despliega el frontend.
5. Actualiza la variable `FRONTEND_URL` del backend en Render con la URL final de Vercel.
6. Verifica autenticación, rutas protegidas y gestión de propiedades en producción.

## Estructura

- `src/app`
- `src/components`
- `src/hooks`
- `src/services`
- `src/store`
- `src/styles`
- `public`
- `e2e`

## Roles de usuario

UHome adapta la navegación y el acceso a las rutas según el rol del usuario autenticado.

### Student

Los estudiantes pueden:

- Consultar propiedades.
- Buscar y filtrar propiedades.
- Ver detalles de propiedades.
- Agregar y quitar favoritos.
- Crear y administrar reseñas.
- Acceder a su perfil.

### Landlord

Los propietarios pueden:

- Consultar sus propias propiedades.
- Crear nuevas propiedades.
- Editar sus propiedades.
- Eliminar sus propiedades.
- Acceder a su perfil.

### Admin

Los administradores pueden acceder a las funcionalidades habilitadas por sus permisos en el backend, incluyendo gestión de propiedades.

Las rutas protegidas validan tanto la sesión como el rol del usuario. Un usuario sin sesión es redirigido al login y un usuario que intenta acceder a una ruta no permitida para su rol es redirigido al feed de propiedades.

## Feed de propiedades (`/properties`)

Ruta protegida que requiere sesión. Muestra las propiedades reales del backend en tarjetas con nombre, tipo, disponibilidad, dirección, calificación promedio de reseñas si existen, descripción, amenidades, precio mensual y distancia al campus.

Cada tarjeta lleva al detalle (`/properties/:id`) y, para los roles permitidos, tiene un botón para agregar o quitar favoritos.

El backend no guarda imágenes de las propiedades, por eso la tarjeta muestra un espacio ilustrativo en lugar de una foto.

### Búsqueda y filtros

El estado de la búsqueda, los filtros y la página se guarda en la URL (`?q=&type=&lifestyle=&maxPrice=&maxDistance=&page=`), así que se puede compartir el enlace y volver atrás sin perder la búsqueda.

| Filtro | Dónde se aplica | Detalle |
| --- | --- | --- |
| Precio máximo | Backend | `GET /properties?maxPrice=` |
| Distancia al campus | Backend | `GET /properties?maxDistance=` (en metros) |
| Tipo de vivienda | Frontend | Opciones de `GET /property-types`; filtra por `propertyTypeId` |
| Estilo de vida | Frontend | Usa `GET /vibe-analysis`: una propiedad cumple el estilo si el indicador correspondiente es ≥ 4 (escala 1-5). Las propiedades sin análisis no aparecen con este filtro activo |
| Búsqueda | Frontend | Busca cada palabra en nombre, descripción, dirección, tipo, amenidades, características y condiciones del contrato, sin distinguir mayúsculas ni tildes |

El backend solo soporta `maxPrice` y `maxDistance`; los demás filtros se aplican sobre la lista que devuelve.

### Paginación

El backend no pagina `GET /properties`, así que la paginación se hace en el frontend: 6 propiedades por página sobre los resultados ya filtrados.

Las propiedades se deduplican por `id` antes de paginar. Al cambiar un filtro se vuelve a la página 1 y, si la página actual deja de ser válida después de aplicar filtros, se corrige automáticamente.

## Gestión de propiedades (`/my-properties`)

Ruta protegida para usuarios con rol `landlord` o `admin`.

Los landlords pueden consultar las propiedades asociadas a su usuario autenticado mediante:

```text
GET /properties/my
```

Desde esta sección pueden:

- Crear propiedades en `/properties/new`.
- Editar sus propiedades.
- Eliminar sus propiedades mediante un modal de confirmación.
- Consultar el resultado actualizado después de cada operación.

La propiedad creada guarda automáticamente como propietario al usuario autenticado mediante el token JWT.

El backend valida la propiedad antes de permitir modificaciones o eliminaciones, por lo que un landlord no puede modificar propiedades pertenecientes a otro usuario.

## Favoritos (`/favorites`)

Ruta protegida que lista las propiedades guardadas por el usuario autenticado, con las mismas tarjetas del feed.

Los favoritos se guardan en el backend:

| Acción | Endpoint |
| --- | --- |
| Consultar | `GET /favorites/user/:userId` |
| Agregar | `POST /favorites` con `{ propertyId }` (el usuario se toma del token JWT) |
| Quitar | `DELETE /favorites/user/:userId/property/:propertyId` |

- Todas las peticiones llevan el token JWT mediante `apiRequest` (`src/services/api.ts`).
- Después de agregar o quitar se vuelve a consultar la lista para que la interfaz refleje el estado real del backend.
- El backend solo permite favoritos a los roles `student` y `admin`.
- A otros roles no se les muestra el botón de favoritos y `/favorites` muestra un aviso.
- Como `GET /favorites/user/:userId` no incluye el tipo ni las amenidades de la propiedad, esa información se completa con `GET /properties`.
- Hay estados de carga, error con reintento y lista vacía.

## Manejo de sesión y estado

El frontend utiliza Zustand para manejar estados globales como:

- Sesión del usuario.
- Notificaciones.
- Favoritos.

La sesión se hidrata al cargar la aplicación y se utiliza para determinar la navegación disponible y proteger las rutas según el rol.

Las peticiones autenticadas utilizan el token guardado en la sesión.

Si el backend devuelve `401`, la sesión local se limpia y el usuario es redirigido al login.

## Validación de formularios

El formulario de propiedades valida antes de enviar:

- Nombre requerido con mínimo 3 caracteres.
- Descripción requerida con mínimo 10 caracteres.
- Dirección requerida.
- Tipo de propiedad requerido.
- Precio válido y mayor que cero.
- Distancia al campus no negativa.
- Latitud entre `-90` y `90`.
- Longitud entre `-180` y `180`.

Los errores de creación y edición se muestran en la interfaz mediante mensajes y notificaciones.

## Pruebas End-to-End

El frontend utiliza Playwright para las pruebas E2E.

Ejecuta:

```bash
npm run test:e2e
```

Actualmente las pruebas verifican:

- Registro de un usuario.
- Inicio de sesión.
- Protección de rutas según el rol.
- Redirección de estudiantes que intentan acceder a rutas de landlord.
- Inicio de sesión de un landlord.
- Creación de una propiedad.
- Edición de una propiedad.
- Eliminación de una propiedad.

## Componentes reutilizables

En `src/components/ui`:

- `Card`, `CardHeader`, `CardBody`, `CardFooter`: contenedor de tarjeta y sus secciones.
- `Badge`: etiqueta con tonos basados en los colores de UHome.
- `RatingStars`: estrellas con decimales, valor y número de reseñas.
- `Pagination`: controles anterior/siguiente, números de página con elipsis e indicador de página actual.
- `EmptyState`: estado vacío o de error con acción opcional.
- `icons.tsx`: íconos SVG usados en el feed.
- `ConfirmModal`: modal reutilizable para confirmar acciones sensibles como eliminar una propiedad.

En `src/components/properties`:

- `PropertyCard`
- `PropertyGrid`
- `PropertyFilters`
- `FavoriteButton`
- `PropertiesFeed`
- `FavoritesView`
- `PropertyForm`

Hooks en `src/hooks`:

- `useFavorites`: maneja los favoritos del usuario.
- `useAsync`: maneja carga de datos y reintentos.

> En desarrollo, el backend desplegado solo acepta CORS desde los orígenes configurados en Render. Para desarrollo local se utiliza `http://localhost:3000`. Cuando el frontend sea desplegado en Vercel, su URL debe agregarse en `FRONTEND_URL` del backend.
