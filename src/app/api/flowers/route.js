import { NextResponse } from "next/server";

const API_KEY = process.env.PERENUAL_API_KEY;
const BASE_URL = "https://perenual.com/api/v2";

export async function GET(request) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: "PERENUAL_API_KEY not set in .env" },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  const page = searchParams.get("page") || "1";

  try {
    const fetchUrl = q 
      ? `${BASE_URL}/species-list?key=${API_KEY}&q=${encodeURIComponent(q)}&page=${page}`
      : `${BASE_URL}/species-list?key=${API_KEY}&page=${page}`;
      
    const res = await fetch(
      fetchUrl,
      { next: { revalidate: 3600 } }
    );
    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch from Perenual API" },
      { status: 500 }
    );
  }
}
