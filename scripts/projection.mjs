// Plano tangente WGS84 na latitude do Tororó, em metros.
export const anchor = { lat: -7.1254135, lon: -34.8236273 };
const rad = Math.PI / 180;
const e2 = 0.00669437999014;
const k = 1 - e2 * Math.sin(anchor.lat * rad) ** 2;
const xScale = (6378137 * Math.cos(anchor.lat * rad) * rad) / Math.sqrt(k);
const zScale = (6378137 * (1 - e2) * rad) / k ** 1.5;
export const project = ({ lat, lon }) => [
	+(xScale * (lon - anchor.lon)).toFixed(3),
	+(zScale * (anchor.lat - lat)).toFixed(3),
];
