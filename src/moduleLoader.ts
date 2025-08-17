import type { Module } from "./modules/index";

export type ModuleFactory = () => Promise<{ default: Module }>;

const allModules: Record<string, ModuleFactory> = {
  CFTV: () => import("./modules/CFTV/index.ts"),
  GPS: () => import("./modules/GPS/index.ts"),
};

export async function loadModules(
  activeModuleNames: string[]
): Promise<Module[]> {
  const modules: Module[] = [];
  for (const name of activeModuleNames) {
    if (allModules[name]) {
      const mod = await allModules[name]();
      modules.push(mod.default);
    }
  }
  return modules;
}
