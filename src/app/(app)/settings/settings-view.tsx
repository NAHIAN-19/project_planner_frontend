"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CameraIcon, CheckCircle2Icon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { PasswordField, TextAreaField, TextField } from "@/components/app/form-field";
import { LoadingButton } from "@/components/app/loading-button";
import { FadeIn } from "@/components/app/motion";
import { PageHeader } from "@/components/app/page-header";
import { SectionCard } from "@/components/app/section-card";
import { DetailSkeleton, ErrorState } from "@/components/app/states";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAction } from "@/hooks/use-action";
import { humanize, initials } from "@/lib/format";
import type { Profile } from "@/lib/types";
import { profileService, type ProfileUpdate } from "@/services/account";
import { authService } from "@/services/auth";
import { AppearanceCard } from "./appearance-card";
import { DevicesCard } from "./devices-card";

const PROFILE_KEY = ["profile"];
const BIO_LIMIT = 280;
const OPTIONAL: Array<keyof ProfileUpdate> = ["phone_number", "address", "city", "country", "date_of_birth"];

function useSetProfile() {
  const queryClient = useQueryClient();
  return (res: { profile: Profile }) => queryClient.setQueryData(PROFILE_KEY, res.profile);
}

function ProfileForm({ profile }: { profile: Profile }) {
  const setProfile = useSetProfile();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<ProfileUpdate>({
    first_name: profile.first_name ?? "",
    last_name: profile.last_name ?? "",
    phone_number: profile.phone_number ?? "",
    address: profile.address ?? "",
    city: profile.city ?? "",
    country: profile.country ?? "",
    date_of_birth: profile.date_of_birth ?? "",
    job_title: profile.job_title ?? "",
    bio: profile.bio ?? "",
  });
  // The PATCH answers with the saved profile, so the cache is updated without a refetch.
  const save = useAction(profileService.update, { success: "Profile saved.", onSuccess: setProfile });
  const upload = useAction(profileService.uploadPicture, { success: "Photo updated.", onSuccess: setProfile });

  const set = (key: keyof ProfileUpdate) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));

  return (
    <SectionCard
      title="Profile"
      description="How you appear to people in your projects."
      action={
        <Button asChild variant="ghost" size="sm">
          <Link href={`/people/${encodeURIComponent(profile.user.username)}`}>View public profile</Link>
        </Button>
      }
    >
      <div className="mb-6 flex items-center gap-4">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={upload.isPending}
          aria-label="Change photo"
          className="group relative rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Avatar className="size-16">
            {profile.profile_picture && <AvatarImage src={profile.profile_picture} alt="" className="object-cover" />}
            <AvatarFallback className="text-lg">{initials(profile.user.username)}</AvatarFallback>
          </Avatar>
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 group-disabled:opacity-100">
            {upload.isPending ? <Spinner /> : <CameraIcon className="size-5" />}
          </span>
        </button>
        <div className="min-w-0">
          <p className="truncate font-medium">{profile.user.username}</p>
          <p className="text-sm text-muted-foreground">Click the photo to change it.</p>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload.mutate(file);
            e.target.value = "";
          }}
        />
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          // Optional fields go as null rather than empty strings.
          const payload = Object.fromEntries(
            Object.entries(form).map(([k, v]) => [k, v === "" && OPTIONAL.includes(k as keyof ProfileUpdate) ? null : v]),
          ) as ProfileUpdate;
          save.mutate(payload);
        }}
      >
        <FieldGroup className="grid gap-5 sm:grid-cols-2">
          <TextField label="First name" autoComplete="given-name" value={form.first_name ?? ""} onChange={set("first_name")} />
          <TextField label="Last name" autoComplete="family-name" value={form.last_name ?? ""} onChange={set("last_name")} />
          <TextField
            label="Job title"
            className="sm:col-span-2"
            maxLength={80}
            placeholder="Product designer"
            value={form.job_title ?? ""}
            onChange={set("job_title")}
          />
          <TextAreaField
            label="Bio"
            className="sm:col-span-2"
            rows={3}
            maxLength={BIO_LIMIT}
            placeholder="A line or two about what you work on."
            description={`${(form.bio ?? "").length} of ${BIO_LIMIT} characters. Shown on your public profile.`}
            value={form.bio ?? ""}
            onChange={set("bio")}
          />
          <p className="text-xs font-medium text-muted-foreground sm:col-span-2">Private: only you see these</p>
          <TextField label="Phone" type="tel" autoComplete="tel" value={form.phone_number ?? ""} onChange={set("phone_number")} />
          <TextField label="Date of birth" type="date" value={form.date_of_birth ?? ""} onChange={set("date_of_birth")} />
          <TextField label="Address" autoComplete="street-address" className="sm:col-span-2" value={form.address ?? ""} onChange={set("address")} />
          <TextField label="City" autoComplete="address-level2" value={form.city ?? ""} onChange={set("city")} />
          <TextField label="Country" autoComplete="country-name" value={form.country ?? ""} onChange={set("country")} />
          <div className="flex justify-end sm:col-span-2">
            <LoadingButton type="submit" loading={save.isPending}>
              Save profile
            </LoadingButton>
          </div>
        </FieldGroup>
      </form>
    </SectionCard>
  );
}

