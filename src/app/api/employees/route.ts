export const runtime = "nodejs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/employees
export async function GET() {
  try {
    const employees = await prisma.employee.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(employees);
  } catch (e) {
    console.error("GET /api/employees error", e);
    return new NextResponse("서버 오류", { status: 500 });
  }
}
