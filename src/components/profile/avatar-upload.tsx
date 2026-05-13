"use client";

import { useRef, useTransition } from "react";
import { Camera } from "lucide-react";
import { updateAvatar } from "@/actions/profile";
import { toast } from "sonner";

export function AvatarUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("avatar", file);

    startTransition(async () => {
      const result = await updateAvatar(formData);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Avatar updated!");
      }
    });
  };

  return (
    <>
      <button
        onClick={() => inputRef.current?.click()}
        disabled={isPending}
        className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm"
      >
        <Camera className="h-3.5 w-3.5" />
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
      />
    </>
  );
}
