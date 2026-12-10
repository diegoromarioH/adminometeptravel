-- Existing unpublished listings include drafts and remain available to administrators.
alter table public.accommodations
  add column archived_at timestamptz,
  add constraint accommodations_archive_unpublished
    check (archived_at is null or active is false);
