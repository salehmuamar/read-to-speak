import { Suspense } from "react";
import { getAllUnitsServer } from "@/data/curriculum";
import { HomeClient } from "@/components/HomeClient";

async function HomeContent() {
  const units = await getAllUnitsServer();
  return <HomeClient units={units} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-stone-500">
          Loading Read to Speak levels...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
