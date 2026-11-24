import { prisma } from './prisma.js'

export async function notify(params: {
  userId: string
  complaintId?: string | null
  type: string
  title: string
  message: string
}) {
  return prisma.notification.create({
    data: {
      userId: params.userId,
      complaintId: params.complaintId ?? null,
      type: params.type,
      title: params.title,
      message: params.message,
    },
  })
}