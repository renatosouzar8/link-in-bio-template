/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Os placeholders de fábrica são SVG locais; fotos reais entram via /admin.
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    // Só o Vercel Blob. Curinga aberto aqui viraria proxy de imagem para a internet inteira.
    remotePatterns: [
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
    ],
  },
};

export default nextConfig;
