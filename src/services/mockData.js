import { createMockApi } from "./mockOperations.js";
import { openStore } from "./mockStore.js";
export const mockUsers = [
  {
    id: "u1",
    name: "Aramis",
    email: "demo@tacnago.pe",
    avatar: "",
    bio: "Descubriendo Tacna, una ruta a la vez.",
    createdRoutes: 2,
    completedTrips: 45,
    location: "Tacna, Perú",
  },
  {
    id: "u2",
    name: "María Gómez",
    email: "maria@tacnago.pe",
    avatar: "",
    bio: "Explorando nuevos lugares.",
    createdRoutes: 1,
    completedTrips: 28,
    location: "Alto de la Alianza",
  },
  {
    id: "u3",
    name: "Luis Quispe",
    email: "luis@tacnago.pe",
    avatar: "",
    bio: "Conociendo Tacna.",
    createdRoutes: 1,
    completedTrips: 19,
    location: "Pocollay",
  },
  {
    id: "u4",
    name: "Juan Pérez",
    email: "juan@tacnago.pe",
    avatar: "",
    bio: "Compartiendo mis recorridos favoritos.",
    createdRoutes: 1,
    completedTrips: 104,
    location: "Centro - Paseo Cívico",
  },
  {
    id: "u5",
    name: "Daniela Rojas",
    email: "daniela@tacnago.pe",
    avatar: "",
    bio: "Descubriendo nuevos destinos.",
    createdRoutes: 1,
    completedTrips: 32,
    location: "Tacna - Calana",
  },
];



// ==========================================
// 2. RUTAS
// ==========================================

export const mockRoutes = [
  {
    id: "1",
    title: "Ruta 1 - Centro",
    start: "Mercado Central",
    destination: "Paseo Cívico",
    description:
      "Del Mercado Central al Paseo Cívico, por Av. Bolognesi.",
    distanceKm: 2.4,
    durationMin: 12,
    rating: 5.0,
    reviewCount: 248,
    category: "Comercial",
    creatorId: "u1",
    creatorName: "Aramis",
    createdAt: "2026-10-01",
    stops: [
      "Mercado Central",
      "Av. Bolognesi",
      "Paseo Cívico",
    ],
  },
  {
    id: "2",
    title: "Conexión Terminal",
    start: "Pocollay",
    destination: "Terminal Terrestre",
    description:
      "Conexión por Av. Celestino Vargas, hospitales y zona comercial.",
    distanceKm: 8.2,
    durationMin: 31,
    rating: 5.0,
    reviewCount: 120,
    category: "Transporte",
    creatorId: "u2",
    creatorName: "María Gómez",
    createdAt: "2026-10-02",
    stops: [
      "Pocollay",
      "Av. Celestino Vargas",
      "Terminal Terrestre",
    ],
  },
  {
    id: "3",
    title: "Centro Histórico",
    start: "Alto de la Alianza",
    destination: "Centro de Tacna",
    description:
      "Recorrido hacia el centro histórico y sus principales comercios.",
    distanceKm: 6.8,
    durationMin: 24,
    rating: 4.8,
    reviewCount: 86,
    category: "Turística",
    creatorId: "u1",
    creatorName: "Aramis",
    createdAt: "2026-10-03",
    stops: [
      "Alto de la Alianza",
      "Av. Bolognesi",
      "Centro de Tacna",
    ],
  },
  {
    id: "4",
    title: "Ruta Gastronómica",
    start: "Mercado Central",
    destination: "Plaza Zela",
    description:
      "Recorrido por zonas comerciales y establecimientos gastronómicos.",
    distanceKm: 3.1,
    durationMin: 16,
    rating: 4.6,
    reviewCount: 34,
    category: "Gastronómica",
    creatorId: "u3",
    creatorName: "Luis Quispe",
    createdAt: "2026-10-04",
    stops: [
      "Mercado Central",
      "Zona comercial",
      "Plaza Zela",
    ],
  },
  {
    id: "5",
    title: "Circuito Paseo Cívico",
    start: "Plaza Zela",
    destination: "Paseo Cívico",
    description:
      "Recorrido por los principales espacios del centro de Tacna.",
    distanceKm: 3.5,
    durationMin: 24,
    rating: 4.9,
    reviewCount: 52,
    category: "Turística",
    creatorId: "u4",
    creatorName: "Juan Pérez",
    createdAt: "2026-10-05",
    stops: [
      "Plaza Zela",
      "Catedral",
      "Paseo Cívico",
    ],
  },
  {
    id: "6",
    title: "Ruta hacia Calana",
    start: "Centro de Tacna",
    destination: "Calana",
    description: "Recorrido hacia el distrito de Calana.",
    distanceKm: 9.5,
    durationMin: 35,
    rating: 4.7,
    reviewCount: 18,
    category: "Turística",
    creatorId: "u5",
    creatorName: "Daniela Rojas",
    createdAt: "2026-10-06",
    stops: [
      "Centro de Tacna",
      "Pachía",
      "Calana",
    ],
  },
];

