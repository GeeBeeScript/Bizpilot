"use server";

import { appPaths, paths } from "@/app/paths";
import { ForbiddenError } from "@/lib/error";
import {
  createProjectSchema,
  updateProjectSchema,
} from "@/lib/schemas/projects";
import {
  archiveProjects,
  createProject,
  updateProject,
} from "@/server/dal/project";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import z from "zod";

export const createProjectAction = async (input: any) => {
  const parsed = createProjectSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid inputs" };
  try {
    const project = await createProject(parsed.data);
    revalidatePath(paths.product.projectsPage());
    return project;
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ForbiddenError) {
      return { error: error.message };
    }
    return { error: "Not allowed" };
  }
};

export const updateProjectAction = async (
  id: string,
  data: unknown,
) => {
  const parsedSchema = updateProjectSchema.safeParse(data);
  const parsedId = z.string().min(2).max(100).safeParse(id);
  if (!parsedSchema.success || !parsedId.success)
    return { error: "Invalid inputs" };
  try {
    const update = await updateProject(parsedId.data, parsedSchema.data);
    revalidatePath(paths.product.projectsPage());
    return update;
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ForbiddenError) {
      return { error: error.message };
    }
    return { error: "Not allowed" };
  }
};

export const archiveProjectAction = async (id: string) => {
  const parsedId = z.string().min(2).max(100).safeParse(id);
  if (!parsedId.success) return { error: "Invalid input" };
  try {
    const project = await archiveProjects(id);
    revalidatePath(paths.product.projectsPage());
    return project;
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ForbiddenError) {
      return { error: error.message };
    }
    return { error: "Not allowed" };
  }
};
