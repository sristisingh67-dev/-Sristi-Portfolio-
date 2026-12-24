"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

interface Selection {
  initialWork?: number;
  active: number;
  allSkills: boolean;
  selectProject: (index: number) => void;
  showAll: () => void;
}

const ProjectContext = createContext<Selection | null>(null);

export function ProjectProvider({ children, initialWork }: { children: ReactNode; initialWork?: number }) {
  const [active, setActive] = useState(initialWork ?? 0);
  const [allSkills, setAllSkills] = useState(initialWork === undefined);
  const selectProject = useCallback((index: number) => {
    setActive(index);
    setAllSkills(false);
  }, []);

  const showAll = useCallback(() => setAllSkills(true), []);
  return (
    <ProjectContext.Provider value={{ initialWork, active, allSkills, selectProject, showAll }}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjectSelection() {
  const selection = useContext(ProjectContext);
  if (!selection) throw new Error("ProjectProvider is missing");
  return selection;
}
