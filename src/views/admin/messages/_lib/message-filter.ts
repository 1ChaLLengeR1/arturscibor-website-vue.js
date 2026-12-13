import type { ContactResponseData } from "@/api/contact/types";

export const MESSAGE_FILTERS = ["all", "unread", "read"] as const;

export type MessageFilter = (typeof MESSAGE_FILTERS)[number];

export type MessageCounts = Record<MessageFilter, number>;

export function matchesFilter(message: ContactResponseData, filter: MessageFilter): boolean {
  if (filter === "unread") return !message.is_read;
  if (filter === "read") return message.is_read;
  return true;
}
