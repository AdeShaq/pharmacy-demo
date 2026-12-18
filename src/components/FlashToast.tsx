"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

/** Shows a toast once for a ?flash= message set by a server redirect, then removes it from the URL. */
const MESSAGES: Record<string, [kind: "success" | "info", text: string]> = {
  "signed-in": ["success", "Signed in. Welcome back."],
  "signed-out": ["info", "You have signed out."],
  registered: ["success", "Account created. You are signed in."],
};

export function FlashToast() {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const shown = useRef<string | null>(null);
  useEffect(() => {
    const key = params.get("flash");
    if (!key || shown.current === key + path) return;
    shown.current = key + path;
    const m = MESSAGES[key];
    if (m) toast[m[0]](m[1]);
    const next = new URLSearchParams(params);
    next.delete("flash");
    router.replace(`${path}${next.size ? `?${next}` : ""}`, { scroll: false });
  }, [params, path, router]);
  return null;
}
