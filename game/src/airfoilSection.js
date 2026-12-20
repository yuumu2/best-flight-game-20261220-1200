// Generate NACA four-digit sections and loft them into lifting surfaces.
import * as THREE from 'three';

export function nacaSection(m, p, t, samples = 24) {
  const points = [];
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i <= samples; i++) {
      const x = side === 0 ? (1 + Math.cos(Math.PI * i / samples)) / 2 : (1 - Math.cos(Math.PI * i / samples)) / 2;
      const yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x*x + 0.2843 * x*x*x - 0.1015 * x*x*x*x);
      const yc = x < p ? m / (p*p) * (2*p*x-x*x) : m / ((1-p)*(1-p)) * ((1-2*p)+2*p*x-x*x);
      const slope = x < p ? 2*m/(p*p)*(p-x) : 2*m/((1-p)*(1-p))*(p-x);
      const theta = Math.atan(slope), sign = side === 0 ? 1 : -1;
      points.push([x - sign * yt * Math.sin(theta), yc + sign * yt * Math.cos(theta)]);
    }
  }
  return points;
}

export function loftAirfoil(sections, samples = 24) {
  const vertices = [], uvs = [], indices = [];
  sections.forEach((s, j) => {
    const profile = nacaSection(0.02, 0.4, s.thickness, samples);
    profile.forEach(([x, y], i) => {
      const z = (x - 0.25) * s.chord, h = y * s.chord;
      vertices.push(s.x, s.y + h * Math.cos(s.twist) - z * Math.sin(s.twist), s.z + z * Math.cos(s.twist) + h * Math.sin(s.twist));
      uvs.push(x, j / (sections.length - 1));
      if (j && i) { const n = profile.length, a = (j-1)*n+i-1, b = j*n+i-1; indices.push(a,b,a+1,b,b+1,a+1); }
    });
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  return geometry;
}
