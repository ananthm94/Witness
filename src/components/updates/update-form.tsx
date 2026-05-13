"use client";

import { useActionState, useRef, useEffect } from "react";
import { createUpdate, type UpdateState } from "@/actions/updates";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MAX_UPDATE_LENGTH } from "@/lib/constants";

interface UpdateFormProps {
  commitmentId: string;
  dayNumber: number;
}

export function UpdateForm({ commitmentId, dayNumber }: UpdateFormProps) {
  const [state, formAction, pending] = useActionState<UpdateState, FormData>(createUpdate, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Day {dayNumber} Update</CardTitle>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={formAction} className="space-y-3">
          <input type="hidden" name="commitment_id" value={commitmentId} />
          <input type="hidden" name="day_number" value={dayNumber} />
          {state.error && (
            <p className="text-sm text-destructive">{state.error}</p>
          )}
          {state.success && (
            <p className="text-sm text-green-600">Update posted!</p>
          )}
          <Textarea
            name="content"
            placeholder="What did you accomplish today?"
            maxLength={MAX_UPDATE_LENGTH}
            rows={3}
            required
          />
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">
              Max {MAX_UPDATE_LENGTH} characters
            </span>
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "Posting..." : "Post Update"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
