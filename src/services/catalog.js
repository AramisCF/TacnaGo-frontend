import {estimate, places} from "./geography.js";

function distanceFromCenter(route) {
  const origin = route.waypoints?.[0];
  return origin ? estimate([places[2],origin]).distanceKm : Infinity;
}

function normalize(value) {
  return String(value || "").normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}
export function matchesText(query, fields) {
  const words = normalize(query).split(/\s+/);
  const searchable = fields.map(normalize).join(" ");
  return words.every(word => searchable.includes(word));
}
export function filterRoutes(routes, { search, category, duration, rating, preferences = [] }) {
  return routes.filter(route =>
    (category === "Todas" || route.category === category) &&
    (!duration || route.durationMin <= Number(duration)) &&
    route.rating >= Number(rating || 0) &&
    matchesText(search, [route.title, route.start, route.destination, route.description, route.category, route.creatorName, ...(route.stops || [])])
  ).sort((a, b) => Number(preferences.includes(b.category)) - Number(preferences.includes(a.category)) || distanceFromCenter(a) - distanceFromCenter(b));
}
