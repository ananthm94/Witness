-- Helper: check if the current user has a pending invite for a commitment
create or replace function public.has_pending_invite(p_commitment_id uuid)
returns boolean as $$
  select exists (
    select 1 from public.witness_invites
    where commitment_id = p_commitment_id
    and (invitee_id = auth.uid() or invitee_id is null)
    and status = 'pending'
  );
$$ language sql security definer stable set search_path = public;

-- Allow invitees to view the commitment they're invited to
drop policy "Users can view own commitments" on commitments;

create policy "Users can view accessible commitments"
  on commitments for select using (
    auth.uid() = user_id
    or public.is_witness_of(id)
    or public.has_pending_invite(id)
  );

-- Allow invitees to view updates for commitments they're invited to
drop policy "Users can view updates for accessible commitments" on commitment_updates;

create policy "Users can view updates for accessible commitments"
  on commitment_updates for select using (
    auth.uid() = user_id
    or public.is_witness_of(commitment_id)
    or public.has_pending_invite(commitment_id)
  );

-- Replace the witnesses insert policy to also allow invitees to accept
drop policy "Commitment owners can create witnesses" on witnesses;

create policy "Authorized users can create witnesses"
  on witnesses for insert with check (
    public.owns_commitment(commitment_id)
    or (witness_user_id = auth.uid() and public.has_pending_invite(commitment_id))
  );
