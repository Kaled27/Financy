import {
  BaggageClaim, BookOpen, BriefcaseBusiness, CarFront, Dumbbell, Gift, HeartPulse, House,
  type LucideIcon, Mailbox, PawPrint, PiggyBank, ReceiptText, ShoppingCart, Ticket, ToolCase, Utensils,
} from "lucide-react";

/** Mesmas chaves aceitas pela API (backend/src/validation.ts). */
export const CATEGORY_ICONS = {
  "briefcase-business": BriefcaseBusiness,
  "car-front": CarFront,
  "heart-pulse": HeartPulse,
  "piggy-bank": PiggyBank,
  "shopping-cart": ShoppingCart,
  ticket: Ticket,
  "tool-case": ToolCase,
  utensils: Utensils,
  "paw-print": PawPrint,
  house: House,
  gift: Gift,
  dumbbell: Dumbbell,
  "book-open": BookOpen,
  "baggage-claim": BaggageClaim,
  mailbox: Mailbox,
  "receipt-text": ReceiptText,
} satisfies Record<string, LucideIcon>;

export type CategoryIcon = keyof typeof CATEGORY_ICONS;

export const CATEGORY_COLORS = ["green", "blue", "purple", "pink", "red", "orange", "yellow"] as const;

export type CategoryColor = (typeof CATEGORY_COLORS)[number];
