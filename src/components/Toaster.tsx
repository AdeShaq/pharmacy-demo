"use client";
import { Toaster as Sonner } from "sonner";

/** Site-wide toasts (Sonner). Announced to screen readers; swipe to dismiss on phones. */
export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      closeButton
      visibleToasts={3}
      toastOptions={{
        duration: 4500,
        classNames: {
          toast: "!rounded-[10px] !border !border-mist !font-sans !text-[0.9375rem] !shadow-[0_16px_40px_-16px_rgba(24,33,29,.35)]",
          title: "!font-bold !text-ink",
          description: "!text-ink-soft",
          actionButton: "!bg-[#0f1412] !text-white !font-bold !rounded-full",
          cancelButton: "!bg-paper !text-ink !rounded-md",
          success: "[&_[data-icon]]:!text-green",
          error: "[&_[data-icon]]:!text-red",
        },
      }}
    />
  );
}
