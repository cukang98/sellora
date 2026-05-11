import { SignUp } from "@clerk/nextjs";
import { AuthShell, authClerkElements } from "@/app/(storefront)/_components/AuthShell";

export default function SignUpPage() {
  return (
    <AuthShell copy="Create an account to track orders, save addresses, and check out faster.">
      <SignUp appearance={{ elements: authClerkElements }} signInUrl="/sign-in" />
    </AuthShell>
  );
}
