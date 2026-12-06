import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getSessionUser } from "@/lib/auth";

const ALLOWED_EXT = new Set([".glb", ".gltf", ".png", ".jpg", ".jpeg", ".webp", ".svg"]);

export async function GET() {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json({ error: "Forbidden: Owner email required." }, { status: 403 });
  }

  try {
    const modelsDir = path.join(process.cwd(), "public", "models");
    const imagesDir = path.join(process.cwd(), "public", "images");
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await Promise.all([
      fs.mkdir(modelsDir, { recursive: true }),
      fs.mkdir(imagesDir, { recursive: true }),
      fs.mkdir(uploadsDir, { recursive: true }),
    ]);

    const [modelEntries, imageEntries, uploadEntries] = await Promise.all([
      fs.readdir(modelsDir),
      fs.readdir(imagesDir),
      fs.readdir(uploadsDir),
    ]);

    const models = modelEntries
      .filter((f) => {
        const ext = path.extname(f).toLowerCase();
        return ext === ".glb" || ext === ".gltf";
      })
      .map((f) => ({ name: f, url: `/api/media/models/${encodeURIComponent(f)}` }));

    const isImg = (f: string) =>
      [".png", ".jpg", ".jpeg", ".webp", ".svg"].includes(path.extname(f).toLowerCase());

    const images = [
      ...uploadEntries
        .filter(isImg)
        .map((f) => ({ name: f, url: `/api/media/uploads/${encodeURIComponent(f)}` })),
      ...imageEntries
        .filter(isImg)
        .map((f) => ({ name: f, url: `/images/${f}` })),
    ];

    return NextResponse.json({ models, images });
  } catch {
    return NextResponse.json({ models: [], images: [] });
  }
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json({ error: "Forbidden: Owner email required." }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        { error: "Unsupported file type. Allowed: .glb, .gltf, .png, .jpg, .webp, .svg" },
        { status: 400 }
      );
    }

    const baseName = path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-|-$/g, "");
    const finalName = `${baseName || "asset"}-${Date.now()}${ext}`;

    const isModel = ext === ".glb" || ext === ".gltf";
    const subDir = isModel ? "models" : "uploads";
    const targetDir = path.join(process.cwd(), "public", subDir);
    await fs.mkdir(targetDir, { recursive: true });

    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(path.join(targetDir, finalName), Buffer.from(arrayBuffer));

    return NextResponse.json({
      url: `/api/media/${subDir}/${finalName}`,
      fileName: finalName,
      kind: isModel ? "model" : "image",
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
