"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

interface Selection {
  active: number;
  allSkills: boolean;
  selectProject: (index: number) => void;
  showAll: () => void;
}

const ProjectContext = createContext<Selection | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [allSkills, setAllSkills] = useState(false);
  const selectProject = useCallback((index: number) => {
    setActive(index);
    setAllSkills(false);
  }, []);

  return (
    <ProjectContext.Provider value={{ active, allSkills, selectProject, showAll: () => setAllSkills(true) }}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjectSelection() {
  const selection = useContext(ProjectContext);
  if (!selection) throw new Error("ProjectProvider is missing");
  return selection;
}
