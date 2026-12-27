import RegisterForm from "@/components/auth/RegisterForm";
import { NOINDEX_ROBOTS } from "@/lib/seo";
import { Metadata } from "next";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Register",
    template: "%s | Framic",
  },
  robots: NOINDEX_ROBOTS,
};

const RegisterPage = () => {
  return <RegisterForm />;
};

export default RegisterPage;
