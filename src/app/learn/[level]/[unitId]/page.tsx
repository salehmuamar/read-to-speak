import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getUnitByIdServer, getUnitsByLevelServer } from "@/data/curriculum";
import { UnitWorkspace } from "@/components/UnitWorkspace";

async function UnitPageInner({
  params,
}: {
  params: Promise<{ level: string; unitId: string }>;
}) {
  const { unitId } = await params;
  const decodedId = decodeURIComponent(unitId);
  const unit = await getUnitByIdServer(decodedId);

  if (!unit) {
    notFound();
  }

  const siblingUnits = await getUnitsByLevelServer(unit.level);
  return <UnitWorkspace unit={unit} siblingUnits={siblingUnits} />;
}

export default function UnitPage(props: {
  params: Promise<{ level: string; unitId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-stone-500">
          Loading unit workspace...
        </div>
      }
    >
      <UnitPageInner params={props.params} />
    </Suspense>
  );
}
