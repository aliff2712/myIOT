import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const token = request.headers.get("x-api-token");

    if (token !== process.env.API_TOKEN) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { suhu, kelembapan, gerakan, lokasi } = body;

    if (suhu === undefined || kelembapan === undefined) {
      return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
    }

    const log = await prisma.sensorLog.create({
      data: {
        suhu,
        kelembapan,
        gerakan: gerakan ?? false,
        lokasi: lokasi ?? "unknown",
      },
    });

    return NextResponse.json({ success: true, data: log }, { status: 201 });

  } catch (error) {
    console.error("[API Error]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const logs = await prisma.sensorLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json(logs);

  } catch (error) {
    console.error("[API Error]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}