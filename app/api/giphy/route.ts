export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const apiKey = process.env.NEXT_PUBLIC_GIPHY_API_KEY;
  if (!apiKey) return NextResponse.json({ gifs: [] });

  const url = `https://api.giphy.com/v1/gifs/search?api_key=${apiKey}&q=${encodeURIComponent(q)}&limit=12&rating=g`;
  const res = await fetch(url);
  const data = await res.json();

  const gifs = (data.data ?? []).map((g: { id: string; images: { original: { url: string }; fixed_height_small: { url: string } } }) => ({
    id: g.id,
    url: g.images.original.url,
    preview: g.images.fixed_height_small.url,
  }));

  return NextResponse.json({ gifs });
}
