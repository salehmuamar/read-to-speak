import type { CefrLevel, UnitData } from "@/types/curriculum";
import { BUILTIN_UNITS } from "./units";
import { EXTENDED_BUILTIN_UNITS } from "./units-part2";
import { listCustomUnits } from "@/db/client";

function getAllBuiltinUnits(): UnitData[] {
  return [...BUILTIN_UNITS, ...EXTENDED_BUILTIN_UNITS];
}

export async function getAllUnitsServer(userId?: number): Promise<UnitData[]> {
  let custom: UnitData[] = [];
  if (process.env.DATABASE_URL?.trim()) {
    try {
      custom = await listCustomUnits(userId !== undefined ? { userId } : undefined);
    } catch {
      custom = [];
    }
  }
  return [...getAllBuiltinUnits(), ...custom];
}

export async function getUnitsByLevelServer(
  level: CefrLevel,
  userId?: number,
): Promise<UnitData[]> {
  const all = await getAllUnitsServer(userId);
  return all.filter((unit) => unit.level === level);
}

export async function getUnitByIdServer(
  unitId: string,
  userId?: number,
): Promise<UnitData | null> {
  const all = await getAllUnitsServer(userId);
  return all.find((unit) => unit.id === unitId) ?? null;
}

export function getBuiltinUnitById(unitId: string): UnitData | null {
  return getAllBuiltinUnits().find((unit) => unit.id === unitId) ?? null;
}
