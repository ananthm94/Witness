"use client";

import { useState, useTransition } from "react";
import { UserPlus, Link as LinkIcon, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createInviteLink, inviteByUsername } from "@/actions/witnesses";

interface InviteDialogProps {
  commitmentId: string;
}

export function InviteDialog({ commitmentId }: InviteDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [inviteLink, setInviteLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleGenerateLink = () => {
    startTransition(async () => {
      setError("");
      const result = await createInviteLink(commitmentId);
      if (result.error) {
        setError(result.error);
      } else if (result.code) {
        const url = `${window.location.origin}/invite/${result.code}`;
        setInviteLink(url);
      }
    });
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInviteByUsername = () => {
    startTransition(async () => {
      setError("");
      setSuccess("");
      const result = await inviteByUsername(commitmentId, username);
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess("Invitation sent!");
        setUsername("");
        setTimeout(() => setOpen(false), 1500);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" className="w-full" />}>
        <UserPlus className="mr-2 h-4 w-4" />
        Invite a Witness
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Invite a Witness</DialogTitle>
          <DialogDescription>
            Ask a friend to witness your commitment and cheer you on.
          </DialogDescription>
        </DialogHeader>

        {error && <p className="text-sm text-destructive">{error}</p>}
        {success && <p className="text-sm text-green-600">{success}</p>}

        <Tabs defaultValue="username">
          <TabsList className="w-full">
            <TabsTrigger value="username" className="flex-1">
              By Username
            </TabsTrigger>
            <TabsTrigger value="link" className="flex-1">
              By Link
            </TabsTrigger>
          </TabsList>

          <TabsContent value="username" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="witness-username">Username</Label>
              <Input
                id="witness-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter their username"
              />
            </div>
            <Button
              onClick={handleInviteByUsername}
              disabled={isPending || username.length < 3}
              className="w-full"
            >
              <UserPlus className="mr-2 h-4 w-4" />
              {isPending ? "Sending..." : "Send Invite"}
            </Button>
          </TabsContent>

          <TabsContent value="link" className="space-y-4 mt-4">
            {inviteLink ? (
              <div className="space-y-2">
                <Label>Share this link</Label>
                <div className="flex gap-2">
                  <Input value={inviteLink} readOnly className="text-xs" />
                  <Button size="icon" variant="outline" onClick={handleCopy}>
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                onClick={handleGenerateLink}
                disabled={isPending}
                className="w-full"
              >
                <LinkIcon className="mr-2 h-4 w-4" />
                {isPending ? "Generating..." : "Generate Invite Link"}
              </Button>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
