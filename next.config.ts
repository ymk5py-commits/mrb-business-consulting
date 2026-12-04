import type { NextConfig } from "next";

/** Dominio canónico (sin protocolo) al que se redirigen el dominio sin www y el alias de Vercel. */
const CANONICAL_HOST = "www.mrbconsulting.com.py";

/** Dominios que sirven el mismo sitio y van, con la misma ruta, al canónico (contenido duplicado). */
const HOSTS_A_REDIRIGIR = ["mrbconsulting.com.py", "mrb-business-consulting.vercel.app"];

const nextConfig: NextConfig = {
  // Imagen para Coolify en el servidor propio (Dockerfile): server.js con solo lo necesario.
  output: "standalone",

  // Fija la raíz del workspace a este proyecto (evita la inferencia por lockfiles vecinos).
  turbopack: {
    root: import.meta.dirname,
  },

  // En Vercel, el dominio sin www lo redirigía Vercel; en Coolify lo hace el sitio.
  async redirects() {
    return [
      { source: "/servicios/payroll", destination: "/servicios/asesoria-laboral-ips", permanent: true },
      { source: "/servicios/auditoria", destination: "/servicios/auditoria-consultoria", permanent: true },
      // Perfil de una profesional que dejó el estudio (nov. 2026): vuelve al equipo.
      { source: "/equipo/maria-ernestina-arguello", destination: "/equipo", permanent: true },
      ...HOSTS_A_REDIRIGIR.map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host }],
        destination: `https://${CANONICAL_HOST}/:path*`,
        permanent: true,
      })),
    ];
  },

  // Headers de seguridad básicos. Sin CSP estricta a propósito: el JSON-LD inline y
  // la hidratación de Next necesitarían nonces por request. HSTS lo ponía Vercel: ahora lo pone el sitio,
  // con el mismo plazo (dos años) y sin subdominios.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
