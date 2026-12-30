import type { Metadata } from "next";
import { ProfileDetails } from "@/components/profile/ProfileDetails";

export const metadata: Metadata = { title: "Profile details" };

export default function ProfilePage() {
  return <ProfileDetails />;
}
