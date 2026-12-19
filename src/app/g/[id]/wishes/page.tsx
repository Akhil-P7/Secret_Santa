"use client";

import { ExternalLink, Lock, Pencil, Plus, Trash2 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import AddressForm from "@/components/AddressForm";
import BudgetVote from "@/components/BudgetVote";
import Button from "@/components/Button";
import Card from "@/components/Card";
import ConfirmDialog from "@/components/Dialog";
import { useGroupContext } from "@/components/GroupShell";
import Input, { TextArea } from "@/components/Input";
import PriceTag from "@/components/PriceTag";
import Screen, { SectionTitle } from "@/components/Screen";
import { EmptyState, ErrorState, InlineError, Skeleton } from "@/components/States";
import { SnowyScene } from "@/components/art";
import { api } from "@/lib/api";
import { friendlyMessage, isApiError } from "@/lib/errors";
import { formatInr, storeName } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import type { Group, Wish } from "@/lib/types";

const TITLE_MAX = 100;

type Draft = { rank: number; title: string; price: string; url: string; notes: string };
type DraftErrors = Partial<Record<"title" | "price" | "url" | "notes", string>>;

/** Accepts "amazon.in/dp/…" by adding https://; refuses http:// (the API is HTTPS only). */
function normaliseUrl(raw: string): { url: string | null; error?: string } {
  const v = raw.trim();
  if (!v) return { url: null };
  if (/^http:\/\//i.test(v)) return { url: null, error: "Use the https:// version of the link." };
  const withScheme = /^https:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withScheme);
    if (!u.hostname.includes(".")) throw new Error("no host");
    return { url: u.toString() };
  } catch {
    return { url: null, error: "That doesn't look like a link. Copy it from the store's Share button." };
  }
}