function PrivacyCard({ profile }: { profile: Profile }) {
  const queryClient = useQueryClient();
  // The switch moves at once; it goes back if the save fails.
  const save = useAction((show: boolean) => profileService.update({ show_presence: show }), {
    onSuccess: (res) => queryClient.setQueryData(PROFILE_KEY, res.profile),
  });
  const checked = save.isPending ? !!save.variables : profile.show_presence;

  return (
    <SectionCard title="Privacy">
      <label className="flex cursor-pointer items-start justify-between gap-4">
        <span>
          <span className="block text-sm font-medium">Show when I&apos;m active</span>
          <span className="block text-sm text-muted-foreground">
            People in your projects see &ldquo;Online now&rdquo; or when you were last active. When this is off, they
            see neither.
          </span>
        </span>
        <Switch checked={checked} onCheckedChange={(value) => save.mutate(value)} aria-label="Show when I'm active" />
      </label>
    </SectionCard>
  );
}

const STORAGE = [
  { name: "Sign-in", detail: "Three cookies that keep you signed in for up to a day. Scripts can't read them." },
  { name: "Password reset", detail: "A cookie that lasts 15 minutes while you set a new password." },
  { name: "Preferences", detail: "Your theme and motion choice, kept in this browser only." },
];

function CookiesCard() {
  return (
    <SectionCard title="Cookies and storage" description="Only what the app needs to work. Nothing for ads or tracking.">
      <dl className="grid gap-3 text-sm">
        {STORAGE.map((item) => (
          <div key={item.name} className="grid gap-0.5 sm:grid-cols-[8rem_1fr] sm:gap-4">
            <dt className="font-medium">{item.name}</dt>
            <dd className="text-muted-foreground">{item.detail}</dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  );
}

function EmailForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const change = useAction((value: string) => profileService.update({ pending_email: value }), {
    success: "We sent a code to your new address.",
    onSuccess: (_, value) => router.push(`/verify?${new URLSearchParams({ email: value, purpose: "EMAIL_CHANGE" })}`),
  });

  return (
    <SectionCard
      title="Email"
      description={
        <>
          Currently <span className="font-medium text-foreground">{profile.user.email}</span>
        </>
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          change.mutate(email.trim());
        }}
      >
        <FieldGroup className="gap-4">
          <TextField label="New email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <div className="flex justify-end">
            <LoadingButton type="submit" variant="outline" loading={change.isPending}>
              Send verification code
            </LoadingButton>
          </div>
        </FieldGroup>
      </form>
    </SectionCard>
  );
}

function PasswordForm() {
  const empty = { old_password: "", new_password: "", confirm_password: "" };
  const [form, setForm] = useState(empty);
  const change = useAction(authService.changePassword, {
    success: "Password changed.",
    onSuccess: () => setForm(empty),
  });
  const set = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));
  const mismatch = !!form.confirm_password && form.new_password !== form.confirm_password;

  return (
    <SectionCard title="Password" description="Use at least 8 characters.">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!mismatch) change.mutate(form);
        }}
      >
        <FieldGroup className="gap-4">
          <PasswordField label="Current password" autoComplete="current-password" required value={form.old_password} onChange={set("old_password")} />
          <PasswordField label="New password" autoComplete="new-password" required minLength={8} value={form.new_password} onChange={set("new_password")} />
          <PasswordField
            label="Confirm new password"
            autoComplete="new-password"
            required
            value={form.confirm_password}
            onChange={set("confirm_password")}
            error={mismatch ? "The passwords don't match." : null}
          />
          <div className="flex justify-end">
            <LoadingButton type="submit" variant="outline" loading={change.isPending} disabled={mismatch}>
              Change password
            </LoadingButton>
          </div>
        </FieldGroup>
      </form>
    </SectionCard>
  );
}

export function SettingsView({ emailChanged }: { emailChanged: boolean }) {
  const query = useQuery({ queryKey: PROFILE_KEY, queryFn: profileService.get, staleTime: 5 * 60_000 });

  if (query.isLoading) return <DetailSkeleton />;
  if (query.error || !query.data) return <ErrorState error={query.error} />;
  const profile = query.data;

  return (
    <>
      <PageHeader
        title="Settings"
        description={`${profile.owned_projects_count} projects owned · ${profile.participated_projects_count} joined · ${profile.user.plan ? humanize(profile.user.plan) : "No"} plan`}
      />
      {emailChanged && (
        <Alert className="mb-6">
          <CheckCircle2Icon />
          <AlertDescription>Your new email address is confirmed.</AlertDescription>
        </Alert>
      )}
      <Tabs defaultValue="profile" className="gap-6">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="devices">Devices</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
        </TabsList>
        <TabsContent value="profile">
          <FadeIn className="grid max-w-2xl gap-6">
            <ProfileForm profile={profile} />
            <PrivacyCard profile={profile} />
            <CookiesCard />
          </FadeIn>
        </TabsContent>
        <TabsContent value="devices">
          <FadeIn className="max-w-2xl">
            <DevicesCard />
          </FadeIn>
        </TabsContent>
        <TabsContent value="appearance">
          <FadeIn className="max-w-2xl">
            <AppearanceCard />
          </FadeIn>
        </TabsContent>
        <TabsContent value="security">
          <FadeIn className="grid max-w-2xl gap-6">
            <EmailForm profile={profile} />
            <PasswordForm />
          </FadeIn>
        </TabsContent>
      </Tabs>
    </>
  );
}
