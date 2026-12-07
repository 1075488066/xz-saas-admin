import { mkdir, writeFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { createCharacter } from "../src/character.js";

// GLTFExporter uses FileReader for binary output; Node 24 provides Blob but not FileReader.
globalThis.FileReader ??= class NodeFileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.();
    }).catch((error) => {
      this.error = error;
      this.onerror?.(error);
    });
  }
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = path.join(root, "public");
const outputFile = path.join(outputDirectory, "LunarWing.glb");

const character = createCharacter();
character.updateMatrixWorld(true);

const bounds = new THREE.Box3().setFromObject(character);
const size = bounds.getSize(new THREE.Vector3());
let meshes = 0;
let vertices = 0;
character.traverse((object) => {
  if (!object.isMesh) return;
  meshes += 1;
  const position = object.geometry?.getAttribute("position");
  vertices += position?.count || 0;
});
character.userData = {
  title: "月翼使者 · Lunar Wing",
  description: "Procedural stylized static character based on the supplied reference sheet. No skeleton or facial blendshapes.",
  bounds: { min: bounds.min.toArray(), max: bounds.max.toArray() }
};

const exporter = new GLTFExporter();
const result = await exporter.parseAsync(character, {
  binary: true,
  onlyVisible: true,
  trs: false,
  maxTextureSize: 2048
});

const buffer = Buffer.from(result);
if (buffer.readUInt32LE(0) !== 0x46546c67) throw new Error("Exported file is not a valid GLB container");
const version = buffer.readUInt32LE(4);
const totalLength = buffer.readUInt32LE(8);
if (version !== 2) throw new Error(`Unexpected GLB version: ${version}`);
if (totalLength !== buffer.length) throw new Error("GLB length does not match the exported buffer");
const jsonLength = buffer.readUInt32LE(12);
const jsonType = buffer.toString("ascii", 16, 20);
if (jsonType !== "JSON") throw new Error("First GLB chunk is not JSON");
const gltf = JSON.parse(buffer.toString("utf8", 20, 20 + jsonLength));
if (!gltf.asset?.version || !gltf.meshes?.length) throw new Error("GLB document has no usable meshes");
if (meshes !== gltf.nodes.filter((node) => node.mesh !== undefined).length && meshes > 0) {
  // Exporter may combine nothing by default; this is only an informational check.
  console.log(`Exported nodes with meshes: ${gltf.nodes.filter((node) => node.mesh !== undefined).length}`);
}

await mkdir(outputDirectory, { recursive: true });
await writeFile(outputFile, buffer);
const fileStats = await stat(outputFile);
const info = {
  file: "LunarWing.glb",
  bytes: fileStats.size,
  meshes,
  vertices,
  size: size.toArray().map((value) => Number(value.toFixed(3))),
  materials: gltf.materials?.length || 0,
  animations: gltf.animations?.length || 0
};
await writeFile(path.join(outputDirectory, "model-info.json"), JSON.stringify(info, null, 2));
console.log(JSON.stringify(info, null, 2));
