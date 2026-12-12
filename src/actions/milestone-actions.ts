"use server";

import { paths } from "@/app/paths";
import { ForbiddenError } from "@/lib/error";
import { createMilestoneSchema, updateMilestoneSchema } from "@/lib/schemas/milestones";
import { createMilestone, deleteMilestone, updateMilestone } from "@/server/dal/milestones";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import z from "zod";

export const createMilestoneAction = async (projectId: string, input: any) => {
  const parsedProjectId = z.string().min(2).max(100).safeParse(projectId);
  const parsedSchema = createMilestoneSchema.safeParse(input);
  if (!parsedProjectId.success || !parsedSchema.success)
    return { error: "Invalid inputs" };

  try {
    const milestone = await createMilestone(
      parsedProjectId.data,
      parsedSchema.data,
    );
    revalidatePath(paths.product.projectsPage());
    return milestone;
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return { error: error.message };
    }
    return { error: "Not allowed" };
  }
};

export const updateMilestoneAction = async (
  id: string,
  projectId: string,
  input: any,
) => {
  const parsedId = z.string().min(2).max(100).safeParse(id);
  const parsedProjectId = z.string().min(2).max(100).safeParse(projectId);
  const parsedSchema = updateMilestoneSchema.safeParse(input);
  if (!parsedId.success || !parsedProjectId.success || !parsedSchema.success)
    return { error: "Invalid inputs" };

  try {
    const milestone = await updateMilestone(
      parsedId.data,
      parsedProjectId.data,
      parsedSchema.data,
    );
    revalidatePath(paths.product.projectsPage());
    return milestone;
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ForbiddenError) {
      return { error: error.message };
    }
    return { error: "Not allowed" };
  }
};

export const deleteMilestoneAction = async (id: string) => {
  const parsedId = z.string().min(2).max(100).safeParse(id);
  if (!parsedId.success) return { error: "Invalid input" };
  try {
    const deleted = await deleteMilestone(id);
    revalidatePath(paths.product.projectsPage());
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ForbiddenError) return { error: error.message };
    return { error: "Not allowed" };
  }
};
