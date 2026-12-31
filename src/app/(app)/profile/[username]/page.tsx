import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/profile-view";

export async function generateMetadata({ params }: PageProps<"/profile/[username]">): Promise<Metadata> {
  return { title: `@${(await params).username}` };
}

export default async function ProfilePage({ params }: PageProps<"/profile/[username]">) {
  return <ProfileView username={(await params).username} />;
}
