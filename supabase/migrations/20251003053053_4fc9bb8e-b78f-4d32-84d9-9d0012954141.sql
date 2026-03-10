-- Add seconded_by column to comments table to track who seconded each comment
ALTER TABLE public.comments ADD COLUMN seconded_by UUID[];

-- Set default empty array for existing records
UPDATE public.comments SET seconded_by = '{}' WHERE seconded_by IS NULL;

-- Make sure it's not null for future inserts
ALTER TABLE public.comments ALTER COLUMN seconded_by SET DEFAULT '{}';