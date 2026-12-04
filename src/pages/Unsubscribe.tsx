import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

type State = "loading" | "valid" | "invalid" | "already" | "done" | "error";

const Unsubscribe = () => {
  const [params] = useSearchParams();
  const token = params.get("token");
  const [state, setState] = useState<State>("loading");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = "Unsubscribe | Pro Realtors";
    if (!token) {
      setState("invalid");
      return;
    }
    const validate = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/handle-email-unsubscribe?token=${encodeURIComponent(token)}`,
          { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY } },
        );
        const body = await response.json();
        if (body?.reason === "already_unsubscribed") setState("already");
        else if (body?.valid) setState("valid");
        else setState("invalid");
      } catch {
        setState("error");
      }
    };
    validate();
  }, [token]);

  const confirm = async () => {
    if (!token) return;
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("handle-email-unsubscribe", { body: { token } });
    setBusy(false);
    if (error) setState("error");
    else if (data?.reason === "already_unsubscribed") setState("already");
    else setState("done");
  };

  const messages: Record<State, string> = {
    loading: "Checking your link…",
    valid: "Confirm that you no longer wish to receive emails from Pro Realtors.",
    invalid: "This unsubscribe link is invalid or has expired.",
    already: "You have already been unsubscribed from our emails.",
    done: "You have been unsubscribed. You will no longer receive these emails.",
    error: "Something went wrong. Please try again later.",
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary/60 px-4">
      <section className="w-full max-w-md rounded-lg border border-border bg-card p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Pro Realtors</p>
        <h1 className="mt-3 text-2xl font-semibold text-foreground">Email preferences</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{messages[state]}</p>
        {state === "valid" && (
          <Button onClick={confirm} disabled={busy} className="mt-6 h-11 px-6">
            {busy ? "Unsubscribing…" : "Confirm unsubscribe"}
          </Button>
        )}
      </section>
    </main>
  );
};

export default Unsubscribe;
