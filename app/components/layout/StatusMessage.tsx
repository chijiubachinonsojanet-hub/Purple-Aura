import type { ReactNode } from "react";
import { Button } from "~/components/ui/Button";
import { Container } from "~/components/ui/Container";
import { Eyebrow } from "~/components/ui/Eyebrow";

interface StatusMessageProps {
  code: string;
  title: string;
  detail: string;
  children?: ReactNode;
}

/** Shared layout for 404 and error states. */
export function StatusMessage({ code, title, detail, children }: StatusMessageProps) {
  return (
    <Container className="py-32 md:py-40">
      <Eyebrow>{code}</Eyebrow>
      <h1 className="mt-6 max-w-2xl text-display-1">{title}</h1>
      <p className="mt-6 max-w-xl text-lead text-ink-500">{detail}</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button href="/" arrow>Back to home</Button>
        <Button href="/contact" variant="secondary">Contact us</Button>
      </div>
      {children}
    </Container>
  );
}

export function NotFoundMessage() {
  return (
    <StatusMessage
      code="404"
      title="This page could not be found."
      detail="The page may have moved, or the address may be mistyped."
    />
  );
}
