import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadFoto(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());

  return new Promise<string>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: "alt-forestacion", resource_type: "image" },
        (err, res) => (err ? reject(err) : resolve(res!.secure_url))
      )
      .end(buffer);
  });
}

export default cloudinary;
