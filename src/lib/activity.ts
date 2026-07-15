"use server";

import { ActivityAction } from "@prisma/client";
import { prisma } from "./prisma";
import { getCurrentUser } from "./session";

export async function logActivity(
  action: ActivityAction,
  entityType: string,
  entityId: string,
  details?: Record<string, unknown>
) {
  const user = await getCurrentUser();
  if (!user) return;

  await prisma.activityLog.create({
    data: {
      action,
      entityType,
      entityId,
      details: details ? JSON.stringify(details) : null,
      userId: user.id,
    },
  });
}

export async function createNotification(
  userId: string,
  type: Parameters<typeof prisma.notification.create>[0]["data"]["type"],
  title: string,
  message: string,
  link?: string
) {
  await prisma.notification.create({
    data: { userId, type, title, message, link },
  });
}
