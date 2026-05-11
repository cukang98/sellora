import { SignIn } from "@clerk/nextjs";
import { AuthShell, authClerkElements } from "@/app/(storefront)/_components/AuthShell";

export default function SignInPage() {
  return (
    <AuthShell copy="Sign in to continue your shopping.">
      <SignIn appearance={{ elements: authClerkElements }} signUpUrl="/sign-up" />
    </AuthShell>
  );
}
