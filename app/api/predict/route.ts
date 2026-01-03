import Replicate from "replicate";
import { NextRequest, NextResponse } from "next/server";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

export async function POST(request: NextRequest) {
  try {
    const { image, min_confidence } = await request.json();

    if (!image) {
      return NextResponse.json(
        { error: "Image is required" },
        { status: 400 }
      );
    }

    const output = await replicate.run(
      "madotaku48/whoisshe48:beb80e25f26604370690c2241458f302ebc8dd436ce28f1ac5583670578c89f6",
      {
        input: {
          image: image,
          min_confidence: min_confidence || 0.4,
        },
      }
    );

    return NextResponse.json({ results: output });
  } catch (error) {
    console.error("Replicate API error:", error);
    return NextResponse.json(
      { error: "Failed to process image" },
      { status: 500 }
    );
  }
}
