import { cmsProjects } from "@/data/cms";
import type { Project } from "@/types/catalogue";

/**
 * Completed projects, documented and approved by the client, added by the business in WordPress.
 * Only published projects with a cover photograph are listed.
 */
export const getProjects = (): Project[] => cmsProjects();

export const getProject = (slug: string): Project | undefined => getProjects().find((p) => p.slug === slug);

export const projectHref = (slug: string) => `/projects/${slug}`;
