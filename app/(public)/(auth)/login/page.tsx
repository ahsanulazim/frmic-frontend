import LoginForm from "@/components/auth/LoginForm";
import { NOINDEX_ROBOTS } from "@/lib/seo";
import { Metadata } from "next";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Login",
    template: "%s | Framic",
  },
  robots: NOINDEX_ROBOTS,
};

const LoginPage = () => {
  return <LoginForm />;
};

export default LoginPage;
