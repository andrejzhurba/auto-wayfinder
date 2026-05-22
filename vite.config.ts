import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { componentTagger } from "lovable-tagger";

// Custom plugin to save data locally during development
const saveDataPlugin = () => ({
  name: 'save-data-plugin',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      // Endpoint for saving images
      if (req.url === '/api/save-local-image' && req.method === 'POST') {
        const chunks: any[] = [];
        req.on('data', (chunk) => chunks.push(chunk));
        req.on('end', () => {
          const buffer = Buffer.concat(chunks);
          const filename = req.headers['x-filename'] as string || `image-${Date.now()}.png`;
          const dirPath = path.resolve(__dirname, 'public/assets/cars');
          
          if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
          }
          
          const filePath = path.join(dirPath, filename);
          fs.writeFileSync(filePath, buffer);
          
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ url: `/assets/cars/${filename}` }));
        });
        return;
      }

      // New endpoint for saving car data permanently to src/data/cars.json.ts
      if (req.url === '/api/save-cars' && req.method === 'POST') {
        const chunks: any[] = [];
        req.on('data', (chunk) => chunks.push(chunk));
        req.on('end', () => {
          try {
            const buffer = Buffer.concat(chunks);
            const data = JSON.parse(buffer.toString());
            const filePath = path.resolve(__dirname, 'src/data/cars.json.ts');
            
            const fileContent = `import { Car } from '../lib/cars';\n\nconst INITIAL_CARS: Car[] = ${JSON.stringify(data, null, 2)};\n\nexport default INITIAL_CARS;\n`;
            
            fs.writeFileSync(filePath, fileContent);
            
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true }));
          } catch (error) {
            console.error('Error saving cars:', error);
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Failed to save car data' }));
          }
        });
        return;
      }

      next();
    });
  }
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(), 
    mode === "development" && componentTagger(),
    mode === "development" && saveDataPlugin()
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
}));
