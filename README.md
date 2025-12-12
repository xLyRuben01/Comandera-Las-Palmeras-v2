# Comandera Las Palmeras

Sistema completo de gestión de restaurante con comandas, mesas y tickets.

## 🚀 Tecnologías

- **Frontend**: React 19 + Vite + Material UI
- **Backend**: .NET Core 9 + Entity Framework Core
- **Base de Datos**: SQLite
- **Auth**: JWT + BCrypt
- **Deployment**: Docker + Docker Compose

## 📁 Estructura del Proyecto

```
Comandera_Las_Palmeras/
├── backend-comandera/      # API REST .NET Core 9
│   ├── Controllers/        # Controladores API
│   ├── Services/           # Lógica de negocio
│   ├── Models/             # Entidades de base de datos
│   ├── DTOs/               # Data Transfer Objects
│   └── Data/               # DbContext y configuración
├── frontend-comandera/     # React SPA
│   └── src/
│       ├── pages/          # Páginas de la aplicación
│       ├── components/     # Componentes reutilizables
│       ├── services/       # Llamadas API
│       ├── context/        # Context de React (Auth)
│       └── theme/          # Configuración de MUI
└── docker-compose.yml      # Configuración de despliegue
```

## 🛠️ Instalación Local

### Backend

```bash
cd backend-comandera
dotnet restore
dotnet run
```

El API estará disponible en `http://localhost:5000`

### Frontend

```bash
cd frontend-comandera
npm install
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 👤 Usuarios por Defecto

| Usuario | Contraseña | Rol |
|---------|------------|-----|
| admin | admin123 | Administrador |
| camarero | admin123 | Camarero |

## 🔑 Roles y Permisos

| Funcionalidad | Admin | Camarero | Chef | Cajero |
|---------------|-------|----------|------|--------|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Ver Mesas | ✅ | ✅ | ✅ | ✅ |
| Gestionar Mesas | ✅ | ❌ | ❌ | ❌ |
| Comandas | ✅ | ✅ | ✅ | ❌ |
| Tickets | ✅ | ✅ | ❌ | ✅ |
| Productos | ✅ | ❌ | ❌ | ❌ |
| Usuarios | ✅ | ❌ | ❌ | ❌ |

## 🐳 Despliegue con Docker

```bash
# Construir y levantar los contenedores
docker-compose up -d --build

# Ver logs
docker-compose logs -f

# Detener
docker-compose down
```

## 📡 API Endpoints

### Auth
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/refresh` - Refrescar token

### Mesas
- `GET /api/tables` - Listar mesas
- `GET /api/tables/{id}` - Obtener mesa
- `POST /api/tables` - Crear mesa (Admin)
- `PUT /api/tables/{id}` - Actualizar mesa
- `DELETE /api/tables/{id}` - Eliminar mesa (Admin)

### Productos
- `GET /api/products` - Listar productos
- `GET /api/products/categories` - Listar categorías
- `POST /api/products` - Crear producto (Admin)
- `PUT /api/products/{id}` - Actualizar producto (Admin)

### Comandas
- `GET /api/orders` - Listar comandas
- `GET /api/orders/active` - Comandas activas
- `GET /api/orders/table/{tableId}` - Comandas de mesa
- `POST /api/orders` - Crear comanda
- `PUT /api/orders/{id}` - Actualizar comanda
- `POST /api/orders/{id}/items` - Añadir producto
- `DELETE /api/orders/{orderId}/items/{itemId}` - Eliminar producto

### Tickets
- `GET /api/tickets` - Listar tickets
- `POST /api/tickets` - Generar ticket
- `POST /api/tickets/{id}/print` - Marcar como impreso

## 🔧 Variables de Entorno

### Backend (appsettings.json)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Data Source=comandera.db"
  },
  "JwtSettings": {
    "SecretKey": "TuClaveSecretaMuyLarga...",
    "Issuer": "ComanderaAPI",
    "Audience": "ComanderaApp"
  }
}
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

## 📄 Licencia

Proyecto privado - Las Palmeras
