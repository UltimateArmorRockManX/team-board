-- ISO date-only string: existing tasks remain undated.
ALTER TABLE "Task" ADD COLUMN "dueDate" TEXT;
