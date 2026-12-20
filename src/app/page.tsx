import React from "react";
import { CAMPUS_LOCATIONS } from "@/lib/catalog";
import { orchestrateGoalDiscovery } from "@/lib/mcp-client";
import { getOrCreateOAuthSession } from "@/lib/oauth";
import { prisma } from "@/lib/prisma";
import { CareDropDTO, OAuthStatusDTO, ParentUserDTO, StudentUserDTO } from "@/lib/types";
import CareDropStudio from "@/components/CareDropStudio";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ oauth?: string; reason?: string; view?: string }>;
}) {
  const params = await searchParams;
  const [rawDrops, session, studentRow, parentRow] = await Promise.all([
    prisma.careDrop.findMany({
      include: {
        items: true,
        fulfillmentSteps: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    getOrCreateOAuthSession(),
    prisma.studentUser.findUnique({ where: { id: "student-aarav" } }),
    prisma.parentUser.findUnique({
      where: { id: "parent-sunita" },
      include: { linkedStudent: true },
    }),
  ]);

  const initialDrops: CareDropDTO[] = rawDrops.map((d) => ({
    ...d,
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
  }));

  const initialStudent: StudentUserDTO = studentRow
    ? {
        id: studentRow.id,
        fullName: studentRow.fullName,
        collegeEmail: studentRow.collegeEmail,
        phone: studentRow.phone,
        collegeName: studentRow.collegeName,
        hostelGate: studentRow.hostelGate,
        isStudentVerified: studentRow.isStudentVerified,
        familyCode: studentRow.familyCode,
      }
    : {
        id: "student-aarav",
        fullName: "Aarav Sharma",
        collegeEmail: "aarav.sharma@nmims.edu.in",
        phone: "+91 98765-43210",
        collegeName: "NMIMS Shirpur",
        hostelGate: "Hostel Block C Main Gate",
        isStudentVerified: true,
        familyCode: "FAM-8250",
      };

  const initialParent: ParentUserDTO = parentRow
    ? {
        id: parentRow.id,
        fullName: parentRow.fullName,
        relation: parentRow.relation,
        phone: parentRow.phone,
        isPhoneVerified: parentRow.isPhoneVerified,
        linkedStudentId: parentRow.linkedStudentId,
        linkedStudent: parentRow.linkedStudent
          ? {
              id: parentRow.linkedStudent.id,
              fullName: parentRow.linkedStudent.fullName,
              collegeEmail: parentRow.linkedStudent.collegeEmail,
              phone: parentRow.linkedStudent.phone,
              collegeName: parentRow.linkedStudent.collegeName,
              hostelGate: parentRow.linkedStudent.hostelGate,
              isStudentVerified: parentRow.linkedStudent.isStudentVerified,
              familyCode: parentRow.linkedStudent.familyCode,
            }
          : null,
      }
    : {
        id: "parent-sunita",
        fullName: "Mrs. Sunita Sharma",
        relation: "Mother",
        phone: "+91 98204-55102",
        isPhoneVerified: true,
        linkedStudentId: initialStudent.id,
        linkedStudent: initialStudent,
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

  const builderDrop =
    initialDrops.find((d) => d.id === "cd-exam-8250") || initialDrops[0];
  const initialDiscovery = await orchestrateGoalDiscovery(
    builderDrop?.goalType || "exam_fuel",
    initialOAuth.selectedAddressId
  );

  const oauthBanner = params.oauth
    ? { status: params.oauth, reason: params.reason }
    : null;

  return (
    <CareDropStudio
      initialDrops={initialDrops}
      initialStudent={initialStudent}
      initialParent={initialParent}
      initialOAuth={initialOAuth}
      initialTraces={initialDiscovery.traces}
      initialAuthMode={params.view === "login" ? "login" : "dashboard"}
      oauthBanner={oauthBanner}
    />
  );
}
