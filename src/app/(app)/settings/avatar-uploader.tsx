"use client";

import { useQueryClient } from "@tanstack/react-query";
import { CameraIcon, Trash2Icon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { initials } from "@/lib/format";
import { compressSquare, formatBytes, ImageError, mediaUrl } from "@/lib/image";
import type { Profile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { profileService } from "@/services/account";

const PROFILE_KEY = ["profile"];
const RING = 2 * Math.PI * 34;

/**
 * Pick or drop a photo: it's shrunk and cropped in the browser, shown at once,
 * uploaded with a progress ring, then swapped for the server's processed copy.
 */
export function AvatarUploader({ profile }: { profile: Profile }) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [removing, setRemoving] = useState(false);
  const busy = progress !== null || removing;

  // Free the preview's memory once it's replaced or the card unmounts.
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const setPictures = (urls: { avatar: string | null; avatar_small: string | null }) =>
    queryClient.setQueryData<Profile>(PROFILE_KEY, (current) =>
      current ? { ...current, profile_picture: urls.avatar, profile_picture_small: urls.avatar_small } : current,
    );

  async function handle(file: File | undefined) {
    if (!file || busy) return;
    try {
      const image = await compressSquare(file);
      setPreview(URL.createObjectURL(image.blob));
      setProgress(0);
      const urls = await profileService.uploadAvatar(image.blob, image.name, setProgress);
      setPictures(urls);
      toast.success("Photo updated", {
        description: image.after < image.before ? `Sent ${formatBytes(image.after)} instead of ${formatBytes(image.before)}.` : undefined,
      });
    } catch (error) {
      setPreview(null);
      toast.error(error instanceof ImageError || error instanceof ApiError ? error.message : "That picture couldn't be used. Try another.");
    } finally {
      setProgress(null);
    }
  }

  async function remove() {
    setRemoving(true);
    try {
      await profileService.removeAvatar();
      setPreview(null);
      setPictures({ avatar: null, avatar_small: null });
      toast.success("Photo removed");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Couldn't remove the photo. Try again.");
    } finally {
      setRemoving(false);
    }
  }

  const src = preview ?? mediaUrl(profile.profile_picture);

  return (
    <div
      className="mb-6 flex items-center gap-4"
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        void handle(e.dataTransfer.files[0]);
      }}
    >
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        aria-label="Change photo"
        className={cn(
          "group relative rounded-full outline-none transition-transform duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/70 active:scale-95",
          dragging && "scale-105",
        )}
      >
        <Avatar className={cn("size-16 transition-[box-shadow] duration-150", dragging && "ring-2 ring-ring ring-offset-2 ring-offset-background")}>
          {src && <AvatarImage src={src} alt="" className="object-cover" loading="eager" />}
          <AvatarFallback className="text-lg">{initials(profile.user.username)}</AvatarFallback>
        </Avatar>
        <span
          className={cn(
            "absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100",
            (busy || dragging) && "opacity-100",
          )}
        >
          {progress === null && <CameraIcon className="size-5" />}
        </span>
        {progress !== null && (
          <svg viewBox="0 0 72 72" className="absolute -inset-1 size-[calc(100%+0.5rem)] -rotate-90" aria-hidden>
            <circle cx="36" cy="36" r="34" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="3" />
            <circle
              cx="36"
              cy="36"
              r="34"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={RING}
              strokeDashoffset={RING * (1 - progress)}
              className="text-foreground transition-[stroke-dashoffset] duration-200"
            />
          </svg>
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{profile.user.username}</p>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {progress !== null
            ? `Uploading… ${Math.round(progress * 100)}%`
            : dragging
              ? "Drop to use this photo"
              : "Click or drop a photo. It's cropped square and shrunk before upload."}
        </p>
      </div>
      {profile.profile_picture && !busy && (
        <Button variant="ghost" size="icon-sm" onClick={remove} aria-label="Remove photo" className="text-muted-foreground">
          <Trash2Icon />
        </Button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          void handle(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
