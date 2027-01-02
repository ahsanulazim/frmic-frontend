import VerifyEmailForm from "@/components/auth/VerifyEmailForm";
import { getDefaultRouteForRole } from "@/lib/auth-role";
import { NOINDEX_ROBOTS } from "@/lib/seo";
import { requireServerUser } from "@/lib/server-auth";
import { Metadata } from "next";
import { redirect } from "next/navigation";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Verify Email",
    template: "%s | Framic",
  },
  robots: NOINDEX_ROBOTS,
};

const VerifyEmailPage = async () => {
  const user = await requireServerUser();

  if (user.emailVerified) {
    redirect(getDefaultRouteForRole(user.role));
  }

  return <VerifyEmailForm email={user.email} />;
};

export default VerifyEmailPage;
