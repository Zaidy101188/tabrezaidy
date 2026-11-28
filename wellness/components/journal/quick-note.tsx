"use client";

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import type { Mood } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { MoodSelector } from "@/components/ui/controls";
import { useWellness } from "@/hooks/useWellness";
import { useToast } from "@/components/ui/toast";
import { todayKey, uid } from "@/lib/utils";

export function QuickNoteDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { upsert } = useWellness();
  const toast = useToast();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<Mood>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (open) {
      setTitle("");
      setBody("");
      setMood(undefined);
      setError(undefined);
    }
  }, [open]);

  const save = () => {
    if (!body.trim()) return setError("Write a few words first — even one line is enough.");
    const now = new Date().toISOString();
    upsert("journal", { id: uid("jr"), date: todayKey(), title: title || undefined, body: body.trim(), moodTags: mood ? [mood] : [], symptomTags: [], topics: [], createdAt: now, updatedAt: now });
    toast("Note saved to your journal");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add a note"
      description={
        <span className="inline-flex items-center gap-1.5">
          <Lock aria-hidden className="h-3.5 w-3.5" /> Private to you. Saved in your journal.
        </span>
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>Save note</Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label="Title" optional>
          {(p) => <Input value={title} onChange={(e) => setTitle(e.target.value)} {...p} />}
        </Field>
        <Field label="Note" error={error}>
          {(p) => <Textarea data-autofocus value={body} onChange={(e) => setBody(e.target.value)} placeholder="What would you like to remember about today?" {...p} />}
        </Field>
        <MoodSelector value={mood} onChange={setMood} label="Mood (optional)" />
      </div>
    </Dialog>
  );
}