// ==========================================
// 3. VALORACIONES
// ==========================================

const mockReviews = [
  {
    id: "rev1",
    routeId: "1",
    userName: "Carlos Mendoza",
    rating: 5,
    comment:
      "Una ruta rápida y muy útil para llegar al centro.",
    createdAt: "2026-11-12",
  },
  {
    id: "rev2",
    routeId: "1",
    userName: "María Gómez",
    rating: 5,
    comment:
      "Buen recorrido y puntos de referencia claros.",
    createdAt: "2026-11-15",
  },
  {
    id: "rev3",
    routeId: "2",
    userName: "Aramis",
    rating: 5,
    comment:
      "Buena conexión con el terminal.",
    createdAt: "2026-11-16",
  },
];

// ==========================================
// 4. NOTIFICACIONES
// ==========================================

export const mockNotifications = [
  {
    id: "n1",
    userId: "u1",
    type: "follow",
    title: "Nuevo seguidor",
    message: "María Gómez comenzó a seguirte.",
    actorId: "u2",
    routeId: null,
    read: false,
    createdAt: "2026-11-23T10:30:00",
  },
  {
    id: "n2",
    userId: "u1",
    type: "route",
    title: "Nueva ruta publicada",
    message: "María Gómez publicó Conexión Terminal.",
    actorId: "u2",
    routeId: "2",
    read: false,
    createdAt: "2026-11-22T15:20:00",
  },
  {
    id: "n3",
    userId: "u1",
    type: "review",
    title: "Nueva valoración",
    message: "Tu Ruta 1 - Centro recibió una valoración.",
    actorId: "u3",
    routeId: "1",
    read: true,
    createdAt: "2026-11-20T11:00:00",
  },
  {
    id: "n4",
    userId: "u1",
    type: "system",
    title: "Bienvenido a Tacna GO",
    message: "Explora rutas y comparte tus recorridos.",
    actorId: null,
    routeId: null,
    read: true,
    createdAt: "2026-11-18T09:00:00",
  },
];

// ==========================================
// 5. HISTORIAL
// ==========================================

const mockHistory = [
  {
    id: "h1",
    userId: "u1",
    routeId: "1",
    completedAt: "2026-11-20",
  },
  {
    id: "h2",
    userId: "u1",
    routeId: "2",
    completedAt: "2026-11-18",
  },
];

// ==========================================

mockRoutes.push({
  id:"7", title:"Caminata por el centro", category:"Deportiva", creatorId:"u4", creatorName:"Juan Pérez",
  start:"Plaza Zela", destination:"Catedral", stops:["Plaza Zela","Paseo Cívico","Catedral"],
  description:"Caminata recreativa desde la plaza hasta la catedral.", distanceKm:1.2, durationMin:18,
  rating:4.4, reviewCount:5, createdAt:"2026-11-19"
});
export const mockApi=createMockApi(openStore(mockUsers,mockRoutes,mockReviews,mockNotifications,mockHistory));
