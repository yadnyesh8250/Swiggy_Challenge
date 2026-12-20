import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CareDropDTO, ParentUserDTO, StudentUserDTO } from "@/lib/types";
import ParentSponsorCheckout from "@/components/ParentSponsorCheckout";

export const dynamic = "force-dynamic";

export default async function SponsorDropPage({
  params,
}: {
  params: Promise<{ dropId: string }>;
}) {
  const { dropId } = await params;

  const [drop, rawStudent, rawParent] = await Promise.all([
    prisma.careDrop.findUnique({
      where: { id: dropId },
      include: {
        items: true,
        fulfillmentSteps: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.studentUser.findUnique({ where: { id: "student-aarav" } }),
    prisma.parentUser.findUnique({ where: { id: "parent-sunita" } }),
  ]);

  if (!drop) {
    notFound();
  }

  const dto: CareDropDTO = {
    ...drop,
    createdAt: drop.createdAt.toISOString(),
    updatedAt: drop.updatedAt.toISOString(),
  };

  const student: StudentUserDTO = rawStudent || {
    id: "student-aarav",
    fullName: drop.studentName,
    collegeEmail: "aarav.sharma@nmims.edu.in",
    phone: "+91 98765-43210",
    collegeName: drop.campusName,
    hostelGate: drop.hostelGate,
    isStudentVerified: true,
    familyCode: "FAM-8250",
  };

  const parent: ParentUserDTO = rawParent || {
    id: "parent-sunita",
    fullName: drop.parentName,
    relation: "Mother",
    phone: "+91 98204-55102",
    isPhoneVerified: true,
    linkedStudentId: student.id,
  };

  return <ParentSponsorCheckout initialDrop={dto} />;
}
