"use client";

import { useState, useActionState } from "react";
import { createCommitment, type CommitmentState } from "@/actions/commitments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  CATEGORY_LABELS,
  MIN_DURATION_DAYS,
  MAX_DURATION_DAYS,
} from "@/lib/constants";

const steps = ["What", "Category", "Duration"] as const;

export function CommitmentForm() {
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [duration, setDuration] = useState(7);
  const [state, formAction, pending] = useActionState<CommitmentState, FormData>(
    createCommitment,
    {}
  );

  const canAdvance = () => {
    if (step === 0) return title.trim().length >= 3;
    if (step === 1) return category !== "";
    return true;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-center">
          <span className="text-sm text-muted-foreground">
            Step {step + 1} of {steps.length}
          </span>
          <br />
          New Commitment
        </CardTitle>
        <div className="flex gap-1 mt-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {state.error && (
          <p className="text-sm text-destructive text-center mb-4">{state.error}</p>
        )}

        <form action={formAction}>
          <input type="hidden" name="title" value={title} />
          <input type="hidden" name="category" value={category} />
          <input type="hidden" name="duration_days" value={duration} />

          {step === 0 && (
            <div className="space-y-4">
              <Label htmlFor="title">What are you committing to?</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Apply to 5 jobs daily"
                maxLength={100}
                autoFocus
              />
              <p className="text-xs text-muted-foreground">{title.length}/100</p>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <Label>Choose a category</Label>
              <div className="grid grid-cols-2 gap-3">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg border-2 p-4 text-center transition-colors ${
                      category === cat
                        ? "border-primary bg-primary/5"
                        : "border-muted hover:border-muted-foreground/30"
                    }`}
                  >
                    <div className="text-2xl mb-1">{CATEGORY_EMOJI[cat]}</div>
                    <div className="text-sm font-medium">{CATEGORY_LABELS[cat]}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <Label htmlFor="duration">How many days?</Label>
              <Select
                value={String(duration)}
                onValueChange={(v) => setDuration(Number(v))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from(
                    { length: MAX_DURATION_DAYS - MIN_DURATION_DAYS + 1 },
                    (_, i) => i + MIN_DURATION_DAYS
                  ).map((d) => (
                    <SelectItem key={d} value={String(d)}>
                      {d} days
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="rounded-lg bg-muted p-4 space-y-2">
                <p className="text-sm font-medium">Summary</p>
                <p className="text-sm text-muted-foreground">
                  &ldquo;{title}&rdquo; for {duration} days
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-6">
            {step > 0 && (
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setStep(step - 1)}
              >
                Back
              </Button>
            )}
            {step < steps.length - 1 ? (
              <Button
                type="button"
                className="flex-1"
                onClick={() => setStep(step + 1)}
                disabled={!canAdvance()}
              >
                Next
              </Button>
            ) : (
              <Button type="submit" className="flex-1" disabled={pending}>
                {pending ? "Creating..." : "Start Commitment"}
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