function WishForm({
  group,
  budget,
  initial,
  mode,
  onDone,
  onCancel,
}: {
  group: Group;
  budget: number;
  initial: Draft;
  mode: "create" | "edit";
  onDone: () => void;
  onCancel?: () => void;
}) {
  const [d, setD] = useState<Draft>(initial);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const editing = mode === "edit";
  const price = Number(d.price);
  const over = d.price !== "" && Number.isFinite(price) && price > budget;

  const set = (k: keyof Draft, v: string) => {
    setD(prev => ({ ...prev, [k]: v }));
    if (k in errors) setErrors(e => ({ ...e, [k]: undefined }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: DraftErrors = {};
    const title = d.title.trim();
    if (!title) next.title = "Tell your Santa what you'd love.";
    else if (title.length > TITLE_MAX) next.title = `Keep it under ${TITLE_MAX} characters.`;
    if (!d.price) next.price = "Add the price you see in the store.";
    else if (!Number.isInteger(price) || price <= 0) next.price = "Enter a whole amount in rupees.";
    else if (price > budget) next.price = `That's above the group budget of ${formatInr(budget)}.`;
    const link = normaliseUrl(d.url);
    if (link.error) next.url = link.error;
    if (d.notes.length > 300) next.notes = "Keep notes under 300 characters.";
    setErrors(next);
    const first = (["title", "price", "url", "notes"] as const).find(k => next[k]);
    if (first) {
      document.getElementById(`wish-${first}`)?.focus();
      return;
    }
    setBusy(true);
    setError(null);
    const wish = { rank: d.rank, title, priceInr: price, url: link.url, notes: d.notes.trim() || null };
    try {
      if (editing) await api.updateWish({ groupId: group.id, wish });
      else await api.createWish({ groupId: group.id, wish });
      onDone();
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4" aria-label={editing ? `Edit wish ${d.rank}` : "Add a wish"}>
      <Input
        id="wish-title"
        label={editing ? `Wish ${d.rank}` : "What's on your wishlist?"}
        placeholder="e.g. Cosy socks, a good book…"
        value={d.title}
        maxLength={TITLE_MAX}
        counter={{ value: d.title.length, max: TITLE_MAX }}
        error={errors.title}
        onChange={e => set("title", e.target.value)}
        autoComplete="off"
      />
      <Input
        id="wish-price"
        label="Price"
        prefix="₹"
        inputMode="numeric"
        pattern="[0-9]*"
        placeholder="e.g. 499"
        value={d.price}
        error={errors.price ?? (over ? `That's above the group budget of ${formatInr(budget)}.` : undefined)}
        hint={`Group budget: up to ${formatInr(budget)}`}
        onChange={e => set("price", e.target.value.replace(/[^\d]/g, ""))}
      />
      <Input
        id="wish-url"
        label="Product link"
        optional
        type="url"
        inputMode="url"
        placeholder="https://"
        value={d.url}
        error={errors.url}
        hint="Paste a link from Amazon, Flipkart, Myntra…"
        onChange={e => set("url", e.target.value)}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <TextArea
        id="wish-notes"
        label="Notes"
        optional
        rows={2}
        placeholder="Size, colour, “I already have the blue one”"
        value={d.notes}
        maxLength={300}
        error={errors.notes}
        onChange={e => set("notes", e.target.value)}
      />
      <InlineError error={error} context={{ budget }} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={busy} className="flex-1 sm:flex-none">
          {editing ? "Save changes" : "Save wish"}
        </Button>
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

function WishCard({
  wish,
  budget,
  canEdit,
  onEdit,
  onDelete,
}: {
  wish: Wish;
  budget: number;
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="frosted grid gap-3 p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-glacier text-[15px] font-bold text-white" aria-hidden="true">
          {wish.rank}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold break-words">
            <span className="sr-only">Wish {wish.rank}: </span>
            {wish.title}
          </h3>
          <p>
            <PriceTag amount={wish.priceInr} budget={budget} />
          </p>
          {wish.notes && <p className="mt-1 text-[15px] text-slate break-words">{wish.notes}</p>}
          {wish.url && (
            <a
              href={wish.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 flex w-fit min-h-11 items-center gap-1.5 font-bold text-glacier underline-offset-4 hover:underline"
            >
              <ExternalLink aria-hidden="true" className="size-4" />
              View on {storeName(wish.url)}
            </a>
          )}
        </div>
      </div>
      {wish.lockedBySanta ? (
        <p className="flex items-center gap-2 rounded-2xl bg-ice-100 px-4 py-2.5 text-[15px] font-bold text-glacier-deep">
          <Lock aria-hidden="true" className="size-4" />
          Your Santa is on it! This one can&apos;t be changed now.
        </p>
      ) : (
        canEdit && (
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={onEdit} icon={<Pencil aria-hidden="true" className="size-4" />}>
              Edit<span className="sr-only"> wish {wish.rank}</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={onDelete} icon={<Trash2 aria-hidden="true" className="size-4" />} className="!text-berry hover:!bg-berry/8">
              Remove<span className="sr-only"> wish {wish.rank}</span>
            </Button>
          </div>
        )
      )}
    </li>
  );
}

function Wishlist({ group }: { group: Group }) {
  const wishes = useApi(`wishes:${group.id}`, () => api.listMyWishes({ groupId: group.id }));
  const [editing, setEditing] = useState<Wish | null>(null);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Wish | null>(null);
  const [removeState, setRemoveState] = useState<{ busy: boolean; error: string | null }>({ busy: false, error: null });
  const [formKey, setFormKey] = useState(0);
  const listRef = useRef<HTMLHeadingElement>(null);

  const budget = group.budgetInr ?? group.budgetMaxInr;
  const canEdit = group.status !== "REVEALED";
  const list = wishes.data ?? [];
  const freeRank = [1, 2, 3].find(r => !list.some(w => w.rank === r));
  const showAdd = canEdit && !editing && freeRank !== undefined && (adding || list.length === 0);

  function refresh() {
    // Wish ids change after an edit (api.md), so always re-read the list.
    setEditing(null);
    setAdding(false);
    setFormKey(k => k + 1);
    wishes.reload();
    listRef.current?.focus();
  }

  async function confirmRemove() {
    if (!removing) return;
    setRemoveState({ busy: true, error: null });
    try {
      await api.deleteWish({ groupId: group.id, rank: removing.rank });
      setRemoving(null);
      setRemoveState({ busy: false, error: null });
      refresh();
    } catch (e) {
      setRemoveState({ busy: false, error: friendlyMessage(e) });
      if (isApiError(e) && e.code === "WISH_LOCKED") wishes.reload();
    }
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-end justify-between gap-3">
        <h2 ref={listRef} tabIndex={-1} className="font-display text-xl leading-7 font-semibold outline-none">
          Your wishes <span className="font-sans text-[15px] font-bold text-slate tabular">{wishes.data ? `${list.length} of 3` : ""}</span>
        </h2>
      </div>

      {wishes.error && !wishes.data ? (
        <ErrorState error={wishes.error} onRetry={wishes.reload} title="We couldn't load your wishes" />
      ) : !wishes.data ? (
        <div role="status" className="grid gap-3">
          <span className="sr-only">Loading your wishes…</span>
          <Skeleton className="h-28 rounded-[22px]" />
          <Skeleton className="h-28 rounded-[22px]" />
        </div>
      ) : (
        <>
          {list.length > 0 && (
            <ol className="grid gap-3">
              {list.map(w =>
                editing?.id === w.id ? (
                  <li key={w.id} className="frosted p-5">
                    <WishForm
                      group={group}
                      budget={budget}
                      initial={{ rank: w.rank, title: w.title, price: String(w.priceInr), url: w.url ?? "", notes: w.notes ?? "" }}
                      mode="edit"
                      onDone={refresh}
                      onCancel={() => setEditing(null)}
                    />
                  </li>
                ) : (
                  <WishCard
                    key={w.id}
                    wish={w}
                    budget={budget}
                    canEdit={canEdit && !editing}
                    onEdit={() => {
                      setAdding(false);
                      setEditing(w);
                    }}
                    onDelete={() => {
                      setRemoveState({ busy: false, error: null });
                      setRemoving(w);
                    }}
                  />
                ),
              )}
            </ol>
          )}

          {list.length === 0 && !canEdit && (
            <Card>
              <EmptyState title="No wishes this time">The exchange is over, so wishes can&apos;t be added.</EmptyState>
            </Card>
          )}

          {showAdd && (
            <Card>
              <WishForm
                key={formKey}
                group={group}
                budget={budget}
                initial={{ rank: freeRank!, title: "", price: "", url: "", notes: "" }}
                mode="create"
                onDone={refresh}
                onCancel={list.length > 0 ? () => setAdding(false) : undefined}
              />
            </Card>
          )}

          {canEdit && !showAdd && !editing && freeRank !== undefined && (
            <Button variant="secondary" onClick={() => setAdding(true)} icon={<Plus aria-hidden="true" className="size-4" />} className="justify-self-start">
              Add another wish
            </Button>
          )}
          {canEdit && freeRank === undefined && (
            <p className="text-[15px] text-slate">That&apos;s all three. Remove one to add something new.</p>
          )}
        </>
      )}

      <ConfirmDialog
        open={removing !== null}
        title="Remove this wish?"
        confirmLabel="Remove wish"
        confirmVariant="danger"
        busy={removeState.busy}
        error={removeState.error}
        onConfirm={confirmRemove}
        onClose={() => setRemoving(null)}
      >
        <p>
          &ldquo;{removing?.title}&rdquo; will disappear from your list. Your Santa won&apos;t see it any more.
        </p>
      </ConfirmDialog>
    </div>
  );
}

export default function WishesPage() {
  const { data: group } = useGroupContext();
  if (!group) return null;
  return (
    <Screen wide className="grid gap-5">
      <section aria-labelledby="wishes-title" className="frosted overflow-hidden !p-0">
        <SnowyScene height={150} snowman />
        <div className="px-5 pb-5 sm:px-7 sm:pb-6">
          <h1 id="wishes-title" className="font-display text-[28px] leading-[34px] font-semibold">
            What&apos;s on your wishlist?
          </h1>
          <p className="mt-1 text-slate">Tell your Secret Santa what you&apos;d love! Up to 3 wishes, most wanted first.</p>
        </div>
      </section>
      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <Wishlist group={group} />
        <div className="grid gap-5">
          {group.status === "OPEN" && <BudgetVote group={group} />}
          {group.exchangeMode === "SHIP" && group.status !== "REVEALED" && <AddressForm groupId={group.id} />}
          {group.exchangeMode === "IN_PERSON" && (
            <Card className="grid gap-1">
              <SectionTitle>Swapping in person</SectionTitle>
              <p className="text-slate">Gifts are handed over at your get-together, so there&apos;s no address to add.</p>
            </Card>
          )}
        </div>
      </div>
    </Screen>
  );
}
