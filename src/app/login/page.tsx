import React from "react";
import { CAMPUS_LOCATIONS } from "@/lib/catalog";
import { orchestrateGoalDiscovery } from "@/lib/mcp-client";
import { getOrCreateOAuthSession } from "@/lib/oauth";
import { prisma } from "@/lib/prisma";
import {
  CareDropDTO,
  OAuthStatusDTO,
  ParentUserDTO,
  StudentUserDTO,
} from "@/lib/types";
import CareDropStudio from "@/components/CareDropStudio";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const [rawDrops, studentRow, parentRow, session] = await Promise.all([
    prisma.careDrop.findMany({
      include: {
        items: true,
        fulfillmentSteps: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.studentUser.findUnique({ where: { id: "student-aarav" } }),
    prisma.parentUser.findUnique({
      where: { id: "parent-sunita" },
      include: { linkedStudent: true },
    }),
    getOrCreateOAuthSession(),
  ]);

  if (!rawDrops.length) {
    throw new Error("No CareDrops found in SQLite. Run npx prisma db seed.");
  }

  const initialDrops: CareDropDTO[] = rawDrops.map((d) => ({
    ...d,
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
  }));

  const builderDrop =
    initialDrops.find((d) => d.id === "cd-exam-8250") || initialDrops[0];

  // On /login, present both phones starting at the unverified login & family-linking screens
  const initialStudent: StudentUserDTO = {
    id: studentRow?.id || "student-aarav",
    fullName: studentRow?.fullName || "Aarav Sharma",
    collegeEmail: studentRow?.collegeEmail || "aarav.sharma@nmims.edu.in",
    phone: studentRow?.phone || "+91 98765-43210",
    collegeName: studentRow?.collegeName || "NMIMS Shirpur",
    hostelGate: studentRow?.hostelGate || "Hostel Block C Main Gate",
    isStudentVerified: false,
    familyCode: studentRow?.familyCode || "FAM-8250",
  };

  const initialParent: ParentUserDTO = {
    id: parentRow?.id || "parent-sunita",
    fullName: parentRow?.fullName || "Mrs. Sunita Sharma",
    relation: parentRow?.relation || "Mother",
    phone: parentRow?.phone || "+91 98204-55102",
    isPhoneVerified: false,
    linkedStudentId: null,
    linkedStudent: null,
  };

  const isConnected = Boolean(session.accessToken);
  const initialOAuth: OAuthStatusDTO = {
    connected: isConnected,
    isExpired: session.expiresAt ? session.expiresAt.getTime() < Date.now() : false,
    clientId: session.clientId,
    selectedAddressId: session.selectedAddressId || CAMPUS_LOCATIONS[0].addressId,
    selectedAddressLabel: session.selectedAddressLabel || CAMPUS_LOCATIONS[0].label,
    mode: isConnected ? "LIVE_MCP" : "SANDBOX_FALLBACK",
  };

  const initialDiscovery = await orchestrateGoalDiscovery(
    builderDrop.goalType,
    initialOAuth.selectedAddressId
  );

  return (
    <CareDropStudio
      initialDrops={initialDrops}
      initialStudent={initialStudent}
      initialParent={initialParent}
      initialOAuth={initialOAuth}
      initialTraces={initialDiscovery.traces}
      initialAuthMode="login"
    />
  );
}
