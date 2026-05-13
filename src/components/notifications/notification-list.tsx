"use client";

import { useTransition } from "react";
import Link from "next/link";
import { formatDistanceToNow, parseISO } from "date-fns";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markNotificationRead, markAllNotificationsRead } from "@/actions/notifications";
import type { Notification } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NotificationListProps {
  notifications: Notification[];
}

function getNotificationLink(notification: Notification): string {
  const data = notification.data as Record<string, string>;
  if (notification.type === "witness_invite" && data.invite_code) {
    return `/invite/${data.invite_code}`;
  }
  if (data.commitment_id) {
    return `/commitment/${data.commitment_id}`;
  }
  return "/home";
}

export function NotificationList({ notifications }: NotificationListProps) {
  const [isPending, startTransition] = useTransition();

  const hasUnread = notifications.some((n) => !n.read);

  if (notifications.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Bell className="h-8 w-8 mx-auto mb-3 opacity-50" />
        <p className="text-sm">No notifications yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {hasUnread && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full"
          disabled={isPending}
          onClick={() => startTransition(() => markAllNotificationsRead())}
        >
          <CheckCheck className="mr-2 h-4 w-4" />
          Mark all as read
        </Button>
      )}

      {notifications.map((notification) => (
        <Link
          key={notification.id}
          href={getNotificationLink(notification)}
          onClick={() => {
            if (!notification.read) {
              startTransition(() => markNotificationRead(notification.id));
            }
          }}
          className={cn(
            "block rounded-lg border p-3 transition-colors hover:bg-muted/50",
            !notification.read && "border-primary/20 bg-primary/5"
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{notification.title}</p>
              {notification.body && (
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                  {notification.body}
                </p>
              )}
            </div>
            <span className="text-[10px] text-muted-foreground whitespace-nowrap">
              {formatDistanceToNow(parseISO(notification.created_at), {
                addSuffix: true,
              })}
            </span>
          </div>
          {!notification.read && (
            <div className="absolute top-3 right-3 h-2 w-2 rounded-full bg-primary" />
          )}
        </Link>
      ))}
    </div>
  );
}
