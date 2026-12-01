import { EmailLinkLanding } from "@/components/emailLinkLanding";

export default async function SignInWithLinkPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <EmailLinkLanding emailCode={code ?? ""} />
    </main>
  );
}
