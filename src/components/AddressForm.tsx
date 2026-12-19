"use client";

import { Check, Lock, MapPin, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { addressSchema } from "../../shared/schemas";
import { api } from "@/lib/api";
import { isApiError } from "@/lib/errors";
import { useApi } from "@/lib/hooks";
import type { Address } from "@/lib/types";
import Button from "./Button";
import Card from "./Card";
import Input from "./Input";
import { InlineError, Skeleton } from "./States";

const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

type Fields = Record<keyof Address, string>;
const empty: Fields = { recipientName: "", line1: "", line2: "", landmark: "", city: "", state: "", pinCode: "" };
const messages: Partial<Record<keyof Address, string>> = {
  recipientName: "Enter the name for the parcel.",
  line1: "Enter the flat, house or street.",
  city: "Enter the city.",
  state: "Enter the state.",
  pinCode: "Enter a six-digit PIN code.",
};

function toFields(a: Address | null | undefined): Fields {
  if (!a) return empty;
  return { ...empty, ...Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v ?? ""])) } as Fields;
}

export default function AddressForm({ groupId }: { groupId: string }) {
  const saved = useApi(`address:${groupId}`, () => api.getMyAddress({ groupId }));
  const [draft, setDraft] = useState<Fields | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Address, string>>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [done, setDone] = useState(false);

  const locked = isApiError(saved.error) && saved.error.code === "ADDRESS_LOCKED";
  const f = draft ?? toFields(saved.data);
  const set = (k: keyof Address, v: string) => {
    setDraft({ ...f, [k]: v });
    setDone(false);
    if (errors[k]) setErrors(e => ({ ...e, [k]: undefined }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const candidate = {
      recipientName: f.recipientName.trim(),
      line1: f.line1.trim(),
      line2: f.line2.trim() || null,
      landmark: f.landmark.trim() || null,
      city: f.city.trim(),
      state: f.state.trim(),
      pinCode: f.pinCode.trim(),
    };
    const parsed = addressSchema.safeParse(candidate);
    if (!parsed.success) {
      const next: typeof errors = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as keyof Address;
        next[k] ??= messages[k] ?? "Please check this field.";
      }
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) document.getElementById(`addr-${first}`)?.focus();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.saveAddress({ groupId, address: candidate });
      setDone(true);
      setDraft(null);
      saved.reload();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card as="section" aria-labelledby="address-title" className="grid gap-4">
      <div className="grid gap-1">
        <h2 id="address-title" className="flex items-center gap-2 font-display text-xl leading-7 font-semibold">
          <MapPin aria-hidden="true" className="size-5 text-glacier" />
          Delivery address
        </h2>
        <p className="flex items-start gap-2 rounded-2xl bg-ice-100 px-4 py-3 text-[15px] leading-[22px] text-midnight">
          <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-glacier-deep" />
          Only your Santa sees this, and it&apos;s deleted after reveal day. We never ask for your phone number.
        </p>
      </div>
      {locked ? (
        <p className="flex items-start gap-2 text-slate">
          <Lock aria-hidden="true" className="mt-1 size-4 shrink-0" />
          Your gift is already on its way, so the address can&apos;t change now. Contact the courier if you&apos;ve moved.
        </p>
      ) : saved.loading && !saved.data && !draft ? (
        <div role="status" className="grid gap-3">
          <span className="sr-only">Loading your address…</span>
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="grid gap-4">
          <Input id="addr-recipientName" label="Name on the parcel" autoComplete="name" value={f.recipientName} error={errors.recipientName} maxLength={100} onChange={e => set("recipientName", e.target.value)} />
          <Input id="addr-line1" label="Flat, house, street" autoComplete="address-line1" value={f.line1} error={errors.line1} maxLength={200} onChange={e => set("line1", e.target.value)} />
          <Input id="addr-line2" label="Area or locality" optional autoComplete="address-line2" value={f.line2} maxLength={200} onChange={e => set("line2", e.target.value)} />
          <Input id="addr-landmark" label="Landmark" optional placeholder="e.g. Opposite the metro station" value={f.landmark} maxLength={200} onChange={e => set("landmark", e.target.value)} />
          <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2">
            <Input id="addr-city" label="City" autoComplete="address-level2" value={f.city} error={errors.city} maxLength={100} onChange={e => set("city", e.target.value)} />
            <Input
              id="addr-pinCode"
              label="PIN code"
              inputMode="numeric"
              autoComplete="postal-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={f.pinCode}
              error={errors.pinCode}
              onChange={e => set("pinCode", e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
            />
          </div>
          <Input id="addr-state" label="State" list="india-states" autoComplete="address-level1" value={f.state} error={errors.state} maxLength={100} onChange={e => set("state", e.target.value)} />
          <datalist id="india-states">
            {STATES.map(s => (
              <option key={s} value={s} />
            ))}
          </datalist>
          <InlineError error={error} />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" loading={busy}>
              {saved.data ? "Update address" : "Save address"}
            </Button>
            <p role="status" className="font-bold text-pine">
              {done && (
                <span className="inline-flex items-center gap-1">
                  <Check aria-hidden="true" className="size-4" /> Address saved
                </span>
              )}
            </p>
          </div>
        </form>
      )}
    </Card>
  );
}
