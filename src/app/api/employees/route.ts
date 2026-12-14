export const runtime = "nodejs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/employees
export async function GET() {
  try {
    // 퇴사자는 선택 목록에서 숨긴다(기존 일정 연결은 유지)
    const employees = await prisma.employee.findMany({
      where: { resignedAt: null },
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
