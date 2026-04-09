import { auth } from "@/lib/auth";
import { uploadFoto } from "@/lib/cloudinary";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("foto") as File;

  if (!file || file.size === 0) {
    return Response.json({ error: "No se recibió archivo" }, { status: 400 });
  }

  if (file.size > 5 * 1024 * 1024) {
    return Response.json({ error: "El archivo supera los 5MB" }, { status: 400 });
  }

  try {
    const url = await uploadFoto(file);
    return Response.json({ url });
  } catch (err) {
    console.error("Error al subir imagen:", err);
    return Response.json({ error: "Error al subir la imagen" }, { status: 500 });
  }
}
