import type { CefrLevel, UnitData } from "@/types/curriculum";
import { BUILTIN_UNITS } from "./units";
import { EXTENDED_BUILTIN_UNITS } from "./units-part2";
import { listCustomUnits } from "@/db/client";

function getAllBuiltinUnits(): UnitData[] {
  return [...BUILTIN_UNITS, ...EXTENDED_BUILTIN_UNITS];
}

export function getAllUnitsServer(): UnitData[] {
  let custom: UnitData[] = [];
  try {
    custom = listCustomUnits();
  } catch {
    custom = [];
  }
  return [...getAllBuiltinUnits(), ...custom];
}

export function getUnitsByLevelServer(level: CefrLevel): UnitData[] {
  return getAllUnitsServer().filter((unit) => unit.level === level);
}

export function getUnitByIdServer(unitId: string): UnitData | null {
  return getAllUnitsServer().find((unit) => unit.id === unitId) ?? null;
}

export function getBuiltinUnitById(unitId: string): UnitData | null {
  return getAllBuiltinUnits().find((unit) => unit.id === unitId) ?? null;
}
