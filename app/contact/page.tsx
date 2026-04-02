import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-extrabold">Get in Touch</h1>
        <p className="mt-2 text-muted-foreground">
          Have a question or feedback? We&apos;d love to hear from you.
        </p>
      </div>
      <form className="space-y-5 rounded-2xl border border-border/50 bg-white p-8 shadow-sm">
        <div>
          <label htmlFor="name" className="block text-sm font-bold">
            Name
          </label>
          <input
            id="name"
            type="text"
            className="mt-1.5 w-full rounded-xl border border-border/60 px-4 py-3 text-sm transition-shadow focus:outline-none focus:ring-2 focus:ring-primary/20 focus:shadow-sm"
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-bold">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="mt-1.5 w-full rounded-xl border border-border/60 px-4 py-3 text-sm transition-shadow focus:outline-none focus:ring-2 focus:ring-primary/20 focus:shadow-sm"
          />
        </div>
        <div>
          <label htmlFor="message" className="block text-sm font-bold">
            Message
          </label>
          <textarea
            id="message"
            rows={5}
            className="mt-1.5 w-full rounded-xl border border-border/60 px-4 py-3 text-sm transition-shadow focus:outline-none focus:ring-2 focus:ring-primary/20 focus:shadow-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Send Message
        </button>
      </form>
    </div>
  );
}
