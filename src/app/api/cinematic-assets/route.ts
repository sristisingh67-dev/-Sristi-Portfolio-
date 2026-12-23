import { access, stat } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";

async function isFile(relativePath: string): Promise<boolean> {
  const filePath = path.join(process.cwd(), "public", relativePath);
  try {
    await access(filePath);
    return (await stat(filePath)).isFile();
  } catch {
    return false;
  }
}

export async function GET() {
  const [firstFrame, lastFrame, video, laptop] = await Promise.all([
    isFile("assets/videos/dive-frames/frame-0001.webp"),
    isFile("assets/videos/dive-frames/frame-0096.webp"),
    isFile("assets/videos/dive.mp4"),
    isFile("assets/laptop/laptop-only.png"),
  ]);

  return Response.json(
    {
      frameSequence: firstFrame && lastFrame,
      video,
      laptop,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
