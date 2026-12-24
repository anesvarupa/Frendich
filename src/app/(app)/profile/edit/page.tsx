import { redirect } from "next/navigation";

export default function EditProfileRedirectPage() {
  redirect("/profile?edit=1");
}
