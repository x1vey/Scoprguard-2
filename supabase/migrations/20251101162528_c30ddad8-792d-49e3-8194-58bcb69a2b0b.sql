-- Step 1: Add new enum values (must be in separate transaction)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'pipeline' AND enumtypid = 'project_type'::regtype) THEN
    ALTER TYPE project_type ADD VALUE 'pipeline';
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'client_subproject' AND enumtypid = 'project_type'::regtype) THEN
    ALTER TYPE project_type ADD VALUE 'client_subproject';
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'worker_subproject' AND enumtypid = 'project_type'::regtype) THEN
    ALTER TYPE project_type ADD VALUE 'worker_subproject';
  END IF;
END $$;