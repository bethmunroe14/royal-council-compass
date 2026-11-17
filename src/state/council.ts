import { useMemo } from "react";
import { useAppData } from "./app-data";
import { buildRoster, type CouncilMember } from "@/features/council/roster";

export function useCouncil() {
  const { data } = useAppData();
  const { personas, councilOrder, councilArchived } = data.custom;
  return useMemo(() => {
    const all = buildRoster({ personas, councilOrder, councilArchived });
    const byId = new Map(all.map((m) => [m.id, m]));
    return {
      all,
      active: all.filter((m) => !m.archived),
      archived: all.filter((m) => m.archived),
      get: (id: string): CouncilMember | undefined => byId.get(id),
    };
  }, [personas, councilOrder, councilArchived]);
}
