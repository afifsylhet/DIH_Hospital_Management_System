// scripts/build-server.js
import { build } from "esbuild";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const entryPoint = path.join(__dirname, "../src/server/index.js");
const outDir = path.join(__dirname, "../server-dist");
const outfile = path.join(outDir, "index.cjs");

async function buildServer() {
    try {
        // Ensure output directory exists
        if (!fs.existsSync(outDir)) {
            fs.mkdirSync(outDir, { recursive: true });
        }

        await build({
            entryPoints: [entryPoint],
            outfile: outfile,
            bundle: true,
            platform: "node",
            target: "node18",
            format: "cjs",
            external: [
                "electron",
                "nedb",
                "nedb-promises"
            ],
            define: {
                "process.env.NODE_ENV": '"production"'
            },
            minify: false,
            sourcemap: false,
            logLevel: "info"
        });
        console.log(`✅ Server built successfully → ${outfile}`);
    } catch (err) {
        console.error("❌ Failed to build server:", err);
        process.exit(1);
    }
}

buildServer();
