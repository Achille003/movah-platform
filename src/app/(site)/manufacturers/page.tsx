import type { Metadata } from "next";
import MakersList from "./MakersList";

export const metadata: Metadata = { title: "Manufacturers / メーカー一覧" };

export default function ManufacturersPage() {
  return <MakersList />;
}
