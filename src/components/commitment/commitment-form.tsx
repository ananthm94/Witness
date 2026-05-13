"use client";

import { useState, useActionState } from "react";
import { createCommitment, type CommitmentState } from "@/actions/commitments";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  CATEGORY_LABELS,
  type Category,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

const DURATION_OPTIONS = [3, 5, 7, 10, 14] as const;

const STEP_TITLES = [
  "What will you commit to?",
  "Pick a category",
  "Choose your duration",
] as const;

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
    <Card className="overflow-hidden">
      {/* Progress bar */}
      <div className="flex gap-1.5 px-6 pt-6">
        {STEP_TITLES.map((_, i) => (
          <div
            key={i}
            className="h-1.5 flex-1 rounded-full transition-all duration-300"
            style={{
              background: i <= step
                ? "hsl(var(--primary))"
                : "hsl(var(--muted))",
              transform: i === step ? "scaleY(1.3)" : "scaleY(1)",
            }}
          />
        ))}
      </div>

      {/* Step indicator */}
      <div className="px-6 pt-5 pb-1 text-center">
        <p className="text-xs font-medium text-muted-foreground tracking-wide uppercase">
          Step {step + 1} of {STEP_TITLES.length}
        </p>
        <h2 className="text-xl font-semibold mt-1">{STEP_TITLES[step]}</h2>
      </div>

      <CardContent className="pt-4 pb-6">
        {state.error && (
          <p className="text-sm text-destructive text-center mb-4">{state.error}</p>
        )}

        <form action={formAction}>
          <input type="hidden" name="title" value={title} />
          <input type="hidden" name="category" value={category} />
          <input type="hidden" name="duration_days" value={duration} />

          {/* Step 1: Title input */}
          {step === 0 && (
            <div className="space-y-5">
              <p className="text-sm text-muted-foreground text-center">
                Make it specific and actionable
              </p>
              <div className="relative">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Apply to 5 jobs daily"
                  maxLength={100}
                  autoFocus
                  className={cn(
                    "w-full rounded-xl border-2 bg-background px-4 py-4 text-lg",
                    "placeholder:text-muted-foreground/50",
                    "focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20",
                    "transition-all duration-200",
                    title.trim().length >= 3
                      ? "border-primary/40"
                      : "border-muted"
                  )}
                />
              </div>
              <div className="flex justify-between items-center px-1">
                <p className="text-xs text-muted-foreground">
                  {title.length === 0
                    ? "At least 3 characters"
                    : `${title.length}/100`}
                </p>
                {title.trim().length >= 3 && (
                  <span className="text-xs text-primary font-medium">
                    Looking good
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Category picker */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      "group relative rounded-2xl border-2 p-5 text-center",
                      "transition-all duration-200",
                      category === cat
                        ? "border-primary bg-primary/5 shadow-sm scale-[1.02]"
                        : "border-muted hover:border-muted-foreground/30 hover:bg-muted/50"
                    )}
                  >
                    <div
                      className={cn(
                        "text-4xl mb-2 transition-transform duration-200",
                        category === cat ? "scale-110" : "group-hover:scale-105"
                      )}
                    >
                      {CATEGORY_EMOJI[cat as Category]}
                    </div>
                    <div className="text-sm font-medium">
                      {CATEGORY_LABELS[cat as Category]}
                    </div>
                    {category === cat && (
                      <div className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                        <svg className="h-3 w-3 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Duration picker */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex gap-2 justify-center">
                {DURATION_OPTIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className={cn(
                      "flex flex-col items-center rounded-xl border-2 px-4 py-3 min-w-[56px]",
                      "transition-all duration-200",
                      duration === d
                        ? "border-primary bg-primary text-primary-foreground shadow-sm scale-105"
                        : "border-muted hover:border-muted-foreground/30 hover:bg-muted/50"
                    )}
                  >
                    <span className="text-lg font-bold">{d}</span>
                    <span className={cn(
                      "text-[10px] uppercase tracking-wider font-medium",
                      duration === d ? "text-primary-foreground/80" : "text-muted-foreground"
                    )}>
                      days
                    </span>
                  </button>
                ))}
              </div>

              {/* Summary card */}
              <div className="rounded-2xl border bg-muted/30 p-5 space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Your commitment
                </p>
                <p className="text-base font-semibold leading-snug">
                  &ldquo;{title}&rdquo;
                </p>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-base">{CATEGORY_EMOJI[category as Category]}</span>
                    {CATEGORY_LABELS[category as Category]}
                  </span>
                  <span className="text-muted-foreground/30">|</span>
                  <span>{duration} days</span>
                </div>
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
            {step < STEP_TITLES.length - 1 ? (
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
