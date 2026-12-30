import type { Metadata } from "next";
import { Addresses } from "@/components/profile/Addresses";

export const metadata: Metadata = { title: "Addresses" };

export default function AddressesPage() {
  return <Addresses />;
}
